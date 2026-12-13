// Supabase Edge Function: google-calendar
// Синхронізує заплановані вистави з окремим календарем «Театральний щоденник»
// у Google Календарі користувача.
//
//   GET  ?code=…&state=…          — Google повертає сюди після дозволу (redirect URI)
//   POST { action: 'status' }      — чи підключено календар
//   POST { action: 'start', return_to }  — посилання на сторінку дозволу Google
//   POST { action: 'sync', entry_ids }   — додати / оновити / прибрати події для записів
//   POST { action: 'disconnect' }  — відʼєднати календар
//
// Секрети функції (Edge Functions → Secrets): GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET —
// ті самі, що для входу через Google у Supabase.
// Розгортання: supabase functions deploy google-calendar --no-verify-jwt
// (вхід користувача функція перевіряє сама; GET від Google приходить без токена Supabase)
import { createClient, SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2.45.4'

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
}
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json; charset=utf-8' } })

// Найвужчий доступ: лише календарі, які створив сам застосунок. Інші ваші події він не бачить.
const SCOPE = 'https://www.googleapis.com/auth/calendar.app.created'
const CAL_NAME = 'Театральний щоденник'
const TZ = 'Europe/Kyiv'
const API = 'https://www.googleapis.com/calendar/v3'

const env = (k: string) => (Deno.env.get(k) || '').trim() // випадкові пробіли при вставці секрету
const SB_URL = env('SUPABASE_URL')
const SELF_URL = `${SB_URL}/functions/v1/google-calendar`
function serviceKey() {
  if (env('SUPABASE_SERVICE_ROLE_KEY')) return env('SUPABASE_SERVICE_ROLE_KEY')
  try { const k = JSON.parse(env('SUPABASE_SECRET_KEYS') || '{}'); return k.default || Object.values(k)[0] || '' } catch { return '' }
}
const admin = () => createClient(SB_URL, serviceKey(), { auth: { persistSession: false } })

/* ── Google OAuth ───────────────────────────────────────────── */
async function accessToken(db: SupabaseClient, userId: string, refresh: string) {
  const r = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ client_id: env('GOOGLE_CLIENT_ID'), client_secret: env('GOOGLE_CLIENT_SECRET'), refresh_token: refresh, grant_type: 'refresh_token' }),
  })
  const d = await r.json()
  if (!r.ok) {
    // дозвіл відкликали в налаштуваннях Google — вважаємо календар відʼєднаним
    if (d.error === 'invalid_grant') await db.from('google_calendar').update({ refresh_token: null, connected_at: null }).eq('user_id', userId)
    throw new Error('Google не дав доступу до календаря: ' + (d.error_description || d.error))
  }
  return d.access_token as string
}

const gapi = (token: string) => (path: string, init: RequestInit = {}) =>
  fetch(API + path, { ...init, headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', ...(init.headers || {}) } })

async function ensureCalendar(db: SupabaseClient, userId: string, row: { calendar_id: string | null }, g: ReturnType<typeof gapi>) {
  if (row.calendar_id) {
    const r = await g(`/calendars/${encodeURIComponent(row.calendar_id)}`)
    if (r.ok) return row.calendar_id
  }
  const r = await g('/calendars', { method: 'POST', body: JSON.stringify({ summary: CAL_NAME, description: 'Вистави з Театрального щоденника', timeZone: TZ }) })
  if (!r.ok) throw new Error('Не вдалося створити календар: ' + (await r.text()))
  const id = (await r.json()).id as string
  // бордовий колір у списку календарів
  await g(`/users/me/calendarList/${encodeURIComponent(id)}?colorRgbFormat=true`, { method: 'PATCH', body: JSON.stringify({ backgroundColor: '#5c1a24', foregroundColor: '#ffffff' }) }).catch(() => {})
  await db.from('google_calendar').update({ calendar_id: id }).eq('user_id', userId)
  return id
}

/* ── Подія з запису щоденника ───────────────────────────────── */
// «2 год 30 хв», «2:30», «150 хв», «2,5 години» → хвилини
function minutes(d?: string | null) {
  if (!d) return 150
  const s = d.toLowerCase().replace(',', '.')
  const hm = s.match(/(\d{1,2}):(\d{2})/); if (hm) return +hm[1] * 60 + +hm[2]
  const h = s.match(/(\d+(?:\.\d+)?)\s*(год|h)/), m = s.match(/(\d+)\s*(хв|min|m\b)/)
  const t = (h ? +h[1] * 60 : 0) + (m ? +m[1] : 0)
  if (t) return Math.min(t, 12 * 60)
  const n = s.match(/^\s*(\d+)\s*$/); if (n) return +n[1] > 12 ? +n[1] : +n[1] * 60
  return 150
}
const eventId = (entryId: string) => 'td' + entryId.replace(/-/g, '') // base32hex: 0-9, a-v
const rateId = (entryId: string) => 'tr' + entryId.replace(/-/g, '')  // нагадування «оцініть виставу»

// Через годину після кінця вистави — коротка подія з нагадуванням одразу: «Як вам вистава?»
function rateBody(s: Record<string, any>, appUrl: string) {
  const at = new Date(new Date(s.starts_at).getTime() + (minutes(s.duration) + 60) * 60000)
  return {
    summary: `⭐ Оцініть «${s.title}»`,
    description: ['Як вам вистава? Поставте троянди, поки враження свіжі.', appUrl && `${appUrl}#show-${s.id}`].filter(Boolean).join('\n'),
    start: { dateTime: at.toISOString(), timeZone: TZ },
    end: { dateTime: new Date(at.getTime() + 15 * 60000).toISOString(), timeZone: TZ },
    colorId: '5', transparency: 'transparent', status: 'confirmed',
    reminders: { useDefault: false, overrides: [{ method: 'popup', minutes: 0 }] },
    source: appUrl ? { title: 'Театральний щоденник', url: `${appUrl}#show-${s.id}` } : undefined,
  }
}

type Entry = { id: string; user_id: string; status: string; invite_state: string; rating: number | null; seat_row: string | null; seat_number: string | null; price: number | null; show_id: string }
function eventBody(e: Entry, s: Record<string, any>, th: Record<string, any> | null, appUrl: string) {
  const start = new Date(s.starts_at)
  const end = new Date(start.getTime() + minutes(s.duration) * 60000)
  const seat = [e.seat_row && `ряд ${e.seat_row}`, e.seat_number && `місце ${e.seat_number}`].filter(Boolean).join(', ')
  const description = [
    s.playwright && `Автор: ${s.playwright}`,
    s.director && `Режисер: ${s.director}`,
    s.stage && `Сцена: ${s.stage}`,
    seat && `Місце: ${seat}`,
    e.price != null && `Квиток: ${e.price} грн`,
    s.url && `Сторінка вистави: ${s.url}`,
    appUrl && `У щоденнику: ${appUrl}#show-${s.id}`,
  ].filter(Boolean).join('\n')
  return {
    summary: `🎭 ${s.title}`,
    location: [th?.name, th?.address, s.city || th?.city].filter(Boolean).join(', '),
    description,
    start: { dateTime: start.toISOString(), timeZone: TZ },
    end: { dateTime: end.toISOString(), timeZone: TZ },
    colorId: '11',
    reminders: { useDefault: false, overrides: [{ method: 'popup', minutes: 24 * 60 }, { method: 'popup', minutes: 120 }] },
    status: 'confirmed',
    source: appUrl ? { title: 'Театральний щоденник', url: `${appUrl}#show-${s.id}` } : undefined,
  }
}

async function syncEntries(db: SupabaseClient, userId: string, entryIds: string[] | 'all') {
  const { data: row } = await db.from('google_calendar').select('*').eq('user_id', userId).maybeSingle()
  if (!row?.refresh_token) return { connected: false, done: 0 }
  const g = gapi(await accessToken(db, userId, row.refresh_token))
  const cal = encodeURIComponent(await ensureCalendar(db, userId, row, g))
  const appUrl = (row.return_to || '').split('#')[0].split('?')[0]

  let q = db.from('entries').select('*').eq('user_id', userId)
  q = entryIds === 'all' ? q.eq('status', 'planned').in('invite_state', ['owner', 'accepted']) : q.in('id', entryIds)
  const { data: entries } = await q
  const found = new Map((entries || []).map((e: Entry) => [e.id, e]))
  const ids = entryIds === 'all' ? [...found.keys()] : entryIds
  const showIds = [...new Set((entries || []).map((e: Entry) => e.show_id))]
  const { data: shows } = showIds.length ? await db.from('shows').select('*').in('id', showIds) : { data: [] }
  const thIds = [...new Set((shows || []).map((s: any) => s.theatre_id).filter(Boolean))]
  const { data: theatres } = thIds.length ? await db.from('theatres').select('*').in('id', thIds) : { data: [] }

  let done = 0
  for (const id of ids) {
    const e = found.get(id) as Entry | undefined
    const s = e && (shows || []).find((x: any) => x.id === e.show_id)
    const path = `/calendars/${cal}/events/${eventId(id)}`
    const active = e && s?.starts_at && ['owner', 'accepted'].includes(e.invite_state)
    const want = active && (e!.status === 'planned' || e!.status === 'seen')
    const ratePath = `/calendars/${cal}/events/${rateId(id)}`
    if (!want) { // запис прибрали, це вішліст або дати немає — прибираємо події
      const r = await g(path, { method: 'DELETE' }); if (r.ok) done++
      await g(ratePath, { method: 'DELETE' })
      continue
    }
    // нагадування оцінити: поки оцінки немає; коли оцінили — прибираємо
    if (e!.rating) await g(ratePath, { method: 'DELETE' })
    else {
      const rb = rateBody(s, appUrl)
      const rp = await g(ratePath, { method: 'PUT', body: JSON.stringify(rb) })
      if (!rp.ok && new Date(rb.start.dateTime).getTime() > Date.now())
        await g(`/calendars/${cal}/events`, { method: 'POST', body: JSON.stringify({ ...rb, id: rateId(id) }) })
    }
    const th = (theatres || []).find((t: any) => t.id === s.theatre_id) || null
    const body = eventBody(e!, s, th, appUrl)
    // переглянуту виставу лише оновлюємо, якщо подія вже є (старі вистави в календар не додаємо)
    const put = await g(path, { method: 'PUT', body: JSON.stringify(body) })
    if (put.ok) { done++; continue }
    if (e!.status !== 'planned' || new Date(s.starts_at).getTime() < Date.now()) continue // минулі вистави не додаємо
    const ins = await g(`/calendars/${cal}/events`, { method: 'POST', body: JSON.stringify({ ...body, id: eventId(id) }) })
    if (ins.ok) done++
  }
  return { connected: true, done }
}

/* ── Обробник ───────────────────────────────────────────────── */
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS })
  const db = admin()
  try {
    // 1) Google повертає користувача після дозволу
    if (req.method === 'GET') {
      const u = new URL(req.url)
      const state = u.searchParams.get('state') || ''
      const { data: row, error: readErr } = state ? await db.from('google_calendar').select('*').eq('state', state).maybeSingle() : { data: null, error: null }
      if (readErr) return new Response('База недоступна для функції: ' + readErr.message, { status: 500, headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
      const back = (row?.return_to || '').split('#')[0].split('?')[0]
      const go = (res: string) => new Response(null, { status: 302, headers: { Location: back ? `${back}?gcal=${res}#cabinet` : 'about:blank' } })
      if (!row) return new Response('Посилання застаріло. Поверніться в щоденник і натисніть «Підключити» ще раз.', { status: 400, headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
      const code = u.searchParams.get('code')
      if (!code) { await db.from('google_calendar').update({ state: null }).eq('user_id', row.user_id); return go('cancel') }
      const r = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ code, client_id: env('GOOGLE_CLIENT_ID'), client_secret: env('GOOGLE_CLIENT_SECRET'), redirect_uri: SELF_URL, grant_type: 'authorization_code' }),
      })
      const tok = await r.json()
      if (!r.ok || !(tok.refresh_token || row.refresh_token)) { await db.from('google_calendar').update({ state: null }).eq('user_id', row.user_id); return go('error') }
      await db.from('google_calendar').update({ refresh_token: tok.refresh_token || row.refresh_token, state: null, connected_at: new Date().toISOString(), updated_at: new Date().toISOString() }).eq('user_id', row.user_id)
      try { await syncEntries(db, row.user_id, 'all') } catch (e) { console.error(e) }
      return go('ok')
    }

    // 2) Дії від застосунку: лише для користувача, який увійшов
    const key = env('SUPABASE_ANON_KEY') || req.headers.get('apikey') || ''
    const userSb = createClient(SB_URL, key, { global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } } })
    const { data: { user } } = await userSb.auth.getUser()
    if (!user) return json({ error: 'Увійдіть у щоденник.' }, 401)
    if (!env('GOOGLE_CLIENT_ID') || !env('GOOGLE_CLIENT_SECRET') || !serviceKey()) return json({ available: false, connected: false })

    const body = await req.json().catch(() => ({}))
    const { data: row } = await db.from('google_calendar').select('refresh_token, connected_at').eq('user_id', user.id).maybeSingle()

    if (body.action === 'status') return json({ available: true, connected: !!row?.refresh_token, connected_at: row?.connected_at || null })

    if (body.action === 'start') {
      // повертаємо лише на той сайт, з якого прийшов запит
      const origin = req.headers.get('Origin') || ''
      const ret = String(body.return_to || '')
      if (!origin || !ret.startsWith(origin + '/')) return json({ error: 'Невідома адреса повернення.' }, 400)
      const state = crypto.randomUUID() + crypto.randomUUID()
      const { error: saveErr } = await db.from('google_calendar').upsert({ user_id: user.id, state, return_to: ret, updated_at: new Date().toISOString() }, { onConflict: 'user_id' })
      if (saveErr) return json({ error: `База не зберегла підключення: ${saveErr.message}. Перевірте, що запущено 0004_google_calendar.sql і що функції доступний service role key.` }, 500)
      const url = 'https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({
        client_id: env('GOOGLE_CLIENT_ID'), redirect_uri: SELF_URL, response_type: 'code', scope: SCOPE,
        access_type: 'offline', prompt: 'consent', include_granted_scopes: 'true', state,
        ...(user.email ? { login_hint: user.email } : {}),
      })
      return json({ url })
    }

    if (body.action === 'sync') {
      const uuids = (v: unknown) => (Array.isArray(v) ? v : []).filter((x) => typeof x === 'string' && /^[0-9a-f-]{36}$/i.test(x)).slice(0, 50) as string[]
      const ids = uuids(body.entry_ids), showIds = uuids(body.show_ids)
      let res = { connected: !!row?.refresh_token, done: 0 }
      if (ids.length) res = await syncEntries(db, user.id, ids)
      // змінилися дата, театр чи назва вистави — оновлюємо календарі всіх її учасників,
      // але лише якщо той, хто змінює, сам є учасником цієї вистави
      for (const sid of showIds) {
        const { data: parts } = await db.from('entries').select('id, user_id, invite_state').eq('show_id', sid)
        if (!(parts || []).some((p: any) => p.user_id === user.id && p.invite_state !== 'declined')) continue
        const users = (parts || []).filter((p: any) => ['owner', 'accepted'].includes(p.invite_state))
        const { data: linked } = await db.from('google_calendar').select('user_id').in('user_id', users.map((p: any) => p.user_id)).not('refresh_token', 'is', null)
        for (const l of linked || []) {
          try { const r = await syncEntries(db, l.user_id, users.filter((p: any) => p.user_id === l.user_id).map((p: any) => p.id)); if (l.user_id === user.id) res = r } catch (e) { console.error(e) }
        }
      }
      return json(res)
    }

    if (body.action === 'sync_all') return json(await syncEntries(db, user.id, 'all'))

    if (body.action === 'disconnect') {
      if (row?.refresh_token) await fetch('https://oauth2.googleapis.com/revoke?token=' + encodeURIComponent(row.refresh_token), { method: 'POST' }).catch(() => {})
      await db.from('google_calendar').delete().eq('user_id', user.id)
      return json({ connected: false })
    }

    return json({ error: 'Невідома дія.' }, 400)
  } catch (e) {
    console.error(e)
    return json({ error: (e as Error).message || 'Помилка календаря.' }, 500)
  }
})

// Supabase Edge Function: parse-poster
// Завантажує сторінку вистави з сайту театру і витягує og:title, og:image,
// og:description, а також (якщо знайде) тривалість, режисера, автора й акторів.
// Розгортання:  supabase functions deploy parse-poster --no-verify-jwt
// (або в панелі Supabase: Edge Functions → Deploy a new function → Via Editor; вхід перевіряє сама функція)
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.4'

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json; charset=utf-8' } })

const ENT: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', laquo: '«', raquo: '»', mdash: '—', ndash: '–', hellip: '…' }
const decode = (s = '') => s
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
  .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
  .replace(/&([a-z]+);/gi, (m, n) => ENT[n.toLowerCase()] ?? m)
  .replace(/\s+/g, ' ').trim()
const strip = (html: string) => decode(html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ').replace(/<br\s*\/?>|<\/(p|li|div|h\d|tr|td)>/gi, '\n').replace(/<[^>]+>/g, ' ').replace(/[ \t]+/g, ' '))

function meta(html: string, key: string) {
  const re1 = new RegExp(`<meta[^>]+(?:property|name)=["']${key}["'][^>]*content=["']([^"']*)["']`, 'i')
  const re2 = new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]*(?:property|name)=["']${key}["']`, 'i')
  return decode((html.match(re1) || html.match(re2) || [])[1] || '')
}

function isPrivateHost(host: string) {
  if (/^(localhost|.*\.local|.*\.internal)$/i.test(host)) return true
  const m = host.match(/^(\d+)\.(\d+)\.(\d+)\.(\d+)$/)
  if (!m) return host.startsWith('[')
  const [a, b] = [+m[1], +m[2]]
  return a === 10 || a === 127 || a === 0 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168)
}

const NAME = /^[А-ЯІЇЄҐA-Z][а-яіїєґʼ'’a-z-]+(?:\s+[А-ЯІЇЄҐA-Z][а-яіїєґʼ'’a-z.-]+){1,2}$/

function findCast(text: string): string[] {
  const m = text.match(/(Дійові особи(?: та виконавці)?|У ролях|В ролях|Актори|Виконавці|Акторський склад)\s*:?([\s\S]{0,2500})/i)
  if (!m) return []
  const out = new Set<string>()
  for (const raw of m[2].split(/[\n,;•·|]|\s[–—-]\s/)) {
    const t = raw.replace(/\(.*?\)/g, '').replace(/^(з\.?\s*а\.?\s*України|н\.?\s*а\.?\s*України)\s*/i, '').trim()
    if (NAME.test(t)) out.add(t)
    if (out.size >= 24) break
  }
  return [...out]
}

function fromJsonLd(html: string) {
  const res: Record<string, unknown> = {}
  for (const m of html.matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const data = JSON.parse(m[1])
      const items = Array.isArray(data) ? data : data['@graph'] || [data]
      for (const it of items) {
        if (!/Event|CreativeWork|TheaterEvent/i.test(String(it['@type']))) continue
        res.title ??= it.name
        res.image ??= Array.isArray(it.image) ? it.image[0] : it.image?.url || it.image
        res.description ??= it.description
        const perf = it.performer || it.actor
        if (perf) res.cast = (Array.isArray(perf) ? perf : [perf]).map((p: any) => p?.name || p).filter((x: unknown) => typeof x === 'string')
        if (it.director) res.director = it.director.name || it.director
      }
    } catch { /* ігноруємо зламаний JSON-LD */ }
  }
  return res
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS })
  try {
    // лише користувачі, які увійшли
    // ключ: legacy anon зі змінних середовища або publishable key, який надсилає сам застосунок
    const key = Deno.env.get('SUPABASE_ANON_KEY') || req.headers.get('apikey') || ''
    const sb = createClient(Deno.env.get('SUPABASE_URL')!, key, {
      global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } },
    })
    const { data: { user } } = await sb.auth.getUser()
    if (!user) return json({ error: 'Увійдіть, щоб підтягувати афіші.' }, 401)

    const { url } = await req.json()
    let u: URL
    try { u = new URL(url) } catch { return json({ error: 'Це не схоже на посилання.' }, 400) }
    if (!/^https?:$/.test(u.protocol) || isPrivateHost(u.hostname)) return json({ error: 'Таке посилання не підходить.' }, 400)

    const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), 9000)
    const r = await fetch(u, { signal: ctrl.signal, redirect: 'follow', headers: { 'User-Agent': 'Mozilla/5.0 (TheatreDiary link preview)', 'Accept-Language': 'uk,en;q=0.7' } })
    clearTimeout(t)
    if (!r.ok) return json({ error: `Сайт театру відповів помилкою ${r.status}.` }, 200)
    if (!(r.headers.get('content-type') || '').includes('html')) return json({ error: 'За посиланням не вебсторінка.' }, 200)
    const html = (await r.text()).slice(0, 1_500_000)

    const ld = fromJsonLd(html)
    const text = strip(html)
    const abs = (x?: unknown) => { try { return x ? new URL(String(x), r.url).href : '' } catch { return '' } }

    const title = meta(html, 'og:title') || (ld.title as string) || decode((html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || '')
    const image = abs(meta(html, 'og:image') || meta(html, 'twitter:image') || ld.image)
    const description = meta(html, 'og:description') || meta(html, 'description') || (ld.description as string) || ''
    const duration = (text.match(/Тривалість(?:\s+вистави)?\s*[:–—-]?\s*([^\n.]{3,60})/i) || [])[1]?.trim() || ''
    const director = (ld.director as string) || (text.match(/Режисер(?:ка)?(?:-постановни(?:к|ця))?\s*[:–—-]?\s*([А-ЯІЇЄҐ][^\n,;]{3,60})/) || [])[1]?.trim() || ''
    const playwright = (text.match(/(?:Автор(?:ка)?(?: п[ʼ'’]єси)?|За п[ʼ'’]єсою|Драматург)\s*[:–—-]?\s*([А-ЯІЇЄҐ][^\n,;]{3,60})/) || [])[1]?.trim() || ''
    const cast = (ld.cast as string[])?.length ? (ld.cast as string[]) : findCast(text)

    if (!title && !image) return json({ error: 'На сторінці не знайшлося ні назви, ні постера.' }, 200)
    return json({ title: title.replace(/\s+[|–—-]\s+[^|–—]*$/, '').trim() || title, image, description, duration, director, playwright, cast })
  } catch (e) {
    const msg = e instanceof Error && e.name === 'AbortError' ? 'Сайт театру відповідав надто довго.' : 'Не вдалося завантажити сторінку театру.'
    return json({ error: msg }, 200)
  }
})

import React, { useEffect, useState } from 'react'
import { useData } from '../App.jsx'
import { api, MODE, validUsername } from '../lib/store.js'
import { Heading, Frame, Rule, Stars, Poster, EmptyStage, Fragment } from '../components/Ornaments.jsx'
import { Avatar, nameOf, portraitFor } from '../components/ShowBits.jsx'
import { stats } from '../lib/stats.js'
import { fmtDate, plural, art, go } from '../lib/util.js'

export const PRIVACY = [['public', 'Усім', 'Щоденник може переглянути будь-хто, хто знає ваш нік.'], ['friends', 'Друзям', 'Бачать лише ті, кого ви додали в друзі.'], ['private', 'Тільки мені', 'Ніхто, крім вас. Компаньйони бачать лише спільні вистави.']]

export function Portrait({ p, className = 'w-40 h-48' }) {
  const [src, pos] = portraitFor(p.id)
  return (
    <Frame oval className={className} innerClass="w-full h-full">
      <img src={p.avatar_url || art(src)} alt={p.avatar_url ? `Портрет: ${nameOf(p)}` : ''} className="w-full h-full object-cover" style={p.avatar_url ? undefined : { objectPosition: pos }} />
    </Frame>
  )
}

export default function Cabinet() {
  const { items, me, thMap, invitations, friends, reload } = useData()
  const [form, setForm] = useState({ display_name: me.display_name, username: me.username, city: me.city || '', bio: me.bio || '', privacy: me.privacy })
  const [msg, setMsg] = useState('')
  const [ask, setAsk] = useState(false)
  const [del, setDel] = useState(null)
  const all = stats(items)
  const year = new Date().getFullYear()
  const st = stats(items, year)
  const top = [...all.rated].sort((a, b) => b.entry.rating - a.entry.rating).slice(0, 3)
  const wish = items.filter((s) => s.entry.status === 'wish')
  const reviews = items.filter((s) => s.entry.review).sort((a, b) => new Date(b.starts_at || 0) - new Date(a.starts_at || 0))
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target ? e.target.value : e }))
  const save = async () => {
    const u = form.username.trim().toLowerCase()
    if (!validUsername(u)) { setMsg('Нік: 3–24 символи, латинські літери, цифри, крапка або _.'); return }
    try { await api.saveProfile({ ...form, username: u, display_name: form.display_name.trim() }); await reload(); setMsg('Збережено') } catch (e) { setMsg(e.message) }
    setTimeout(() => setMsg(''), 2500)
  }
  const statRows = [
    ['Переглянуто за весь час', all.count ? `${all.count} ${plural(all.count, 'вистава', 'вистави', 'вистав')}` : '—'],
    [`У ${year} році`, st.count || '—'],
    ['Моя середня оцінка', all.avg ? all.avg.toFixed(1) : '—'],
    ['Мій жанр', all.favGenre || '—'],
    ['Театрів', all.theatresCount || '—'],
    ['Самостійно', all.alone || '—'],
    ['Витрачено на квитки', all.spent ? `${all.spent.toLocaleString('uk-UA')} грн` : '—'],
  ]

  return (
    <div className="pb-6">
      <section className="relative px-5 pt-10 pb-8 overflow-hidden">
        <Fragment src="paradise.jpg" torn seed={4} className="absolute -right-10 top-6 w-40 h-32 rotate-[7deg] hidden sm:block" />
        <div className="max-w-3xl mx-auto flex flex-col sm:flex-row items-center gap-6 sm:gap-10">
          <div className="relative">
            <Portrait p={me} />
            <label className="absolute -bottom-2 left-1/2 -translate-x-1/2 btn btn-ghost !min-h-[38px] !px-3 !text-[14px] cursor-pointer whitespace-nowrap">змінити портрет
              <input type="file" accept="image/*" className="sr-only" onChange={async (e) => { const f = e.target.files?.[0]; if (f) { await api.saveProfile({}, f); await reload() } }} />
            </label>
          </div>
          <div className="text-center sm:text-left">
            <div className="font-script text-terra text-[38px] leading-none" style={{ transform: 'rotate(-3deg)' }}>Особистий кабінет</div>
            <h1 className="font-display uppercase text-velvet text-[clamp(48px,14vw,92px)] leading-[.9] [overflow-wrap:anywhere]">{me.display_name || '@' + me.username}</h1>
            <div className="smallcaps text-[16px] tracking-[.12em] text-ink/70 mt-1">@{me.username}{me.city ? ` · ${me.city}` : ''}</div>
            {me.bio && <p className="italic mt-2 max-w-sm">{me.bio}</p>}
            <a href={`#u-${me.username}`} className="inline-block mt-3 underline underline-offset-4 text-velvet">Як мій щоденник бачать інші</a>
          </div>
        </div>
      </section>

      {(invitations.length > 0 || friends.incoming.length > 0) && (
        <section className="max-w-3xl mx-auto px-5 pb-6">
          <div className="paper clip p-4">
            <div className="font-script text-terra text-[32px] leading-none">Нові листи</div>
            {invitations.length > 0 && <p className="mt-2">Запрошень на вистави: <b>{invitations.length}</b>. <a href="#home" className="underline text-velvet">Переглянути на головній</a></p>}
            {friends.incoming.map((p) => (
              <div key={p.id} className="flex items-center gap-2 mt-3 flex-wrap">
                <Avatar p={p} size={34} /><span><b className="font-semibold">{nameOf(p)}</b> хоче додати вас у друзі</span>
                <span className="ml-auto flex gap-2"><button className="btn btn-primary !min-h-[38px]" onClick={async () => { await api.acceptFriend(p.id); await reload() }}>Прийняти</button><button className="btn btn-ghost !min-h-[38px]" onClick={async () => { await api.removeFriend(p.id); await reload() }}>Відхилити</button></span>
              </div>
            ))}
          </div>
        </section>
      )}
      <Rule className="max-w-3xl mx-auto px-5" />

      <section className="max-w-3xl mx-auto px-5 py-10 grid sm:grid-cols-2 gap-10">
        <div>
          <Heading script="Моя" title="Програма" align="left" />
          <dl className="mt-4">{statRows.map(([k, v]) => <div key={k} className="flex items-baseline gap-2 py-1.5 border-b border-ink/10"><dt className="font-old italic text-[15px] text-ink/75">{k}</dt><dd className="ml-auto smallcaps text-[17px] text-velvet text-right">{v}</dd></div>)}</dl>
          <a href={`#recap-${year}`} className="btn btn-primary mt-5 w-full">Підсумок {year} року</a>
        </div>
        <div>
          <Heading script="Мої" title="Компаньйони" align="left" />
          {!all.companions.length ? <p className="italic mt-4 text-ink/70">Додайте компаньйонів до вистав, і тут зʼявиться, з ким ви ходите найчастіше.</p> : (
            <ul className="mt-4 space-y-2">{all.companions.slice(0, 6).map(({ profile, n }) => <li key={profile.id}><a href={`#u-${profile.username}`} className="flex items-center gap-2"><Avatar p={profile} size={34} /><span>{nameOf(profile)}</span><span className="ml-auto font-old text-velvet">{n}</span><span className="text-[14px] italic text-ink/60 w-16">{plural(n, 'вечір', 'вечори', 'вечорів')}</span></a></li>)}</ul>
          )}
          <a href="#friends" className="btn btn-ghost mt-5 w-full">Друзі · {friends.friends.length}</a>
        </div>
      </section>

      <section className="max-w-4xl mx-auto px-5 py-6">
        <Heading script="Мої" title="Найкращі вечори" />
        {!top.length ? <EmptyStage title="Ще немає оцінок" text="Оцініть переглянуті вистави зірками, і тут з’явиться ваш особистий п’єдестал." /> : (
          <div className="mt-8 grid grid-cols-3 gap-4 sm:gap-8 items-end max-w-2xl mx-auto">
            {[top[1], top[0], top[2]].map((s, i) => s ? (
              <a key={s.id} href={`#show-${s.id}`} className="text-center tilt" style={{ transform: `rotate(${[-3, 0, 3][i]}deg)` }}>
                <div className="font-old text-velvet text-[22px]">{['II', 'I', 'III'][i]}</div>
                <Frame innerClass="aspect-[2/3]" className={i === 1 ? '' : 'scale-[.9]'}><Poster show={s} theatre={thMap[s.theatre_id]?.name} /></Frame>
                <div className="mt-2 font-old uppercase text-[14px] leading-tight line-clamp-2">{s.title}</div>
                <Stars value={s.entry.rating} size={12} />
              </a>
            ) : <div key={i} />)}
          </div>
        )}
      </section>

      <section className="max-w-3xl mx-auto px-5 py-10">
        <Heading script="Мої" title="Рецензії" />
        {!reviews.length ? <p className="text-center italic text-ink/70 mt-4">Рецензій поки немає. Їх можна написати на сторінці кожної вистави.</p> : (
          <div className="mt-6 sm:columns-2 gap-8 [column-rule:1px_solid_rgba(43,34,53,.15)]">
            {reviews.map((s) => (
              <a key={s.id} href={`#show-${s.id}`} className="block break-inside-avoid mb-6">
                <div className="flex items-baseline justify-between gap-2"><span className="font-old uppercase text-[17px] text-velvet">{s.title}</span><b className="font-old text-terra">{s.entry.rating || ''}</b></div>
                <div className="italic text-[14px] text-ink/60">{fmtDate(s.starts_at)}</div>
                <p className="just text-[17px] mt-1 line-clamp-5">{s.entry.review}</p>
              </a>
            ))}
          </div>
        )}
      </section>

      <section className="max-w-3xl mx-auto px-5 py-6">
        <Heading script="Хочу" title="Побачити" />
        {!wish.length ? <p className="text-center italic text-ink/70 mt-4">Вішліст порожній. Додайте виставу зі статусом «Хочу піти».</p> : (
          <ul className="mt-6 divide-y divide-ink/10">{wish.map((s) => <li key={s.id}><a href={`#show-${s.id}`} className="flex items-baseline gap-3 py-2.5"><span className="font-script text-terra text-[26px] leading-none">~</span><span className="font-old uppercase text-[17px]">{s.title}</span><span className="ml-auto italic text-[15px] text-ink/60 text-right">{thMap[s.theatre_id]?.name || ''}</span></a></li>)}</ul>
        )}
      </section>

      <InstallApp />
      <CalendarLink />

      <section className="max-w-md mx-auto px-5 py-10">
        <Rule />
        <h2 className="font-old uppercase text-center text-[24px] mt-6">Налаштування</h2>
        <div className="mt-4 space-y-3">
          <label className="block"><span className="smallcaps text-[15px] text-sage-deep">Імʼя</span><input className="field mt-1" value={form.display_name} onChange={set('display_name')} /></label>
          <label className="block"><span className="smallcaps text-[15px] text-sage-deep">Нік</span><div className="flex items-center gap-1 mt-1"><span className="text-[20px] text-ink/60">@</span><input className="field" value={form.username} onChange={(e) => set('username')(e.target.value.toLowerCase())} autoCapitalize="off" autoCorrect="off" /></div></label>
          <label className="block"><span className="smallcaps text-[15px] text-sage-deep">Місто</span><input className="field mt-1" value={form.city} onChange={set('city')} /></label>
          <label className="block"><span className="smallcaps text-[15px] text-sage-deep">Кілька слів про себе</span><textarea className="field mt-1 min-h-[70px]" value={form.bio} onChange={set('bio')} /></label>
          <fieldset>
            <legend className="smallcaps text-[15px] text-sage-deep">Хто бачить мій щоденник</legend>
            <div className="mt-1 space-y-1.5">{PRIVACY.map(([v, l, d]) => <label key={v} className={`flex gap-3 items-start p-2.5 border cursor-pointer ${form.privacy === v ? 'border-terra bg-[rgba(242,160,180,.14)] rounded-xl' : 'border-gold/40 rounded-xl'}`}><input type="radio" name="privacy" className="mt-1.5 accent-[#17403D] w-4 h-4" checked={form.privacy === v} onChange={() => set('privacy')(v)} /><span><b className="font-semibold">{l}</b><span className="block text-[15px] italic text-ink/70">{d}</span></span></label>)}</div>
          </fieldset>
          <button className="btn btn-primary w-full" onClick={save}>{msg || 'Зберегти'}</button>
          {me.avatar_url && <button className="btn btn-ghost w-full" onClick={async () => { await api.saveProfile({}, null); await reload() }}>Повернути портрет за замовчуванням</button>}
          <button className="btn btn-ghost w-full" onClick={() => { go('home'); api.signOut() }}>Вийти</button>
          <button className="btn btn-ghost w-full" onClick={async () => {
            const data = await api.exportData()
            const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })); a.download = `teatralnyi-shchodennyk-${me.username}.json`; a.click()
          }}>Завантажити мої дані</button>
          <a href="#privacy" className="block text-center underline text-ink/70 py-1">Як зберігаються мої дані</a>
          {del === null ? <button className="w-full text-center text-terra underline py-2" onClick={() => setDel('')}>Видалити акаунт</button> : (
            <div className="border border-terra/60 bg-[rgba(242,160,180,.12)] rounded-2xl p-4 space-y-2">
              <p className="text-[17px]">Буде видалено профіль, усі ваші записи, оцінки, рецензії, фото й друзів. Це не можна скасувати.</p>
              <label className="block text-[16px]">Щоб підтвердити, введіть свій нік <b>{me.username}</b>:<input className="field mt-1" value={del} onChange={(e) => setDel(e.target.value)} autoCapitalize="off" /></label>
              <div className="flex gap-2"><button className="btn bg-terra text-paper-light flex-1" disabled={del.trim().replace(/^@/, '') !== me.username} onClick={async () => { try { await api.deleteAccount(); go('home') } catch (e) { setMsg(e.message) } }}>Видалити назавжди</button><button className="btn btn-ghost" onClick={() => setDel(null)}>Скасувати</button></div>
            </div>
          )}
          {MODE === 'demo' && (!ask ? <button className="w-full text-center underline text-ink/60 py-2" onClick={() => setAsk(true)}>Почати мій щоденник з чистого аркуша</button> : (
            <div className="text-center space-y-2"><p className="italic">Усі ваші демовистави зникнуть.</p><div className="flex gap-2 justify-center"><button className="btn bg-terra text-paper-light" onClick={async () => { await api.clearMine(); await reload(); go('home') }}>Так, очистити</button><button className="btn btn-ghost" onClick={() => setAsk(false)}>Ні</button></div></div>
          ))}
        </div>
      </section>
    </div>
  )
}

/* Застосунок на телефон: іконка на головному екрані, відкривається без браузера */
function InstallApp() {
  const [, tick] = useState(0)
  const [msg, setMsg] = useState('')
  useEffect(() => { const f = () => tick((x) => x + 1); window.addEventListener('td-install', f); return () => window.removeEventListener('td-install', f) }, [])
  const standalone = window.matchMedia?.('(display-mode: standalone)').matches || navigator.standalone
  const ua = navigator.userAgent
  const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)
  const prompt = window.__installPrompt
  const install = async () => {
    prompt.prompt()
    const r = await prompt.userChoice.catch(() => null)
    window.__installPrompt = null; tick((x) => x + 1)
    setMsg(r?.outcome === 'accepted' ? 'Готово! Іконка зʼявиться на головному екрані.' : '')
  }
  return (
    <section className="max-w-md mx-auto px-5 py-6">
      <div className="paper clip corners p-6 text-center">
        <img src="./icon-192.png" alt="" width="56" height="56" className="!w-14 !h-14 mx-auto rounded-[14px] shadow-md" />
        <div className="font-script text-terra text-[34px] leading-none mt-3" style={{ transform: 'rotate(-2deg)' }}>Застосунок на телефон</div>
        {standalone ? (
          <p className="mt-3"><span className="text-sage-deep">✓ Ви вже у застосунку.</span> Щоденник відкривається з іконки на головному екрані, на весь екран.</p>
        ) : prompt ? (
          <>
            <p className="mt-3">Додайте щоденник на головний екран: він відкриватиметься з іконки, на весь екран, без рядка браузера.</p>
            <button className="btn btn-primary mt-4" onClick={install}>Встановити застосунок</button>
          </>
        ) : ios ? (
          <>
            <p className="mt-3">Щоб щоденник відкривався з іконки на весь екран:</p>
            <ol className="text-left mt-3 space-y-2 text-[16px] list-decimal pl-6">
              <li>Відкрийте сайт у <b className="font-semibold">Safari</b>.</li>
              <li>Натисніть <b className="font-semibold">«Поділитися»</b> <ShareIcon /> внизу екрана.</li>
              <li>Оберіть <b className="font-semibold">«На початковий екран»</b>, потім <b className="font-semibold">«Додати»</b>.</li>
            </ol>
          </>
        ) : (
          <>
            <p className="mt-3">Щоб щоденник відкривався з іконки на весь екран, відкрийте меню браузера <b className="font-semibold">⋮</b> і оберіть <b className="font-semibold">«Додати на головний екран»</b> або <b className="font-semibold">«Встановити застосунок»</b>.</p>
            <p className="ui-hint mt-2">На комп'ютері в Chrome чи Edge є значок встановлення праворуч в адресному рядку.</p>
          </>
        )}
        {msg && <p className="mt-3 italic text-velvet">{msg}</p>}
      </div>
    </section>
  )
}
const ShareIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" className="inline -mt-1 text-[#2f6fd8]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-label="значок «Поділитися»"><path d="M12 3v12M8 7l4-4 4 4" /><path d="M6 11H5v10h14V11h-1" /></svg>
)

/* Google Календар: заплановані вистави самі зʼявляються в календарі «Театральний щоденник» */
function CalendarLink() {
  const { calendar = {}, reload } = useData()
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState('')
  useEffect(() => {
    const r = new URLSearchParams(location.search).get('gcal')
    if (!r) return
    setNote({ ok: 'Календар підключено. Заплановані вистави вже в ньому.', cancel: 'Підключення скасовано.', error: 'Google не дав доступу. Спробуйте ще раз.' }[r] || '')
    history.replaceState(null, '', location.pathname + location.hash)
  }, [])
  const run = (f, done) => async () => { setBusy(true); setNote(''); try { await f(); if (done) setNote(done); await reload() } catch (e) { setNote(e.message) } setBusy(false) }
  return (
    <section className="max-w-md mx-auto px-5 py-6">
      <div className="paper clip corners p-6 text-center">
        <CalIcon />
        <div className="font-script text-terra text-[34px] leading-none mt-2" style={{ transform: 'rotate(-2deg)' }}>Google Календар</div>
        {calendar.demo ? (
          <p className="italic text-ink/75 mt-3">На справжньому сайті сюди можна підключити свій Google Календар, і кожна запланована вистава зʼявиться там сама. У демоверсії на сторінці вистави є кнопка «Додати в Google Календар».</p>
        ) : !calendar.available ? (
          <p className="italic text-ink/75 mt-3">Синхронізація з Google Календарем на цьому сайті ще не налаштована. На сторінці кожної вистави є кнопка «Додати в Google Календар».</p>
        ) : calendar.connected ? (
          <>
            <p className="mt-3"><span className="text-sage-deep">✓ Підключено.</span> Кожна вистава зі статусом «Заплановано» сама зʼявляється в календарі <b className="font-semibold">«Театральний щоденник»</b> з нагадуваннями за день і за дві години. Зміни дати чи театру теж переносяться туди.</p>
            <div className="flex gap-2 justify-center flex-wrap mt-4">
              <button className="btn btn-ghost" disabled={busy} onClick={run(() => api.calendarSyncAll(), 'Календар оновлено.')}>Оновити все</button>
              <button className="btn btn-ghost" disabled={busy} onClick={run(() => api.calendarDisconnect(), 'Календар відʼєднано. Події, що вже є, залишилися.')}>Відʼєднати</button>
            </div>
          </>
        ) : (
          <>
            <p className="mt-3">Підключіть свій Google Календар, і кожна запланована вистава зʼявиться в ньому сама: з театром, місцем у залі й нагадуваннями.</p>
            <p className="text-[15px] italic text-ink/65 mt-2">Щоденник створить окремий календар «Театральний щоденник» і бачитиме лише його, а не інші ваші події.</p>
            <button className="btn btn-primary mt-4" disabled={busy} onClick={run(() => api.calendarConnect())}>{busy ? 'Відкриваю Google…' : 'Підключити Google Календар'}</button>
          </>
        )}
        {note && <p className="mt-3 italic text-velvet">{note}</p>}
      </div>
    </section>
  )
}

const CalIcon = () => (
  <svg viewBox="0 0 48 48" width="44" height="44" className="mx-auto" aria-hidden="true">
    <rect x="6" y="10" width="36" height="32" rx="2" fill="#f7efd9" stroke="#C9A24A" strokeWidth="1.6" />
    <rect x="6" y="10" width="36" height="9" fill="#17403D" />
    <path d="M15 6v8M33 6v8" stroke="#C9A24A" strokeWidth="2.4" strokeLinecap="round" />
    <path d="M16 27c0 6 16 6 16 0-3-1.2-13-1.2-16 0z" fill="#17403D" />
    <path d="M19 28.5q1.4-1.4 2.8 0M26.2 28.5q1.4-1.4 2.8 0" stroke="#f7efd9" strokeWidth="1" fill="none" />
  </svg>
)

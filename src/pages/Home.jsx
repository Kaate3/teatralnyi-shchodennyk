import React, { useMemo, useState } from 'react'
import { useData } from '../App.jsx'
import { api } from '../lib/store.js'
import { Heading, Lace, Rule, WaxSeal, Frame, Poster, EmptyStage, Fragment } from '../components/Ornaments.jsx'
import { Ratings, Avatar, nameOf } from '../components/ShowBits.jsx'
import MonthCounter from '../components/MonthCounter.jsx'
import { stats, yearsOf } from '../lib/stats.js'
import { fmtDate, fmtTime, WEEKDAYS, useNow, useReveal, plural, tiltFor, art, ROMAN_YEAR } from '../lib/util.js'

export default function Home() {
  const { items, invitations } = useData()
  const now = useNow()
  const next = useMemo(() => items.filter((s) => s.entry.status === 'planned' && s.starts_at && new Date(s.starts_at) > now).sort((a, b) => new Date(a.starts_at) - new Date(b.starts_at))[0], [items, now])
  const recent = useMemo(() => items.filter((s) => s.entry.status === 'seen').sort((a, b) => new Date(b.starts_at || 0) - new Date(a.starts_at || 0)).slice(0, 8), [items])
  return (
    <>
      <Hero />
      {invitations.length > 0 && <Invitations />}
      <Season />
      <NextShow show={next} now={now} />
      <Recent list={recent} />
    </>
  )
}

function Hero() {
  const { me } = useData()
  return (
    <section className="relative">
      <div className="relative h-[min(80vh,700px)] min-h-[440px] overflow-hidden">
        <img src={art('hero.jpg')} alt="Фрагмент «Благовіщення» Леонардо да Вінчі: кипариси, гори й гавань" className="absolute inset-0 w-full h-full object-cover" style={{ objectPosition: '52% 45%' }} />
        <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, rgba(25,22,16,.10) 0%, rgba(25,22,16,.05) 30%, rgba(25,22,16,.45) 100%)' }} />
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-5 text-[#f7efdc]">
          <div className="font-script text-[clamp(34px,9vw,48px)] leading-none">Ласкаво просимо до</div>
          <h1 className="font-display uppercase leading-[.9] text-[clamp(44px,12.4vw,118px)] mt-2 [text-shadow:0_2px_24px_rgba(0,0,0,.3)]">Театрального<br />щоденника</h1>
          <div className="smallcaps text-[16px] tracking-[.2em] mt-4 opacity-95">@{me.username} · сезон {new Date().getFullYear()}</div>
        </div>
        <div className="absolute inset-x-0 bottom-[-2px]"><Lace /></div>
      </div>
    </section>
  )
}

function Invitations() {
  const { invitations, thMap, reload } = useData()
  const [busy, setBusy] = useState('')
  const answer = async (it, ok) => { setBusy(it.entry.id); await api.respondInvite(it.entry.id, ok); await reload(); setBusy('') }
  return (
    <section className="px-5 pt-8 max-w-2xl mx-auto">
      <div className="font-script text-terra text-[36px] leading-none text-center" style={{ transform: 'rotate(-3deg)' }}>Вас запрошують</div>
      <ul className="mt-4 space-y-3">
        {invitations.map((it) => (
          <li key={it.entry.id} className="paper clip p-4 flex gap-3 items-start">
            <Avatar p={it.inviter} size={44} />
            <div className="flex-1 min-w-0">
              <p className="text-[17px] leading-snug"><b className="font-semibold">{nameOf(it.inviter)}</b> позначає вас компаньйоном на виставі <span className="font-old uppercase text-velvet">«{it.title}»</span></p>
              <p className="italic text-[15px] text-ink/70">{[thMap[it.theatre_id]?.name, it.starts_at && `${fmtDate(it.starts_at)}, ${fmtTime(it.starts_at)}`].filter(Boolean).join(' · ')}</p>
              <div className="flex gap-2 mt-2 flex-wrap">
                <button className="btn btn-primary !min-h-[40px]" disabled={busy === it.entry.id} onClick={() => answer(it, true)}>Додати в мій щоденник</button>
                <button className="btn btn-ghost !min-h-[40px]" disabled={busy === it.entry.id} onClick={() => answer(it, false)}>Мене там не було</button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

function Season() {
  const { items, thMap } = useData()
  const ref = useReveal()
  const years = yearsOf(items)
  const cur = new Date().getFullYear()
  const [year, setYear] = useState(years.includes(cur) ? cur : years[0] || cur)
  const st = stats(items, year)
  const n = st.count
  const rows = [
    ['Переглянуто', n ? `${n} ${plural(n, 'вистава', 'вистави', 'вистав')}` : '—'],
    ['Театрів', st.theatresCount || '—'],
    ['Середня оцінка', st.avg ? st.avg.toFixed(1) : '—'],
    ['Улюблений жанр', st.favGenre || '—'],
    ['Улюблений театр', st.favTheatreId ? thMap[st.favTheatreId]?.name : '—'],
    ['Найчастіше разом із', st.companions[0] ? nameOf(st.companions[0].profile) : '—'],
  ]
  return (
    <section ref={ref} className="reveal px-5 pt-10 pb-12">
      <div className="max-w-5xl mx-auto grid md:grid-cols-[minmax(0,.9fr)_minmax(0,1.1fr)] gap-10 items-start">
        <div className="relative h-[340px] sm:h-[420px] max-w-[420px] w-full mx-auto">
          <Fragment src="hora.jpg" className="absolute left-0 top-0 w-[58%] h-[78%] rotate-[-2deg]" pos="50% 20%" alt="Фрагмент «Народження Венери» Боттічеллі" />
          <Frame oval className="absolute right-0 top-[34%] w-[50%] aspect-[4/5]" innerClass="w-full h-full"><img src={art('venus.jpg')} alt="Венера Боттічеллі" className="w-full h-full object-cover" style={{ objectPosition: '50% 40%' }} /></Frame>
          <Fragment src="roses.jpg" torn seed={9} className="absolute left-[30%] bottom-[-4%] w-[34%] h-[30%] rotate-[6deg]" />
        </div>
        <div>
          <Heading script="Мій" title={`Сезон ${ROMAN_YEAR(year)}`} align="left" />
          {years.length > 1 && <div className="flex gap-2 mt-4 flex-wrap">{years.map((y) => <button key={y} onClick={() => setYear(y)} className={`chip ${y === year ? 'on' : ''}`}>{y}</button>)}</div>}
          <p className="just text-[18px] leading-[1.45] mt-5">
            {n ? <>У {year} році завіса піднімалася для мене {n} {plural(n, 'раз', 'рази', 'разів')}. {st.best && <>Найсильніший вечір сезону — «{st.best.title}»{thMap[st.best.theatre_id] ? <> ({thMap[st.best.theatre_id].name})</> : null}.</>}</> : <>У цьому сезоні ще немає переглянутих вистав. Перший вечір — і тут почнеться історія.</>}
          </p>
          <dl className="mt-3">
            {rows.map(([k, v]) => <div key={k} className="flex items-baseline gap-2 py-1 border-b border-ink/10"><dt className="font-old italic text-[15px] text-ink/75 shrink-0">{k}</dt><dd className="ml-auto smallcaps text-[17px] text-velvet text-right truncate">{v}</dd></div>)}
          </dl>
        </div>
      </div>
      <div className="max-w-3xl mx-auto mt-12">
        <Heading script="Лічильник" title="По місяцях" />
        <div className="mt-6"><MonthCounter months={st.months} year={year} /></div>
        <div className="text-center mt-8"><a href={`#recap-${year}`} className="btn btn-primary">Підсумок {year} року</a></div>
      </div>
    </section>
  )
}

function NextShow({ show, now }) {
  const [open, setOpen] = useState(false)
  const ref = useReveal()
  const { thMap } = useData()
  const ms = show ? new Date(show.starts_at) - now : 0
  const days = Math.floor(ms / 864e5), hours = Math.floor((ms % 864e5) / 36e5)
  const th = show && thMap[show.theatre_id]
  return (
    <section className="relative overflow-hidden">
      <Lace />
      <div className="relative" style={{ backgroundImage: `linear-gradient(rgba(236,233,214,.52), rgba(236,233,214,.30)), url("${art('sea.jpg')}")`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
        <div ref={ref} className="reveal px-5 pt-12 pb-20 max-w-4xl mx-auto text-center">
          <div className="smallcaps text-[15px] tracking-[.22em] text-ink/70">наступна вистава</div>
          {!show ? (
            <EmptyStage title="Поки без планів" text="Додайте виставу зі статусом «Заплановано», і тут з’явиться конверт із квитком." action={<a href="#add" className="btn btn-primary">Запланувати вечір</a>} />
          ) : (
            <>
              <h2 className="font-display uppercase text-velvet text-[clamp(40px,11vw,76px)] leading-[.92] mt-2 [text-wrap:balance]">{show.title}</h2>
              <div className="grid grid-cols-2 gap-6 mt-8 max-w-xl mx-auto">
                <div><div className="font-script text-terra text-[44px] leading-none">Коли</div><div className="text-[20px] mt-1">{fmtDate(show.starts_at)}</div><div className="italic text-ink/70">{WEEKDAYS[new Date(show.starts_at).getDay()]}, о {fmtTime(show.starts_at)}</div></div>
                <div><div className="font-script text-terra text-[44px] leading-none">Де</div><div className="text-[20px] mt-1">{th?.name || 'театр не вказано'}</div><div className="italic text-ink/70">{show.stage || th?.address || ''}</div></div>
              </div>
              <div className="flex justify-center gap-8 mt-8">
                <div><div className="font-old text-[54px] leading-none text-velvet">{days}</div><div className="smallcaps text-[15px]">{plural(days, 'день', 'дні', 'днів')}</div></div>
                <div className="w-px bg-ink/25" />
                <div><div className="font-old text-[54px] leading-none text-velvet">{hours}</div><div className="smallcaps text-[15px]">{plural(hours, 'година', 'години', 'годин')}</div></div>
              </div>
              <div className="max-w-[340px] mx-auto mt-24">
                <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label={open ? 'Закрити конверт' : 'Відкрити конверт із квитком'} className={`envelope relative block w-full aspect-[7/5] ${open ? 'open' : ''}`}>
                  <div className="velvet absolute inset-0" style={{ boxShadow: '0 22px 34px -16px rgba(30,27,22,.7)' }} />
                  <div className="env-letter absolute left-[7%] right-[7%] top-[6%] h-[86%] z-[2] paper text-center px-4 pt-4 border border-gold/50">
                    <div className="smallcaps text-[13px] tracking-[.2em] text-sage-deep">вхідний квиток</div>
                    <div className="font-display uppercase text-velvet text-[24px] leading-none mt-1 truncate">{show.title}</div>
                    <div className="text-[15px] mt-1 italic">{fmtDate(show.starts_at)} · {fmtTime(show.starts_at)}</div>
                    <div className="text-[15px]">{[show.entry.seat_row && `ряд ${show.entry.seat_row}`, show.entry.seat_number && `місце ${show.entry.seat_number}`].filter(Boolean).join(', ') || 'місце ще не обрано'}</div>
                  </div>
                  <svg viewBox="0 0 140 100" preserveAspectRatio="none" className="absolute inset-0 w-full h-full z-[3] pointer-events-none" aria-hidden="true">
                    <defs><linearGradient id="pk" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#6e1c29" /><stop offset="1" stopColor="#3f0d16" /></linearGradient></defs>
                    <path d="M0 0 L70 60 L140 0 V100 H0Z" fill="url(#pk)" />
                    <path d="M0 100 L62 54 M140 100 L78 54" stroke="#2a060c" strokeWidth=".7" opacity=".6" />
                  </svg>
                  <svg viewBox="0 0 140 62" preserveAspectRatio="none" className="env-flap absolute inset-x-0 top-0 h-[62%] w-full z-[4] pointer-events-none" aria-hidden="true">
                    <defs><linearGradient id="fl" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#5a1420" /><stop offset="1" stopColor="#7d2330" /></linearGradient></defs>
                    <path d="M0 0 H140 L70 60Z" fill="url(#fl)" /><path d="M0 0 L70 60 L140 0" fill="none" stroke="#b08d57" strokeWidth=".6" opacity=".7" />
                  </svg>
                  <div className="seal absolute left-1/2 top-[62%] z-[5]" style={{ transform: 'translate(-50%,-50%)' }}><WaxSeal text="T" size={70} /></div>
                </button>
                <p className="font-script text-[26px] text-velvet mt-4">{open ? 'Натисніть, щоб запечатати' : 'Відкрийте конверт'}</p>
                {open && <a className="btn btn-ghost mt-2" href={`#show-${show.id}`}>Усі деталі вистави</a>}
              </div>
            </>
          )}
        </div>
      </div>
      <Lace flip />
    </section>
  )
}

function Recent({ list }) {
  const ref = useReveal()
  const { thMap } = useData()
  return (
    <section ref={ref} className="reveal pt-14 pb-6">
      <Heading script="Нещодавно" title="Переглянуті" className="px-5" />
      {!list.length ? <EmptyStage text="Тут з’являться вистави зі статусом «Переглянуто»." action={<a href="#add" className="btn btn-primary">Додати першу виставу</a>} /> : (
        <div className="mt-8 flex gap-7 overflow-x-auto snap-x snap-mandatory px-[max(20px,calc((100vw-1100px)/2))] pb-10 pt-4 no-scrollbar">
          {list.map((s) => (
            <a key={s.id} href={`#show-${s.id}`} className="tilt snap-center shrink-0 w-[60vw] max-w-[220px]" style={{ transform: `rotate(${tiltFor(s.id)}deg)` }}>
              <Frame innerClass="aspect-[2/3]"><Poster show={s} theatre={thMap[s.theatre_id]?.name} /></Frame>
              <div className="mt-3 text-center">
                <div className="font-old uppercase text-[18px] leading-tight truncate">{s.title}</div>
                <div className="italic text-[15px] text-ink/70 truncate">{fmtDate(s.starts_at)}</div>
                <div className="mt-1"><Ratings item={s} compact /></div>
              </div>
            </a>
          ))}
          <a href="#shows" className="shrink-0 snap-center w-[40vw] max-w-[170px] grid place-items-center text-center"><span className="enter-ring">Уся афіша</span></a>
        </div>
      )}
      <Rule className="max-w-md mx-auto px-5" />
    </section>
  )
}

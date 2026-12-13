import React, { useEffect, useMemo, useRef, useState } from 'react'
import { useData } from '../App.jsx'
import { api } from '../lib/store.js'
import { Heading, Lace, Rule, Frame, Poster, EmptyStage, Fragment } from '../components/Ornaments.jsx'
import { Ratings, Avatar, nameOf } from '../components/ShowBits.jsx'
import MonthCounter from '../components/MonthCounter.jsx'
import Envelope, { Stamp } from '../components/Envelope.jsx'
import Ticket from '../components/Ticket.jsx'
import RateCard from '../components/RateCard.jsx'
import Together from '../components/Together.jsx'
import FairyStage from '../components/FairyStage.jsx'
import { CatalogCard } from './Afisha.jsx'
import { stats, yearsOf } from '../lib/stats.js'
import { needsRating, fmtDate, fmtShort, fmtTime, WEEKDAYS, useNow, useReveal, plural, tiltFor, art, ROMAN_YEAR } from '../lib/util.js'

export default function Home() {
  const { items, invitations } = useData()
  const now = useNow()
  const next = useMemo(() => items.filter((s) => s.entry.status === 'planned' && s.starts_at && new Date(s.starts_at) > now).sort((a, b) => new Date(a.starts_at) - new Date(b.starts_at))[0], [items, now])
  const recent = useMemo(() => items.filter((s) => s.entry.status === 'seen').sort((a, b) => new Date(b.starts_at || 0) - new Date(a.starts_at || 0)).slice(0, 8), [items])
  return (
    <>
      <Hero />
      <Programme />
      <RatePrompt now={now} />
      {invitations.length > 0 && <Invitations />}
      <Together />
      <AfishaTeaser />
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
      <div className="relative h-[min(94vh,880px)] min-h-[520px] overflow-hidden -mt-[72px]">
        <FairyStage className="absolute inset-0 w-full h-full" pos="50% 38%" />
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-5 text-[#fff4e2] pt-[18vh]">
          <div className="font-script text-rose text-[clamp(34px,9vw,50px)] leading-none [text-shadow:0_2px_14px_rgba(0,0,0,.45)]" style={{ transform: 'rotate(-4deg)' }}>Ласкаво просимо до</div>
          <h1 className="font-display leading-[.95] text-[clamp(44px,12vw,108px)] mt-2 fairy-title">Театрального<br />щоденника</h1>
          <div className="ui-label !text-[#f4dca0] !tracking-[.24em] mt-5 [text-shadow:0_1px_8px_rgba(0,0,0,.8)]">@{me.username} · сезон {new Date().getFullYear()}</div>
          <div className="flex gap-3 mt-7 flex-wrap justify-center"><a href="#add" className="btn btn-primary">Додати виставу</a><a href="#afisha" className="btn btn-ghost">Що йде в театрах</a></div>
        </div>
        <div className="absolute inset-x-0 bottom-[-2px]"><Lace /></div>
      </div>
    </section>
  )
}

/* Програмка вечора: три великі картки-вітрини з кольоровими ярликами, як у журналі */
const TRIO = [
  { href: '#shows', img: 'pierrot.jpg', pos: '50% 30%', tag: 'Мій репертуар', color: '#f2b8c0', text: 'Усі вистави, квитки й оцінки' },
  { href: '#afisha', img: 'forest.jpg', pos: '50% 30%', tag: 'Афіша спільноти', color: '#f0d696', text: 'Що йде в театрах найближчим часом' },
  { href: `#recap-${new Date().getFullYear()}`, img: 'moon.jpg', pos: '50% 40%', tag: 'Підсумок року', color: '#9ecdbe', text: 'Ваш сезон у вигляді сторіз' },
]
function Programme() {
  const ref = useReveal()
  return (
    <section ref={ref} className="reveal px-4 pt-10 max-w-5xl mx-auto">
      <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
        {TRIO.map((t) => (
          <a key={t.href} href={t.href} className="vitrine group">
            <img src={art(t.img)} alt="" loading="lazy" style={{ objectPosition: t.pos }} />
            <span className="vitrine-tag" style={{ background: t.color }}>{t.tag}</span>
            <span className="vitrine-text hidden sm:block">{t.text}</span>
          </a>
        ))}
      </div>
    </section>
  )
}

/* Через годину після вистави: «Як пройшла вистава?» — оцінка одним дотиком */
function RatePrompt({ now }) {
  const { items } = useData()
  const list = useMemo(() => items.filter((s) => needsRating(s, now)).sort((a, b) => new Date(b.starts_at) - new Date(a.starts_at)), [items, now])
  if (!list.length) return null
  return (
    <section className="px-5 pt-8 max-w-2xl mx-auto">
      <div className="font-script text-terra text-[36px] leading-none text-center" style={{ transform: 'rotate(-3deg)' }}>Як пройшла вистава?</div>
      <p className="ui-hint text-center mt-1">Засвітіть зірки, поки враження свіжі</p>
      <div className="mt-4 space-y-3">{list.map((s) => <RateCard key={s.entry.id} item={s} compact />)}</div>
    </section>
  )
}

/* Що йде в театрах: кілька найближчих вистав з афіші спільноти, яких ще немає у щоденнику */
function AfishaTeaser() {
  const { items } = useData()
  const [list, setList] = useState([])
  useEffect(() => { let live = true; api.catalog('', 20).then((l) => live && setList(l)).catch(() => {}); return () => { live = false } }, [])
  const norm = (t) => (t || '').toLowerCase().trim()
  const show = list.filter((c) => c.next_at && !items.some((i) => norm(i.title) === norm(c.title) && (i.theatre_id || '') === (c.theatre_id || ''))).slice(0, 3)
  if (!show.length) return null
  return (
    <section className="px-5 pt-8 max-w-2xl mx-auto">
      <div className="font-script text-terra text-[36px] leading-none text-center" style={{ transform: 'rotate(-3deg)' }}>Що йде в театрах</div>
      <p className="ui-hint text-center mt-1">З афіші спільноти: оберіть дату, і вистава вже у вашому щоденнику</p>
      <ul className="mt-4 space-y-3">{show.map((c) => <CatalogCard key={c.title + c.theatre_id} c={c} />)}</ul>
      <div className="text-center mt-3"><a href="#afisha" className="ui-link">Уся афіша →</a></div>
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
        <div className="relative h-[400px] sm:h-[480px] max-w-[420px] w-full mx-auto">
          <div className="absolute left-0 top-0 w-[72%] h-[88%] rotate-[-2deg]"><Frame className="w-full h-full" innerClass="w-full h-full"><img src={art('pierrot.jpg')} alt="П’єро й балерина танцюють під місяцем" className="w-full h-full object-cover" style={{ objectPosition: '50% 30%' }} /></Frame></div>
          <div className="absolute right-0 top-[50%] w-[42%] rotate-[4deg]"><Frame oval className="w-full aspect-[4/5]" innerClass="w-full h-full"><img src={art('av-4.jpg')} alt="Місяць серед хмар" className="w-full h-full object-cover" style={{ objectPosition: '50% 45%' }} /></Frame></div>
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
  const [env, setEnv] = useState('closed') // closed → open → out → back → closed
  const timer = useRef(0)
  useEffect(() => () => clearTimeout(timer.current), [])
  const toggle = () => {
    clearTimeout(timer.current)
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    if (env === 'closed') { setEnv('open'); timer.current = setTimeout(() => setEnv('out'), reduce ? 0 : 2100) }
    else if (env === 'out') { setEnv('back'); timer.current = setTimeout(() => setEnv('closed'), reduce ? 0 : 800) }
  }
  const ref = useReveal()
  const { thMap, me } = useData()
  const ms = show ? Math.max(0, new Date(show.starts_at) - now) : 0
  const days = Math.floor(ms / 864e5), hours = Math.floor((ms % 864e5) / 36e5), mins = Math.floor((ms % 36e5) / 6e4)
  const th = show && thMap[show.theatre_id]
  return (
    <section className="relative overflow-hidden">
      <Lace />
      <div className="relative satin-bg" style={{ "--satin": `url(${art("satin.jpg")})` }}>
        <div ref={ref} className="reveal px-5 pt-12 pb-20 max-w-4xl mx-auto text-center">
          <div className="smallcaps text-[15px] tracking-[.22em] text-ink/70">наступна вистава</div>
          {!show ? (
            <EmptyStage title="Поки без планів" text="Додайте виставу зі статусом «Заплановано», і тут з’явиться конверт із квитком." action={<a href="#add" className="btn btn-primary">Запланувати вечір</a>} />
          ) : (
            <>
              <h2 className="font-display text-velvet text-[clamp(40px,11vw,76px)] leading-[.98] mt-2 [text-wrap:balance]">{show.title}</h2>
              <div className="grid grid-cols-2 gap-6 mt-8 max-w-xl mx-auto">
                <div><div className="font-script text-terra text-[44px] leading-none">Коли</div><div className="text-[20px] mt-1">{fmtDate(show.starts_at)}</div><div className="italic text-ink/70">{WEEKDAYS[new Date(show.starts_at).getDay()]}, о {fmtTime(show.starts_at)}</div></div>
                <div><div className="font-script text-terra text-[44px] leading-none">Де</div><div className="text-[20px] mt-1">{th?.name || 'театр не вказано'}</div><div className="italic text-ink/70">{show.stage || th?.address || ''}</div></div>
              </div>
              <div className="countdown mt-9" aria-label="До початку">
                <div><div className="num">{days}</div><div className="lab">{plural(days, 'день', 'дні', 'днів')}</div></div>
                <div><div className="num">{hours}</div><div className="lab">{plural(hours, 'година', 'години', 'годин')}</div></div>
                <div><div className="num">{mins}</div><div className="lab">{plural(mins, 'хвилина', 'хвилини', 'хвилин')}</div></div>
              </div>
              <div className="max-w-[390px] mx-auto">
                <div className="relative" style={{ paddingTop: '46%' }}>
                  <div className={`absolute inset-x-0 bottom-[6%] font-script text-terra text-[34px] leading-none transition-opacity duration-500 ${env === 'closed' ? 'opacity-100' : 'opacity-0'}`} style={{ transform: 'rotate(-3deg)' }}>Ваш квиток уже тут</div>
                </div>
                <button type="button" onClick={toggle} aria-expanded={env !== 'closed'} aria-label={env === 'out' ? 'Сховати квиток у конверт' : 'Відкрити конверт із квитком'} className="block w-full text-left">
                  <Envelope state={env} className="ticket-env" face={
                    <>
                      <div className="env-address">
                        <div className="smallcaps text-[11px] tracking-[.28em] text-ink/60">вручити особисто</div>
                        <div className="font-script text-[30px] leading-[1.05]">{nameOf(me)}</div>
                      </div>
                      <Stamp src={art('moon.jpg')} label="ТЕАТР" date={fmtShort(show.starts_at)} style={{ right: '7%', bottom: '10%' }} />
                    </>
                  }>
                    <Ticket show={show} theatre={th?.name} />
                  </Envelope>
                </button>
                <p className="font-script text-[28px] text-velvet mt-6">{env === 'out' ? 'Натисніть, щоб сховати в конверт' : env === 'closed' ? 'Зламайте печатку' : '…'}</p>
                <a className={`btn btn-ghost mt-2 transition-opacity ${env === 'out' ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} href={`#show-${show.id}`} tabIndex={env === 'out' ? 0 : -1}>Усі деталі вистави</a>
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

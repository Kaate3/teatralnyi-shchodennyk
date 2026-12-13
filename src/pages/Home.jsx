import React, { useEffect, useMemo, useRef, useState } from 'react'
import { useData } from '../App.jsx'
import { api } from '../lib/store.js'
import { Heading, Rule, Frame, Poster, EmptyStage, sceneFor } from '../components/Ornaments.jsx'
import { Ratings, Avatar, nameOf } from '../components/ShowBits.jsx'
import MonthCounter from '../components/MonthCounter.jsx'
import Envelope from '../components/Envelope.jsx'
import Ticket from '../components/Ticket.jsx'
import RateCard from '../components/RateCard.jsx'
import Together from '../components/Together.jsx'
import FairyStage from '../components/FairyStage.jsx'
import Playbill, { isShowDay } from '../components/Playbill.jsx'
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
      <Tonight now={now} />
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

/* У день вистави — програмка вечора одразу під сценою */
function Tonight({ now }) {
  const { items, thMap } = useData()
  const today = items.filter((s) => ['planned', 'seen'].includes(s.entry.status) && isShowDay(s, new Date(now))).sort((a, b) => new Date(a.starts_at) - new Date(b.starts_at))
  if (!today.length) return null
  return (
    <section className="max-w-6xl mx-auto px-5 sm:px-8 pt-14">
      <div className="eyebrow">Сьогодні ввечері</div>
      <h2 className="ed-title text-[clamp(32px,5vw,52px)] mt-3">Ваша <i>програмка</i></h2>
      <div className="mt-6 grid md:grid-cols-2 gap-6">{today.map((s) => <div key={s.id}><Playbill show={s} theatre={thMap[s.theatre_id]} /><a href={`#show-${s.id}`} className="btn btn-ghost mt-4">Квиток і деталі</a></div>)}</div>
    </section>
  )
}

function Hero() {
  const { me, items } = useData()
  const y = new Date().getFullYear()
  const next = items.filter((i) => i.entry.status === 'planned' && i.starts_at && new Date(i.starts_at) > Date.now()).sort((a, b) => new Date(a.starts_at) - new Date(b.starts_at))[0]
  return (
    <section className="relative -mt-[72px]">
      <div className="relative h-[min(94vh,880px)] min-h-[600px] overflow-hidden">
        <FairyStage className="absolute inset-0 w-full h-full hero-photo" pos="50% 40%" sky />
        <div className="absolute inset-0 z-[1] bg-[linear-gradient(180deg,rgba(12,26,25,.3)_0%,rgba(12,26,25,0)_30%,rgba(12,26,25,.15)_60%,#0c1a19_100%)]" />
        <div className="absolute inset-0 z-[2] max-w-6xl mx-auto px-5 sm:px-8 pb-12 sm:pb-16 flex items-end lg:items-center justify-between gap-10">
          <div className="lg:pt-24">
            <div className="eyebrow">Сезон {y} · @{me.username}</div>
            <h1 className="ed-title text-[clamp(44px,8vw,108px)] mt-4 max-w-[12ch] [text-shadow:0_2px_30px_rgba(0,0,0,.55)]">Театральний <i>щоденник</i></h1>
            <p className="mt-5 max-w-md text-[17px] leading-relaxed text-[#efe6d8]/85">Кожен вечір у залі — з квитком, оцінкою, людьми поруч і думками після завіси.</p>
            <div className="flex gap-3 mt-8 flex-wrap"><a href="#add" className="btn btn-primary">Додати виставу</a><a href="#afisha" className="btn btn-ghost">Що йде в театрах</a></div>
          </div>
          <div className="hidden lg:block relative mr-6 mt-24 shrink-0">
            <div className="hero-arch"><div className="hero-thread" /><img src={art('pierrot.jpg')} alt="" style={{ objectPosition: '50% 28%' }} /></div>
            <a href={next ? `#show-${next.id}` : '#add'} className="hero-ticket">
              {next ? 'наступна вистава' : 'вхідний квиток'}
              <b>{next ? next.title : 'Перший вечір'}</b>
              {next ? fmtShort(next.starts_at) : 'додайте виставу'}
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}

/* Три журнальні обкладинки: картинка, рубрика, заголовок */
const TRIO = [
  { href: '#shows', img: 'pierrot.jpg', pos: '50% 30%', tag: 'Рубрика I', title: <>Мій <i>репертуар</i></>, text: 'Усі вистави, квитки й оцінки' },
  { href: '#afisha', img: 'forest.jpg', pos: '50% 30%', tag: 'Рубрика II', title: <>Афіша <i>спільноти</i></>, text: 'Що йде найближчими вечорами' },
  { href: `#recap-${new Date().getFullYear()}`, img: 'moon.jpg', pos: '50% 40%', tag: 'Рубрика III', title: <>Підсумок <i>року</i></>, text: 'Ваш сезон у вигляді сторіз' },
]
function Programme() {
  const ref = useReveal()
  return (
    <section ref={ref} className="reveal max-w-6xl mx-auto px-5 sm:px-8 pt-16">
      <div className="flex gap-5 sm:grid sm:grid-cols-3 sm:gap-8 overflow-x-auto snap-x snap-mandatory no-scrollbar -mx-5 px-5 sm:mx-0 sm:px-0">
        {TRIO.map((t) => (
          <a key={t.href} href={t.href} className="cover-card snap-start shrink-0 w-[72vw] sm:w-auto">
            <div className="img"><img src={art(t.img)} alt="" loading="lazy" style={{ objectPosition: t.pos }} /></div>
            <div className="eyebrow mt-4">{t.tag}</div>
            <div className="ed-title text-[28px] mt-1.5 transition-colors">{t.title}</div>
            <p className="text-[14.5px] text-[#efe6d8]/60 mt-1">{t.text}</p>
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
    <section className="px-5 sm:px-8 pt-16 max-w-6xl mx-auto">
      <div className="eyebrow">Після завіси</div>
      <h2 className="ed-title text-[clamp(30px,5vw,46px)] mt-2">Як пройшла вистава?</h2>
      <p className="text-[#efe6d8]/60 mt-2 max-w-xl">Засвітіть зірки, поки враження свіжі</p>
      <div className="mt-6 grid md:grid-cols-2 gap-4">{list.map((s) => <RateCard key={s.entry.id} item={s} compact />)}</div>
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
    <section className="px-5 sm:px-8 pt-16 max-w-6xl mx-auto">
      <div className="eyebrow">Афіша спільноти</div>
      <h2 className="ed-title text-[clamp(30px,5vw,46px)] mt-2">Що йде в театрах</h2>
      <p className="text-[#efe6d8]/60 mt-2 max-w-xl">З афіші спільноти: оберіть дату, і вистава вже у вашому щоденнику</p>
      <ul className="mt-6 grid md:grid-cols-2 gap-4">{show.map((c) => <CatalogCard key={c.title + c.theatre_id} c={c} />)}</ul>
      <div className="text-center mt-3"><a href="#afisha" className="ui-link">Уся афіша →</a></div>
    </section>
  )
}

function Invitations() {
  const { invitations, thMap, reload } = useData()
  const [busy, setBusy] = useState('')
  const answer = async (it, ok) => { setBusy(it.entry.id); await api.respondInvite(it.entry.id, ok); await reload(); setBusy('') }
  return (
    <section className="px-5 sm:px-8 pt-16 max-w-6xl mx-auto">
      <div className="eyebrow">Запрошення</div>
      <h2 className="ed-title text-[clamp(30px,5vw,46px)] mt-2">Вас запрошують</h2>
      <ul className="mt-6 grid md:grid-cols-2 gap-4">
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
  const ref = useReveal()
  const { thMap, me } = useData()
  const [env, setEnv] = useState('closed') // closed → open → out → back → closed
  const timer = useRef(0)
  useEffect(() => () => clearTimeout(timer.current), [])
  if (!show) return (
    <section ref={ref} className="reveal max-w-6xl mx-auto px-5 sm:px-8 py-16">
      <div className="eyebrow">Наступна вистава</div>
      <h2 className="ed-title text-[clamp(32px,6vw,52px)] mt-3">Поки <i>без планів</i></h2>
      <p className="mt-3 text-[#efe6d8]/65 max-w-md">Додайте виставу зі статусом «Заплановано», і тут з’явиться ваш квиток і відлік до вечора.</p>
      <a href="#add" className="btn btn-primary mt-6">Запланувати вечір</a>
    </section>
  )
  const ms = Math.max(0, new Date(show.starts_at) - now)
  const toggle = () => {
    clearTimeout(timer.current)
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    if (env === 'closed') { setEnv('open'); timer.current = setTimeout(() => setEnv('out'), reduce ? 0 : 2100) }
    else if (env === 'out') { setEnv('back'); timer.current = setTimeout(() => setEnv('closed'), reduce ? 0 : 800) }
  }
  const days = Math.floor(ms / 864e5), hours = Math.floor((ms % 864e5) / 36e5), mins = Math.floor((ms % 36e5) / 6e4)
  const th = thMap[show.theatre_id]
  const [img, pos] = sceneFor(show.title)
  return (
    <section ref={ref} className="reveal max-w-6xl mx-auto px-5 sm:px-8 py-16">
      <div className="next-card">
        <div className="poster env-stage">
          {show.poster_url ? <img src={show.poster_url} alt="" className="absolute inset-0 w-full h-full object-cover" /> : <img src={art(img)} alt="" className="absolute inset-0 w-full h-full object-cover" style={{ objectPosition: pos }} />}
          <div className="absolute inset-0 bg-[rgba(8,18,18,.55)] backdrop-blur-[2px]" />
          <div className="relative h-full flex flex-col items-center justify-center px-6 py-14 [container-type:inline-size]">
            <button type="button" onClick={toggle} aria-expanded={env !== 'closed'} aria-label={env === 'out' ? 'Сховати квиток у конверт' : 'Відкрити конверт із квитком'} className="block w-full max-w-[360px] text-left [container-type:inline-size]">
              <Envelope state={env} className="ticket-env env-modern" seal="Т" face={<div className="env-face"><div className="to">для</div><div className="name">{nameOf(me)}</div></div>}>
                <Ticket show={show} theatre={th?.name} />
              </Envelope>
            </button>
            <div className={`env-hint mt-8 transition-opacity ${env === 'open' || env === 'back' ? 'opacity-0' : 'opacity-100'}`}>{env === 'out' ? 'Торкніться, щоб сховати' : 'Зламайте печатку'}</div>
          </div>
        </div>
        <div className="p-6 sm:p-10 flex flex-col">
          <div className="eyebrow">Наступна вистава</div>
          <h2 className="ed-title text-[clamp(36px,5.5vw,60px)] mt-3 [text-wrap:balance]">{show.title}</h2>
          {show.playwright && <p className="font-display italic text-[18px] text-[#efe6d8]/70 mt-2">{show.playwright}</p>}
          <div className="hair my-7" />
          <dl className="grid grid-cols-2 gap-6 text-[15px]">
            <div><dt className="eyebrow !text-[#efe6d8]/45">Коли</dt><dd className="mt-1.5">{fmtDate(show.starts_at)}<br /><span className="text-[#efe6d8]/60">{WEEKDAYS[new Date(show.starts_at).getDay()]}, {fmtTime(show.starts_at)}</span></dd></div>
            <div><dt className="eyebrow !text-[#efe6d8]/45">Де</dt><dd className="mt-1.5">{th?.name || 'Театр не вказано'}<br /><span className="text-[#efe6d8]/60">{show.stage || th?.address || ''}</span></dd></div>
            {(show.entry.seat_row || show.entry.seat_number) && <div><dt className="eyebrow !text-[#efe6d8]/45">Місце</dt><dd className="mt-1.5">{[show.entry.seat_row && `ряд ${show.entry.seat_row}`, show.entry.seat_number && `місце ${show.entry.seat_number}`].filter(Boolean).join(', ')}</dd></div>}
            {(show.people || []).length > 0 && <div><dt className="eyebrow !text-[#efe6d8]/45">Разом із</dt><dd className="mt-1.5 flex -space-x-2">{show.people.map((p) => <Avatar key={p.profile?.id} p={p.profile} size={32} className="!border-[#0c1a19] !border-2" />)}</dd></div>}
          </dl>
          <div className="hair my-7" />
          <div className="count-row" aria-label="До початку">
            <div><b>{days}</b><span>{plural(days, 'день', 'дні', 'днів')}</span></div>
            <div><b>{hours}</b><span>{plural(hours, 'година', 'години', 'годин')}</span></div>
            <div><b>{mins}</b><span>{plural(mins, 'хвилина', 'хвилини', 'хвилин')}</span></div>
          </div>
          <div className="flex gap-3 mt-auto pt-8 flex-wrap"><a className="btn btn-primary" href={`#show-${show.id}`}>Квиток і деталі</a></div>
        </div>
      </div>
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

import FairyStage from '../components/FairyStage.jsx'
import React, { useEffect, useRef, useState } from 'react'
import { useData } from '../App.jsx'
import { stats, yearsOf } from '../lib/stats.js'
import { Frame, Poster, Stars, WaxSeal, fmtRating } from '../components/Ornaments.jsx'
import { Avatar, nameOf } from '../components/ShowBits.jsx'
import Ticket from '../components/Ticket.jsx'
import { MONTHS_NOM, plural, art, go, ROMAN_YEAR } from '../lib/util.js'

const MONTH_LOC = ['січні', 'лютому', 'березні', 'квітні', 'травні', 'червні', 'липні', 'серпні', 'вересні', 'жовтні', 'листопаді', 'грудні']

const Slide = ({ bg, dark, children, pos = 'center' }) => (
  <section className="snap-center shrink-0 w-full h-full relative overflow-hidden flex flex-col items-center justify-center text-center px-7"
    style={{ backgroundImage: bg && bg !== 'stage' ? `linear-gradient(${dark ? 'rgba(8,20,22,.5),rgba(8,20,22,.66)' : 'rgba(244,240,228,.55),rgba(244,240,228,.4)'}), url("${art(bg)}")` : undefined, backgroundSize: 'cover', backgroundPosition: pos }}>
    {bg === 'stage' && <FairyStage className="absolute inset-0 w-full h-full" />}
    <div className={`relative max-w-md w-full ${dark ? 'text-[#f7efdc]' : ''}`}>{children}</div>
  </section>
)

/* Підсумок року у вигляді сторіз, що гортаються вбік */
export default function Recap({ year }) {
  const { items, me, thMap } = useData()
  const st = stats(items, year)
  const years = yearsOf(items)
  const box = useRef(null)
  const [idx, setIdx] = useState(0)

  const n = st.count
  const maxM = Math.max(1, ...st.months.map((m) => m.length))
  const slides = !n ? [
    <Slide key="e" bg="moon.jpg" dark><div className="font-script text-[44px] leading-none">{year}</div><h1 className="font-display uppercase text-[56px] leading-[.9] mt-2">Завіса ще не піднялась</h1><p className="italic mt-4 text-[19px]">У цьому році ще немає переглянутих вистав.</p></Slide>,
  ] : [
    <Slide key="cover" bg="stage" dark>
      <div className="font-script text-[40px] leading-none">мій театральний</div>
      <h1 className="font-display uppercase text-[clamp(90px,30vw,150px)] leading-[.85] mt-1 foil foil-anim [filter:drop-shadow(0_3px_10px_rgba(0,0,0,.45))]">{year}</h1>
      <div className="smallcaps tracking-[.2em] text-[16px] mt-4">{nameOf(me)} · @{me.username}</div>
      <div className="mt-10 text-[15px] italic opacity-80">гортайте вбік →</div>
    </Slide>,
    <Slide key="count" bg="moon.jpg" dark pos="50% 30%">
      <div className="font-script text-[38px] leading-none">завіса піднімалась</div>
      <div className="font-old text-[clamp(120px,40vw,190px)] leading-none mt-2">{n}</div>
      <div className="font-display uppercase text-[36px] leading-none">{plural(n, 'раз', 'рази', 'разів')}</div>
      <p className="text-[20px] mt-6">у {st.theatresCount} {plural(st.theatresCount, 'театрі', 'театрах', 'театрах')}{st.spent ? <>, на квитки пішло {st.spent.toLocaleString('uk-UA')} грн</> : null}</p>
    </Slide>,
    <Slide key="tickets" bg="stage.jpg" dark pos="50% 15%">
      <div className="font-script text-terra text-[40px] leading-none">колекція квитків</div>
      <div className="relative mt-6 mx-auto w-[86%]" style={{ height: `${Math.min(4, n) * 16 + 30}vw`, maxHeight: Math.min(4, n) * 70 + 140 }}>
        {[...st.seen].sort((a, b) => new Date(a.starts_at) - new Date(b.starts_at)).slice(-4).map((t, i, arr) => (
          <div key={t.id} className="absolute inset-x-0 recap-fan" style={{ top: `${i * (100 / (arr.length + 1.4))}%`, '--r': `${(i % 2 ? 1 : -1) * (2 + i)}deg`, animationDelay: `${.25 + i * .18}s`, zIndex: i }}>
            <Ticket show={t} theatre={thMap[t.theatre_id]?.name} used />
          </div>
        ))}
      </div>
      <p className="italic text-[18px] mt-4 text-ink/80">{n > 4 ? `і ще ${n - 4} — усі в щоденнику` : 'кожен — у щоденнику'}</p>
    </Slide>,
    <Slide key="months" bg="forest.jpg" dark>
      <div className="font-script text-[38px] leading-none">найтеатральніший місяць</div>
      <h2 className="font-display uppercase text-[64px] leading-[.9] mt-2">{MONTHS_NOM[st.busiest[0]]}</h2>
      <p className="text-[19px] mt-2">у {MONTH_LOC[st.busiest[0]]} — {st.busiest[1]} {plural(st.busiest[1], 'вистава', 'вистави', 'вистав')}</p>
      <div className="mt-8 grid grid-cols-12 gap-1 items-end h-28">{st.months.map((m, k) => <div key={k} className="flex flex-col items-center justify-end h-full"><div className="w-full rounded-[1px]" style={{ height: `${(m.length / maxM) * 100}%`, minHeight: m.length ? 6 : 2, background: k === st.busiest[0] ? '#D0607A' : 'rgba(247,239,220,.75)' }} /><span className="text-[10px] mt-1 opacity-80">{MONTHS_NOM[k].slice(0, 1)}</span></div>)}</div>
    </Slide>,
    st.best && <Slide key="best" bg="satin.jpg" dark>
      <div className="font-script text-terra text-[40px] leading-none">вечір року</div>
      <Frame className="w-[46%] mx-auto mt-4 rotate-[-2deg]" innerClass="aspect-[2/3]"><Poster show={st.best} theatre={thMap[st.best.theatre_id]?.name} /></Frame>
      <h2 className="font-display uppercase text-velvet text-[40px] leading-[.95] mt-5 [text-wrap:balance]">{st.best.title}</h2>
      <div className="mt-2 flex justify-center items-center gap-2"><b className="font-old text-[28px] text-terra">{fmtRating(st.best.entry.rating)}</b><Stars value={st.best.entry.rating} size={22} /></div>
      <p className="italic mt-1">{thMap[st.best.theatre_id]?.name}</p>
    </Slide>,
    <Slide key="fav" bg="pierrot.jpg" dark pos="50% 25%">
      <div className="font-script text-[38px] leading-none">мій жанр</div>
      <h2 className="font-display uppercase text-[56px] leading-[.9] mt-1">{st.favGenre || 'різні'}</h2>
      <div className="w-12 h-px bg-current mx-auto my-6 opacity-70" />
      <div className="font-script text-[38px] leading-none">мій театр</div>
      <h2 className="font-display uppercase text-[40px] leading-[.95] mt-1 [text-wrap:balance]">{thMap[st.favTheatreId]?.name || '—'}</h2>
      {st.avg ? <p className="mt-6 text-[19px]">середня оцінка — <b className="font-old">{st.avg.toFixed(1)}</b></p> : null}
    </Slide>,
    <Slide key="people" bg="pierrot-tall.jpg" dark>
      <div className="font-script text-[38px] leading-none">{st.companions.length ? 'найчастіше в залі поруч' : 'цей рік — тет-а-тет зі сценою'}</div>
      {st.companions.length > 0 && <ul className="mt-6 space-y-4">{st.companions.slice(0, 3).map(({ profile, n: k }) => <li key={profile.id} className="flex items-center gap-4 justify-center"><Avatar p={profile} size={64} /><span className="text-left"><span className="block font-display uppercase text-[30px] leading-none">{nameOf(profile)}</span><span className="italic">{k} {plural(k, 'вечір', 'вечори', 'вечорів')} разом</span></span></li>)}</ul>}
      {st.alone > 0 && <p className="mt-8 text-[19px]">а {st.alone} {plural(st.alone, 'виставу', 'вистави', 'вистав')} — наодинці з собою</p>}
    </Slide>,
    st.quote && <Slide key="quote" bg="satin.jpg" dark pos="60% 50%">
      <div className="font-script text-terra text-[40px] leading-none">цитата року</div>
      <blockquote className="font-old italic text-[30px] leading-snug mt-6 text-ink">«{st.quote.entry.quote}»</blockquote>
      <p className="smallcaps text-[16px] mt-4 text-ink/70">{st.quote.title}</p>
    </Slide>,
    <Slide key="end" bg="stage" dark>
      <WaxSeal text="T" size={90} className="mx-auto" />
      <div className="font-script text-[40px] leading-none mt-4">до зустрічі в</div>
      <h2 className="font-display uppercase text-[90px] leading-[.85]">{year + 1}</h2>
      <p className="italic mt-4">Зробіть скриншот, щоб поділитися.</p>
      <button className="btn btn-primary mt-6" onClick={() => go('home')}>До щоденника</button>
    </Slide>,
  ].filter(Boolean)

  const goTo = (i) => { const el = box.current; if (!el) return; const k = Math.max(0, Math.min(slides.length - 1, i)); el.scrollTo({ left: k * el.clientWidth, behavior: 'smooth' }) }
  useEffect(() => {
    const el = box.current; if (!el) return
    const onScroll = () => setIdx(Math.round(el.scrollLeft / el.clientWidth))
    const onKey = (e) => { if (e.key === 'ArrowRight') goTo(idx + 1); if (e.key === 'ArrowLeft') goTo(idx - 1); if (e.key === 'Escape') go('home') }
    el.addEventListener('scroll', onScroll, { passive: true }); addEventListener('keydown', onKey)
    return () => { el.removeEventListener('scroll', onScroll); removeEventListener('keydown', onKey) }
  })

  return (
    <div className="fixed inset-0 bg-[#071d1d] z-50 flex flex-col" style={{ paddingTop: 'env(safe-area-inset-top)', paddingBottom: 'env(safe-area-inset-bottom)' }}>
      <div className="flex gap-1 px-3 pt-3" aria-hidden="true">{slides.map((_, i) => <span key={i} className={`flex-1 h-[3px] rounded-full ${i <= idx ? 'bg-[#f7efdc]' : 'bg-[#f7efdc]/30'}`} />)}</div>
      <div className="flex items-center justify-between px-3 py-2 text-[#f7efdc]">
        <span className="smallcaps text-[15px]">підсумок {ROMAN_YEAR(year)}</span>
        <div className="flex items-center gap-2">
          {years.length > 1 && <select className="bg-transparent border border-[#f7efdc]/50 text-[15px] px-2 py-1" value={year} onChange={(e) => go(`recap-${e.target.value}`)} aria-label="Рік">{years.map((y) => <option key={y} value={y} className="text-ink">{y}</option>)}</select>}
          <button className="text-[26px] leading-none px-2" onClick={() => go('home')} aria-label="Закрити">×</button>
        </div>
      </div>
      <div ref={box} className="flex-1 flex overflow-x-auto snap-x snap-mandatory no-scrollbar">{slides}</div>
      <div className="flex justify-between px-4 py-3 text-[#f7efdc]">
        <button className="smallcaps text-[16px] disabled:opacity-30 min-h-[44px] px-2" disabled={idx === 0} onClick={() => goTo(idx - 1)}>← назад</button>
        <button className="smallcaps text-[16px] disabled:opacity-30 min-h-[44px] px-2" disabled={idx >= slides.length - 1} onClick={() => goTo(idx + 1)}>далі →</button>
      </div>
    </div>
  )
}

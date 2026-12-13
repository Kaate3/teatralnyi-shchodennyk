import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useData } from '../App.jsx'
import { stats, yearsOf } from '../lib/stats.js'
import { Frame, Poster, Stars, WaxSeal, fmtRating } from '../components/Ornaments.jsx'
import { Avatar, nameOf, portraitFor, avatarSrc } from '../components/ShowBits.jsx'
import Ticket from '../components/Ticket.jsx'
import { ShareImage, loadImg, photoBackdrop, wrap, star, spaced, poster as drawPoster, FONTS, W, H, GOLD, CREAM } from '../components/ShareTicket.jsx'
import { MONTHS_NOM, plural, art, go, ROMAN_YEAR } from '../lib/util.js'
import { personaOf, zodiacOf } from '../lib/persona.js'

const MONTH_LOC = ['січні', 'лютому', 'березні', 'квітні', 'травні', 'червні', 'липні', 'серпні', 'вересні', 'жовтні', 'листопаді', 'грудні']

/*
  Підсумок року — сторіз, як в Instagram:
  тло-фото повільно наближається, над ним шари колажу (зірки, постери, квитки, портрети на нитках),
  текст з’являється по черзі. Слайди гортаються самі, дотик ліворуч — назад, праворуч — далі,
  утримання — пауза. Будь-який підсумок можна зберегти картинкою 9:16 і поділитися в Instagram.
*/

/* Число, що «набігає» від нуля */
function CountUp({ to, ms = 1400, delay = 300 }) {
  const [v, setV] = useState(0)
  useEffect(() => {
    let raf, t0
    const tick = (t) => { t0 ??= t; const k = Math.min(1, Math.max(0, (t - t0 - delay) / ms)); setV(Math.round(to * (1 - Math.pow(1 - k, 3)))); if (k < 1) raf = requestAnimationFrame(tick) }
    raf = requestAnimationFrame(tick); return () => cancelAnimationFrame(raf)
  }, [to, ms, delay])
  return <>{v.toLocaleString('uk-UA')}</>
}

/* Шар мерехтливих зірок */
function Sparks({ n = 18, seed = 1 }) {
  const list = useMemo(() => { let s = seed * 97; const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280); return Array.from({ length: n }, () => ({ x: r() * 100, y: r() * 100, s: 6 + r() * 14, d: r() * 3, t: 2 + r() * 3 })) }, [n, seed])
  return <div className="rc-sparks" aria-hidden="true">{list.map((p, i) => <span key={i} style={{ left: p.x + '%', top: p.y + '%', width: p.s, height: p.s, animationDelay: `${p.d}s`, animationDuration: `${p.t}s` }} />)}</div>
}

/* З’являється по черзі: d — затримка в секундах, fx — вид появи */
const In = ({ d = 0, fx = 'up', className = '', children, as: Tag = 'div', style }) => <Tag className={`rc-in rc-${fx} ${className}`} style={{ animationDelay: `${d}s`, ...style }}>{children}</Tag>

function Scene({ bg, pos = 'center', dim = .5, children, sparks = 14, seed }) {
  return (
    <div className="absolute inset-0 overflow-hidden">
      <img src={art(bg)} alt="" className="rc-bg" style={{ objectPosition: pos }} />
      <div className="absolute inset-0" style={{ background: `linear-gradient(180deg, rgba(6,20,20,${dim * .6}), rgba(6,20,20,${dim}) 45%, rgba(6,20,20,${Math.min(.95, dim + .3)}))` }} />
      {sparks > 0 && <Sparks n={sparks} seed={seed} />}
      <div className="relative h-full flex flex-col items-center justify-center text-center px-7 text-[#f7efdc]">{children}</div>
    </div>
  )
}

export default function Recap({ year }) {
  const { items, me, thMap } = useData()
  const st = stats(items, year)
  const years = yearsOf(items)
  const [idx, setIdx] = useState(0)
  const [paused, setPaused] = useState(false)
  const press = useRef(null)
  const n = st.count
  const maxM = Math.max(1, ...st.months.map((m) => m.length))
  const posters = [...st.seen].sort((a, b) => (b.entry.rating || 0) - (a.entry.rating || 0)).slice(0, 6)
  const th = (s) => thMap[s?.theatre_id]?.name
  const who = personaOf(st)
  const zod = zodiacOf(st)

  const slides = !n ? [
    { key: 'e', dur: 7000, el: <Scene bg="moon.jpg" pos="50% 40%"><In className="font-script text-[44px] leading-none">{year}</In><In d={.3} fx="zoom" as="h1" className="font-display uppercase text-[52px] leading-[.9] mt-2">Завіса ще не піднялась</In><In d={.7} as="p" className="italic mt-4 text-[19px]">У цьому році ще немає переглянутих вистав.</In></Scene> },
  ] : [
    { key: 'cover', dur: 6500, el: (
      <Scene bg="stage.jpg" pos="50% 35%" dim={.35} seed={2}>
        <div className="rc-drape rc-drape-l" style={{ backgroundImage: `url(${art('satin.jpg')})` }} />
        <div className="rc-drape rc-drape-r" style={{ backgroundImage: `url(${art('satin.jpg')})` }} />
        <div className="absolute top-0 inset-x-0 flex justify-center z-[2]"><In d={1.1} fx="drop" className="rc-hang flex flex-col items-center"><span className="block w-px h-24 bg-[#e9cf8e]/70" /><Avatar p={me} size={86} className="!border-2 shadow-[0_10px_30px_rgba(0,0,0,.6)]" /></In></div>
        <In d={1.4} className="font-script text-rose text-[42px] leading-none mt-24">мій театральний</In>
        <In d={1.7} fx="zoom" as="h1" className="font-display text-[clamp(96px,32vw,170px)] leading-[.85] mt-1 foil-title">{year}</In>
        <In d={2.2} className="smallcaps tracking-[.2em] text-[16px] mt-4">{nameOf(me)} · @{me.username}</In>
        <In d={3} className="mt-10 text-[15px] italic opacity-80 rc-pulse">торкніться, щоб гортати →</In>
      </Scene>) },
    { key: 'count', dur: 6500, el: (
      <Scene bg="moon.jpg" pos="50% 30%" dim={.55} seed={3}>
        <div className="absolute inset-0 pointer-events-none">
          {posters.map((s, i) => (
            <div key={s.id} className="rc-pile" style={{ left: `${[4, 62, 8, 66, 30, 40][i]}%`, top: `${[8, 6, 62, 64, 74, 2][i]}%`, '--r': `${[-12, 9, 7, -8, 4, -5][i]}deg`, animationDelay: `${.2 + i * .15}s` }}>
              <Frame className="w-[26vw] max-w-[120px]" innerClass="aspect-[2/3]"><Poster show={s} theatre={th(s)} small /></Frame>
            </div>
          ))}
        </div>
        <div className="relative rc-glass px-6 py-6">
          <In d={.4} className="font-script text-rose text-[38px] leading-none">завіса піднімалась</In>
          <div className="font-display text-[clamp(120px,40vw,200px)] leading-none mt-2 foil-title"><CountUp to={n} ms={900} delay={600} /></div>
          <In d={1.2} className="font-display uppercase text-[34px] leading-none">{plural(n, 'раз', 'рази', 'разів')}</In>
          <In d={1.8} as="p" className="text-[19px] mt-5">у {st.theatresCount} {plural(st.theatresCount, 'театрі', 'театрах', 'театрах')}{st.spent ? <>, на квитки — <b><CountUp to={st.spent} delay={1800} /></b> грн</> : null}</In>
        </div>
      </Scene>) },
    { key: 'tickets', dur: 6500, el: (
      <Scene bg="stage.jpg" pos="50% 12%" dim={.6} seed={4}>
        <In className="font-script text-rose text-[40px] leading-none">колекція квитків</In>
        <div className="relative mt-6 mx-auto w-[86%] max-w-[380px]" style={{ height: `${Math.min(4, n) * 16 + 30}vw`, maxHeight: Math.min(4, n) * 70 + 140 }}>
          {[...st.seen].sort((a, b) => new Date(a.starts_at) - new Date(b.starts_at)).slice(-4).map((t, i, arr) => (
            <div key={t.id} className="absolute inset-x-0 recap-fan" style={{ top: `${i * (100 / (arr.length + 1.4))}%`, '--r': `${(i % 2 ? 1 : -1) * (2 + i)}deg`, animationDelay: `${.35 + i * .25}s`, zIndex: i }}>
              <Ticket show={t} theatre={th(t)} used />
            </div>
          ))}
        </div>
        <In d={1.6} as="p" className="italic text-[18px] mt-4">{n > 4 ? `і ще ${n - 4} — усі в щоденнику` : 'кожен — у щоденнику'}</In>
      </Scene>) },
    st.busiest && { key: 'months', dur: 6500, el: (
      <Scene bg="forest.jpg" pos="50% 35%" dim={.5} seed={5}>
        <In className="font-script text-rose text-[38px] leading-none">найтеатральніший місяць</In>
        <h2 className="font-display uppercase text-[clamp(48px,15vw,72px)] leading-[.9] mt-2 foil-title">{[...MONTHS_NOM[st.busiest[0]]].map((ch, i) => <span key={i} className="rc-in rc-letter" style={{ animationDelay: `${.3 + i * .06}s` }}>{ch}</span>)}</h2>
        <In d={1} as="p" className="text-[19px] mt-2">у {MONTH_LOC[st.busiest[0]]} — {st.busiest[1]} {plural(st.busiest[1], 'вистава', 'вистави', 'вистав')}</In>
        <div className="mt-8 w-full max-w-[380px] grid grid-cols-12 gap-1 items-end h-32">{st.months.map((m, k) => (
          <div key={k} className="flex flex-col items-center justify-end h-full">
            <div className="w-full rounded-t-[3px] rc-bar" style={{ height: `${(m.length / maxM) * 100}%`, minHeight: m.length ? 6 : 2, animationDelay: `${1.1 + k * .07}s`, background: k === st.busiest[0] ? 'linear-gradient(180deg,#f8cdd3,#d47f8d)' : 'linear-gradient(180deg,#fff3c4,#c98a1e)', opacity: m.length ? 1 : .35 }} />
            <span className="text-[10px] mt-1 opacity-80">{MONTHS_NOM[k].slice(0, 1)}</span>
          </div>))}
        </div>
      </Scene>) },
    st.best && { key: 'best', dur: 7000, el: (
      <Scene bg="satin.jpg" pos="40% 50%" dim={.45} seed={6} sparks={20}>
        <div className="rc-spot" />
        <In className="font-script text-rose text-[40px] leading-none relative">вечір року</In>
        <In d={.3} fx="rise" className="w-[48%] max-w-[220px] mx-auto mt-4 relative"><Frame className="rotate-[-2deg]" innerClass="aspect-[2/3]"><Poster show={st.best} theatre={th(st.best)} /></Frame></In>
        <In d={1} as="h2" className="font-display uppercase text-[clamp(30px,9vw,42px)] leading-[.95] mt-5 [text-wrap:balance] relative">{st.best.title}</In>
        <In d={1.4} className="mt-2 flex justify-center items-center gap-2 relative"><b className="font-display text-[28px] text-rose">{fmtRating(st.best.entry.rating)}</b><Stars value={st.best.entry.rating} size={24} /></In>
        <In d={1.7} as="p" className="italic mt-1 relative">{th(st.best)}</In>
      </Scene>) },
    { key: 'fav', dur: 6500, el: (
      <Scene bg="pierrot.jpg" pos="50% 25%" dim={.55} seed={7}>
        <In className="font-script text-rose text-[38px] leading-none">мій жанр</In>
        <In d={.4} fx="stamp" className="rc-tag mt-3" style={{ background: '#f2b8c0', '--r': '-3deg' }}>{st.favGenre || 'різні'}</In>
        <In d={1} className="font-script text-rose text-[38px] leading-none mt-9">мій театр</In>
        <In d={1.4} fx="stamp" className="rc-tag mt-3" style={{ background: '#f0d696', '--r': '2deg' }}>{th({ theatre_id: st.favTheatreId }) || '—'}</In>
        {st.avg ? <In d={2} as="p" className="mt-9 text-[19px]">середня оцінка — <b className="font-display text-[26px] text-rose">{st.avg.toFixed(1).replace('.', ',')}</b></In> : null}
      </Scene>) },
    { key: 'people', dur: 7000, el: (
      <Scene bg="pierrot-tall.jpg" pos="50% 40%" dim={.6} seed={8}>
        <In className="font-script text-rose text-[36px] leading-none">{st.companions.length ? 'найчастіше в залі поруч' : 'цей рік — тет-а-тет зі сценою'}</In>
        {st.companions.length > 0 && (
          <div className="flex justify-center gap-4 mt-2 w-full">
            {st.companions.slice(0, 3).map(({ profile, n: k }, i) => (
              <div key={profile.id} className="rc-in rc-drop rc-hang flex flex-col items-center" style={{ animationDelay: `${.3 + i * .3}s`, '--sway': `${2 + i}deg` }}>
                <span className="block w-px bg-[#e9cf8e]/70" style={{ height: [60, 110, 80][i] }} />
                <Avatar p={profile} size={i === 0 ? 96 : 76} className="!border-2 shadow-[0_10px_30px_rgba(0,0,0,.6)]" />
                <span className="font-display text-[20px] leading-tight mt-2">{nameOf(profile)}</span>
                <span className="italic text-[14px] opacity-85">{k} {plural(k, 'вечір', 'вечори', 'вечорів')}</span>
              </div>
            ))}
          </div>
        )}
        {st.alone > 0 && <In d={1.6} as="p" className="mt-8 text-[18px]">а {st.alone} {plural(st.alone, 'виставу', 'вистави', 'вистав')} — наодинці з собою</In>}
      </Scene>) },
    { key: 'persona', dur: 8000, el: (
      <Scene bg="stage.jpg" pos="50% 30%" dim={.72} seed={11} sparks={18}>
        <In className="eyebrow !text-[#e9cf8e]">ваш театральний образ року</In>
        <In d={.4} fx="rise" className="mt-5"><div className="rc-arch"><img src={art(who.img)} alt={who.name} /></div></In>
        <h2 className="ed-title text-[clamp(44px,13vw,64px)] mt-5">{[...who.name].map((ch, i) => <span key={i} className="rc-in rc-letter" style={{ animationDelay: `${1.1 + i * .07}s` }}>{ch}</span>)}</h2>
        <In d={1.8} as="p" className="font-display italic text-[20px] text-[#e8b4b8] mt-2 max-w-xs">«{who.motto}»</In>
        <In d={2.3} as="p" className="text-[15px] leading-relaxed text-[#efe6d8]/80 mt-4 max-w-xs">{who.text}</In>
      </Scene>) },
    zod && { key: 'zodiac', dur: 7000, el: (
      <Scene bg="forest.jpg" pos="50% 40%" dim={.62} seed={12} sparks={26}>
        <In className="eyebrow !text-[#e9cf8e]">театральний зодіак</In>
        <In d={.3} fx="zoom" className="rc-glyph">{zod.glyph}</In>
        <In d={.9} className="text-[15px] text-[#efe6d8]/70 mt-2">ваш знак</In>
        <h2 className="ed-title text-[clamp(52px,15vw,76px)] mt-1"><i>{zod.sign}</i></h2>
        <In d={1.5} as="p" className="text-[16px] leading-relaxed text-[#efe6d8]/85 mt-4 max-w-xs">{zod.text}</In>
        <In d={2} as="p" className="eyebrow !text-[#efe6d8]/50 mt-6">за вашим найтеатральнішим місяцем — {MONTHS_NOM[zod.month].toLowerCase()}</In>
      </Scene>) },
    st.quote && { key: 'quote', dur: 8000, el: (
      <Scene bg="moon.jpg" pos="50% 45%" dim={.7} seed={9}>
        <In className="font-script text-rose text-[40px] leading-none">цитата року</In>
        <blockquote className="font-old italic text-[clamp(22px,7vw,30px)] leading-snug mt-6">«{st.quote.entry.quote.split(/\s+/).map((w, i) => <span key={i} className="rc-in rc-word mr-[.28em]" style={{ animationDelay: `${.4 + i * .09}s` }}>{w}</span>)}»</blockquote>
        <In d={1.5} as="p" className="smallcaps text-[16px] mt-4 opacity-80">{st.quote.title}</In>
      </Scene>) },
    { key: 'end', dur: 0, el: (
      <Scene bg="stage.jpg" pos="50% 55%" dim={.5} seed={10} sparks={22}>
        <In fx="stamp" style={{ '--r': '-8deg' }}><WaxSeal text="T" size={90} className="mx-auto" /></In>
        <In d={.5} className="font-script text-rose text-[40px] leading-none mt-4">до зустрічі в</In>
        <In d={.8} fx="zoom" as="h2" className="font-display text-[clamp(80px,26vw,120px)] leading-[.85] foil-title">{year + 1}</In>
        <In d={1.3} className="mt-7 flex flex-col gap-2 items-center" >
          <ShareImage draw={() => drawRecap({ st, year, me, thMap })} name={`teatr-${year}.png`} title={`Мій театральний ${year}`} className="btn btn-primary" label="Поділитися підсумком в Instagram" busyLabel="Малюю сторіз…" alt={`Мій театральний ${year}`} />
          <button className="btn btn-ghost" onClick={(e) => { e.stopPropagation(); go('home') }}>До щоденника</button>
        </In>
      </Scene>) },
  ].filter(Boolean)

  const last = slides.length - 1
  const next = useCallback(() => setIdx((i) => Math.min(last, i + 1)), [last])
  const prev = useCallback(() => setIdx((i) => Math.max(0, i - 1)), [])
  const cur = slides[Math.min(idx, last)]

  // автогортання: доки слайд не на паузі й не останній
  useEffect(() => {
    if (paused || !cur.dur || idx >= last) return
    const t = setTimeout(next, cur.dur); return () => clearTimeout(t)
  }, [idx, paused, cur.dur, last, next])
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'ArrowRight') next(); if (e.key === 'ArrowLeft') prev(); if (e.key === 'Escape') go('home'); if (e.key === ' ') setPaused((p) => !p) }
    addEventListener('keydown', onKey); return () => removeEventListener('keydown', onKey)
  }, [next, prev])
  useEffect(() => { setIdx(0) }, [year])

  // дотик: коротко ліворуч/праворуч — гортати, утримання — пауза, свайп — гортати
  const down = (e) => { if (e.target.closest('button,a,select')) return; press.current = { x: e.clientX, y: e.clientY, t: Date.now() }; setPaused(true) }
  const up = (e) => {
    const p = press.current; press.current = null; setPaused(false)
    if (!p) return
    const dx = e.clientX - p.x, dy = e.clientY - p.y
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) return dx < 0 ? next() : prev()
    if (Date.now() - p.t > 350) return
    const w = e.currentTarget.getBoundingClientRect()
    if (e.clientX - w.left < w.width * .3) prev(); else next()
  }

  return (
    <div className="fixed inset-0 bg-[#071d1d] z-50 flex flex-col select-none" style={{ paddingTop: 'env(safe-area-inset-top)', paddingBottom: 'env(safe-area-inset-bottom)' }}>
      <div className="relative flex-1 max-w-[560px] w-full mx-auto overflow-hidden md:my-4 md:rounded-[22px] md:shadow-[0_0_0_1px_rgba(217,184,102,.4),0_40px_80px_-30px_rgba(0,0,0,.9)]"
        onPointerDown={down} onPointerUp={up} onPointerCancel={() => { press.current = null; setPaused(false) }}>
        <div key={cur.key + year} className="absolute inset-0 rc-slide">{cur.el}</div>

        <div className="absolute top-0 inset-x-0 z-10 bg-gradient-to-b from-black/50 to-transparent pb-6">
          <div className="flex gap-1 px-3 pt-3" aria-hidden="true">
            {slides.map((s, i) => (
              <span key={s.key} className="flex-1 h-[3px] rounded-full bg-[#f7efdc]/30 overflow-hidden">
                <span className={`block h-full bg-[#f7efdc] ${i === idx && s.dur ? 'rc-progress' : ''}`} style={{ width: i < idx || (i === idx && !s.dur) ? '100%' : i === idx ? undefined : '0%', animationDuration: `${s.dur}ms`, animationPlayState: paused ? 'paused' : 'running' }} />
              </span>
            ))}
          </div>
          <div className="flex items-center justify-between px-3 pt-2 text-[#f7efdc]">
            <span className="flex items-center gap-2"><Avatar p={me} size={28} /><span className="smallcaps text-[14px]">підсумок {ROMAN_YEAR(year)}</span></span>
            <div className="flex items-center gap-1">
              {years.length > 1 && <select className="bg-transparent border border-[#f7efdc]/50 rounded-full text-[14px] px-2 py-0.5" value={year} onChange={(e) => go(`recap-${e.target.value}`)} aria-label="Рік">{years.map((y) => <option key={y} value={y} className="text-[#2b2235]">{y}</option>)}</select>}
              {n > 0 && <ShareImage draw={() => drawRecap({ st, year, me, thMap })} name={`teatr-${year}.png`} title={`Мій театральний ${year}`} className="w-10 h-10 grid place-items-center" busyLabel="…" alt={`Мій театральний ${year}`}><ShareIcon /></ShareImage>}
              <button className="w-10 h-10 text-[28px] leading-none" onClick={() => setPaused((p) => !p)} aria-label={paused ? 'Продовжити' : 'Пауза'}>{paused ? '▸' : <span className="text-[18px] tracking-[-2px]">❙❙</span>}</button>
              <button className="w-10 h-10 text-[28px] leading-none" onClick={() => go('home')} aria-label="Закрити">×</button>
            </div>
          </div>
        </div>
        <span className="sr-only" aria-live="polite">Слайд {idx + 1} з {slides.length}</span>
      </div>
    </div>
  )
}

const ShareIcon = () => <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-label="Поділитися"><path d="M12 3v12M7 8l5-5 5 5" /><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" /></svg>

/* Сторіз 1080×1920 з підсумком року: сцена, рік золотом, цифри, вечір року, компаньйони */
export async function drawRecap({ st, year, me, thMap }) {
  await Promise.all([...FONTS, '400 200px "Yeseva One"', '400 40px "Playfair Display"', 'italic 400 40px "Playfair Display"'].map((f) => document.fonts.load(f, 'АаБбЯя0').catch(() => {})))
  const c = document.createElement('canvas'); c.width = W; c.height = H
  const ctx = c.getContext('2d')
  ctx.fillStyle = '#0a2526'; ctx.fillRect(0, 0, W, H)
  await photoBackdrop(ctx, 'stage.jpg', .62)
  ctx.textAlign = 'center'
  const foil = (y0, y1) => { const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, '#fff3c4'); g.addColorStop(.5, '#e7b955'); g.addColorStop(1, '#b5781a'); return g }
  ctx.fillStyle = '#f2b8c0'; ctx.font = '400 78px "Marck Script", cursive'; ctx.fillText('мій театральний', W / 2, 230)
  ctx.save(); ctx.shadowColor = 'rgba(255,200,120,.45)'; ctx.shadowBlur = 40; ctx.fillStyle = foil(250, 450); ctx.font = '400 220px "Yeseva One", Oranienbaum, serif'; ctx.fillText(String(year), W / 2, 440); ctx.restore()

  // три цифри в рамочках
  const cells = [[st.count, plural(st.count, 'вистава', 'вистави', 'вистав')], [st.theatresCount, plural(st.theatresCount, 'театр', 'театри', 'театрів')], [st.avg ? st.avg.toFixed(1).replace('.', ',') : '—', 'оцінка']]
  cells.forEach(([v, l], i) => {
    const x = 120 + i * 290, y = 500
    ctx.fillStyle = 'rgba(10,38,37,.72)'; roundRect(ctx, x, y, 260, 180, 24); ctx.fill()
    ctx.strokeStyle = 'rgba(217,184,102,.6)'; ctx.lineWidth = 2; roundRect(ctx, x, y, 260, 180, 24); ctx.stroke()
    ctx.fillStyle = foil(y + 30, y + 130); ctx.font = '400 96px "Yeseva One", serif'; ctx.fillText(String(v), x + 130, y + 108)
    ctx.fillStyle = CREAM; ctx.font = '600 26px "Cormorant SC", serif'; spaced(ctx, '3px'); ctx.fillText(l.toUpperCase(), x + 132, y + 150); spaced(ctx, '0px')
  })

  let y = 760
  if (st.best) {
    ctx.fillStyle = '#f2b8c0'; ctx.font = '400 64px "Marck Script", cursive'; ctx.fillText('вечір року', W / 2, y + 20)
    const im = await loadImg(st.best.poster_url) || await loadImg(art('pierrot.jpg'))
    const pw = 230, ph = 330, px = W / 2 - pw / 2, py = y + 50
    if (im) { ctx.save(); ctx.translate(W / 2, py + ph / 2); ctx.rotate(-.03); ctx.translate(-W / 2, -(py + ph / 2)); drawPoster(ctx, im, px, py, pw, ph); ctx.restore() }
    y = py + ph + 85
    ctx.fillStyle = CREAM; ctx.font = '400 58px "Yeseva One", serif'
    wrap(ctx, st.best.title.toUpperCase(), W - 200, 2).forEach((l) => { ctx.fillText(l, W / 2, y); y += 66 })
    const r = st.best.entry.rating / 2
    for (let i = 0; i < 5; i++) star(ctx, W / 2 - 160 + i * 80, y + 10, 32, Math.max(0, Math.min(1, r - i)))
    y += 90
  }
  if (st.busiest) {
    ctx.fillStyle = 'rgba(246,233,214,.9)'; ctx.font = 'italic 400 36px "Playfair Display", serif'
    ctx.fillText(`найтеатральніший місяць — ${MONTHS_NOM[st.busiest[0]].toLowerCase()}`, W / 2, y); y += 60
  }
  { const who = personaOf(st), z = zodiacOf(st); ctx.fillStyle = 'rgba(246,233,214,.92)'; ctx.font = 'italic 400 40px "Playfair Display", serif'; ctx.fillText(`мій образ — ${who.name}${z ? ` · знак — ${z.sign}` : ''}`, W / 2, y); y += 60 }

  // компаньйони: портрети в золотих колах
  const comp = st.companions.slice(0, 4)
  if (comp.length && y < H - 300) {
    y += 30
    ctx.fillStyle = '#f2b8c0'; ctx.font = '400 54px "Marck Script", cursive'; ctx.fillText('разом зі мною', W / 2, y); y += 40
    const R = 56, gap = 40, total = comp.length * 2 * R + (comp.length - 1) * gap
    for (let i = 0; i < comp.length; i++) {
      const p = comp[i].profile; const cx = W / 2 - total / 2 + R + i * (2 * R + gap), cy = y + R + 10
      const im = (await loadImg(avatarSrc(p))) || await loadImg(art(portraitFor(p.id)[0]))
      ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.clip()
      if (im) { const s = Math.max(2 * R / im.width, 2 * R / im.height); ctx.drawImage(im, cx - im.width * s / 2, cy - im.height * s / 2, im.width * s, im.height * s) }
      ctx.restore()
      ctx.strokeStyle = GOLD; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke()
      ctx.fillStyle = CREAM; ctx.font = '500 26px Manrope, sans-serif'; ctx.fillText((p.display_name || p.username || '').split(' ')[0], cx, cy + R + 40)
    }
  }
  ctx.fillStyle = 'rgba(217,189,132,.9)'; ctx.font = '600 28px Manrope, sans-serif'
  ctx.fillText(`Театральний щоденник · @${me.username}`, W / 2, H - 70)
  return c
}

function roundRect(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath() }

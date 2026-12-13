import FairyStage from './FairyStage.jsx'
import React from 'react'
import { art } from '../lib/util.js'

/* Рваний край (маска) для фрагментів полотен */
export function tornPath(w, h, seed = 7, amp = 5, step = 9) {
  let s = seed * 977; const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280)
  const pts = []
  for (let x = 0; x <= w; x += step) pts.push([x, rnd() * amp])
  for (let y = step; y <= h; y += step) pts.push([w - rnd() * amp, y])
  for (let x = w - step; x >= 0; x -= step) pts.push([x, h - rnd() * amp])
  for (let y = h - step; y > 0; y -= step) pts.push([rnd() * amp, y])
  return 'M' + pts.map((p) => p.map((n) => n.toFixed(1)).join(' ')).join('L') + 'Z'
}
export const tornMask = (seed = 3) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 400' preserveAspectRatio='none'><path d='${tornPath(400, 400, seed, 7, 8)}'/></svg>`)}")`

/* Фрагмент картини: прямокутний, рваний або в овальній рамці */
export function Fragment({ src, alt = '', torn = false, seed = 3, className = '', imgClass = '', style, pos = 'center' }) {
  if (torn) return (
    <div className={`shadow-cut ${className}`} style={style}>
      <div className="torn w-full h-full" style={{ '--torn': tornMask(seed) }}>
        <img src={art(src)} alt={alt} loading="lazy" className={`w-full h-full object-cover block ${imgClass}`} style={{ objectPosition: pos }} />
      </div>
    </div>
  )
  return <div className={`clip overflow-hidden ${className}`} style={style}><img src={art(src)} alt={alt} loading="lazy" className={imgClass} style={{ objectPosition: pos }} /></div>
}

/* Мереживо: справжній візерунок із дірочками, крізь які видно фон */
/* Фестони з перлинками: край сторінки, як у казкової завіси (раніше — мереживо) */
export function Lace({ flip = false, className = '', color = '#0c2d2c' }) {
  const id = React.useId().replace(/:/g, '')
  return (
    <svg className={`block w-full h-[34px] ${className}`} style={{ transform: flip ? 'scaleY(-1)' : undefined, filter: 'drop-shadow(0 -4px 6px rgba(0,0,0,.35))' }} aria-hidden="true" preserveAspectRatio="none">
      <defs>
        <pattern id={`p${id}`} width="44" height="34" patternUnits="userSpaceOnUse">
          <path d="M0 34 V18 A 22 16 0 0 1 44 18 V34 Z" fill={color} />
          <path d="M0 18 A 22 16 0 0 1 44 18" fill="none" stroke="#C9A24A" strokeWidth="1.2" strokeDasharray="2 3" />
          <circle cx="0" cy="18" r="2.6" fill="#fff6e6" stroke="#C9A24A" strokeWidth=".8" />
          <circle cx="44" cy="18" r="2.6" fill="#fff6e6" stroke="#C9A24A" strokeWidth=".8" />
        </pattern>
      </defs>
      <rect width="100%" height="34" fill={`url(#p${id})`} />
    </svg>
  )
}
export const Rule = ({ className = '' }) => (
  <div className={`flex items-center gap-3 text-gold ${className}`} role="separator" aria-hidden="true">
    <span className="flex-1 h-px bg-current opacity-70" /><svg viewBox="-10 -10 20 20" width="14" height="14" className="star-ic"><path d="M0 -9 L2.2 -3 L8.6 -2.8 L3.6 1.2 L5.3 7.4 L0 3.8 L-5.3 7.4 L-3.6 1.2 L-8.6 -2.8 L-2.2 -3Z" fill="currentColor" /></svg><span className="flex-1 h-px bg-current opacity-70" />
  </div>
)

/* Казкова зірка-бал для оцінки. fill — від 0 до 1 (половинки й чверті) */
const STAR = 'M12 1.8 C 12.6 1.8, 13 2.3, 13.3 3 L 15.2 7.6 L 20.1 8.1 C 21.6 8.3, 22.1 9.9, 21 10.9 L 17.3 14.2 L 18.4 19.1 C 18.7 20.6, 17.2 21.6, 15.9 20.8 L 12 18.3 L 8.1 20.8 C 6.8 21.6, 5.3 20.6, 5.6 19.1 L 6.7 14.2 L 3 10.9 C 1.9 9.9, 2.4 8.3, 3.9 8.1 L 8.8 7.6 L 10.7 3 C 11 2.3, 11.4 1.8, 12 1.8 Z'
export function Star({ size = 18, fill = 1, glow = false }) {
  const id = React.useId().replace(/:/g, '')
  const f = Math.max(0, Math.min(1, fill))
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" className={`star-ic ${glow && f ? 'star-glow' : ''}`}>
      <defs>
        <linearGradient id={`g${id}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff3c4" /><stop offset=".45" stopColor="#f2c94c" /><stop offset="1" stopColor="#c98a1e" /></linearGradient>
        <clipPath id={`c${id}`}><rect width={24 * f} height="24" /></clipPath>
      </defs>
      <path d={STAR} fill="rgba(201,138,30,.10)" stroke="#c9a24a" strokeWidth="1.1" strokeLinejoin="round" opacity=".75" />
      {f > 0 && <g clipPath={`url(#c${id})`}>
        <path d={STAR} fill={`url(#g${id})`} stroke="#a8741a" strokeWidth=".9" strokeLinejoin="round" />
        <path d="M9.2 8.6 L 11.2 4.4" stroke="#fffbe8" strokeWidth="1.1" strokeLinecap="round" opacity=".9" />
        <circle cx="15.6" cy="11.4" r=".9" fill="#fffbe8" opacity=".85" />
      </g>}
    </svg>
  )
}
export const fmtRating = (r) => (r == null || r === '' ? '' : (+r % 1 ? (+r).toFixed(1).replace('.', ',') : String(+r)))
/* 5 зірок: кожна — 2 бали */
export function Stars({ value = 0, size = 16 }) {
  const v = (+value || 0) / 2
  return (
    <span className="inline-flex items-center gap-[1px] align-middle" role="img" aria-label={`Оцінка ${fmtRating(value)} з 10`}>
      {[1, 2, 3, 4, 5].map((i) => <Star key={i} size={size} fill={v - (i - 1)} />)}
    </span>
  )
}
/* Вибір оцінки: 10 зірок на нитках, торкання лівої половини — пів бала. Можна провести пальцем. */
const HANG = [10, 22, 4, 16, 26, 8, 20, 2, 14, 24]
export function StarInput({ value = 0, onChange, compact = false }) {
  const ref = React.useRef(null)
  const [hover, setHover] = React.useState(null)
  const drag = React.useRef(false)
  const at = (x) => {
    const r = ref.current.getBoundingClientRect()
    return Math.min(10, Math.max(.5, Math.ceil(((x - r.left) / r.width) * 20) / 2))
  }
  const shown = hover ?? value
  const end = (e) => { if (!drag.current) return; drag.current = false; setHover(null); onChange(at(e.clientX)) }
  const key = (e) => {
    const d = { ArrowRight: .5, ArrowUp: .5, ArrowLeft: -.5, ArrowDown: -.5 }[e.key]
    if (d) { e.preventDefault(); onChange(Math.min(10, Math.max(.5, (value || 0) + d))) }
  }
  return (
    <div className={`star-input ${compact ? 'is-compact' : ''}`}>
      <div ref={ref} className="star-row" role="slider" tabIndex={0} aria-label="Оцінка від 0,5 до 10" aria-valuemin={0.5} aria-valuemax={10} aria-valuenow={value || 0} aria-valuetext={value ? `${fmtRating(value)} з 10` : 'без оцінки'}
        onKeyDown={key}
        onPointerDown={(e) => { drag.current = true; e.currentTarget.setPointerCapture?.(e.pointerId); setHover(at(e.clientX)) }}
        onPointerMove={(e) => { if (drag.current || e.pointerType === 'mouse') setHover(at(e.clientX)) }}
        onPointerUp={end} onPointerCancel={() => { drag.current = false; setHover(null) }} onPointerLeave={(e) => { if (!drag.current) setHover(null) }}>
        {HANG.map((h, i) => (
          <span key={i} className="star-cell" style={{ '--hang': `${compact ? h / 3 : h}px` }}>
            <span className="star-thread" />
            <Star size={compact ? 26 : 30} fill={shown - i} glow />
          </span>
        ))}
      </div>
      <div className="star-read" aria-hidden="true">{shown ? <><b>{fmtRating(shown)}</b><span>/10</span></> : <span className="opacity-60">торкніться зірки</span>}</div>
    </div>
  )
}

/* Сургучна печатка з монограмою */
export function WaxSeal({ text = 'К·В', size = 92, className = '' }) {
  const id = React.useId().replace(/:/g, '')
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className={className} aria-hidden="true">
      <defs><radialGradient id={id} cx="38%" cy="32%" r="72%"><stop offset="0" stopColor="#a63441" /><stop offset=".55" stopColor="#6b1c28" /><stop offset="1" stopColor="#3b0e16" /></radialGradient></defs>
      <g style={{ filter: 'drop-shadow(0 3px 3px rgba(0,0,0,.35))' }}>
        <path d="M50 5 C 62 3, 70 10, 80 13 C 92 18, 96 30, 95 42 C 99 54, 94 66, 88 75 C 82 88, 70 94, 56 95 C 44 98, 30 94, 21 86 C 10 78, 4 66, 6 54 C 2 42, 7 28, 15 20 C 24 10, 37 6, 50 5Z" fill={`url(#${id})`} />
      </g>
      <circle cx="50" cy="50" r="31" fill="none" stroke="#3a0c13" strokeWidth="1.4" opacity=".75" />
      <circle cx="50" cy="50" r="27" fill="none" stroke="#c0606a" strokeWidth=".7" strokeDasharray="1 2.4" opacity=".7" />
      <text x="50" y="59" textAnchor="middle" fontFamily="'Great Vibes', 'Marck Script', cursive" fontSize="26" fill="#2b080e" opacity=".9">{text}</text>
      <text x="49.3" y="58.2" textAnchor="middle" fontFamily="'Great Vibes', 'Marck Script', cursive" fontSize="26" fill="#d07a83" opacity=".4">{text}</text>
      <ellipse cx="35" cy="28" rx="11" ry="5" fill="#fff" opacity=".13" transform="rotate(-32 35 28)" />
    </svg>
  )
}

export function MaskStamp({ size = 30, color = '#17403D' }) {
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} aria-hidden="true">
      <circle cx="20" cy="20" r="18" fill="none" stroke={color} strokeWidth="1.5" strokeDasharray="2 1.6" />
      <circle cx="20" cy="20" r="14.5" fill={color} opacity=".88" />
      <path d="M12 15 C 12 26, 28 26, 28 15 C 24 13, 16 13, 12 15Z" fill="#FBF2E7" />
      <path d="M15 17.5 q1.6-1.6 3.2 0 M21.8 17.5 q1.6-1.6 3.2 0" stroke={color} strokeWidth="1.1" fill="none" />
      <path d="M16 21 q4 3.6 8 0" stroke={color} strokeWidth="1.2" fill="none" />
    </svg>
  )
}

export function Frame({ oval = false, children, className = '', innerClass = '', style }) {
  return <div className={`gold-frame relative ${oval ? 'gold-oval' : ''} ${className}`} style={style}><div className={`inner ${innerClass}`}>{children}</div></div>
}

/* Сцена-ілюстрація для вистави без постера (стабільна для назви) */
const SCENES = [['pierrot.jpg', '50% 45%'], ['moon.jpg', '50% 35%'], ['forest.jpg', '40% 40%'], ['satin.jpg', '30% 50%'], ['stage.jpg', '50% 20%'], ['pierrot-tall.jpg', '50% 55%']]
export function sceneFor(key = '') { let h = 7; for (const c of String(key)) h = (h * 31 + c.charCodeAt(0)) | 0; return SCENES[Math.abs(h) % SCENES.length] }

function PosterVignette({ k }) {
  const [img, pos] = sceneFor(k)
  return <div className="mt-[3cqi] w-[78%] aspect-[4/3] rounded-[50%/42%] overflow-hidden shrink-0 shadow-[0_0_0_2px_#c9a24a,0_0_0_4px_#fbf2e7,0_0_0_5px_#c9a24a]"><img src={art(img)} alt="" loading="lazy" className="w-full h-full object-cover" style={{ objectPosition: pos }} /></div>
}

/* Постер або типографська афіша в стилі старих театральних програмок */
export function Poster({ show, theatre, small = false }) {
  const [bad, setBad] = React.useState(false)
  if (show.poster_url && !bad) return <img src={show.poster_url} alt={`Постер: ${show.title}`} className="w-full h-full object-cover" onError={() => setBad(true)} loading="lazy" />
  if (small) {
    const [img, pos] = sceneFor(show.title || show.id)
    return (
      <div className="w-full h-full relative overflow-hidden bg-[#0a2526]">
        <img src={art(img)} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover" style={{ objectPosition: pos }} />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(6,20,20,.1),rgba(6,20,20,.6))]" />
        <span className="absolute inset-0 grid place-items-center font-display text-[30px] foil-title [filter:drop-shadow(0_2px_4px_rgba(0,0,0,.9))]">{(show.title || '?')[0]}</span>
      </div>
    )
  }
  return (
    <div className="w-full h-full programme flex flex-col items-center text-center px-[7cqi] py-[8cqi] text-ink overflow-hidden [container-type:inline-size]">
      <div className="w-full border-y border-ink/60 py-0.5"><div className="border-y border-ink/30 py-1 smallcaps text-[clamp(9px,7cqi,13px)] leading-tight truncate">{theatre || 'Театр'}</div></div>
      <div className="mt-[3cqi] font-old italic text-[clamp(9px,7cqi,14px)] text-ink/70 whitespace-nowrap">прем’єра сезону</div>
      <PosterVignette k={show.title || show.id} />
      <div className="flex-1 flex items-center"><span className="font-display uppercase leading-[.92] text-velvet text-[clamp(12px,13cqi,30px)] [text-wrap:balance] [overflow-wrap:anywhere] line-clamp-3">{show.title}</span></div>
      {show.playwright && <div className="font-old italic text-[clamp(9px,7cqi,14px)] leading-tight line-clamp-2">{show.playwright}</div>}
      <div className="w-full border-t border-ink/50 mt-[4cqi] pt-1 smallcaps text-[clamp(9px,7cqi,13px)] text-ink/70 truncate">{(show.genres || [])[0] || 'вистава'}</div>
    </div>
  )
}

/* Порожня сцена із завісою */
export function EmptyStage({ title = 'Завіса ще не піднялась', text, action }) {
  return (
    <div className="flex flex-col items-center text-center py-8 px-4">
      <div className="relative w-full max-w-[340px] aspect-[16/10] overflow-hidden clip rounded-[18px]">
        <FairyStage className="absolute inset-0 w-full h-full" pos="50% 62%" shade="soft" />
      </div>
      <h3 className="font-display text-velvet text-[28px] leading-tight mt-5 [text-wrap:balance]">{title}</h3>
      {text && <p className="mt-2 max-w-sm text-ink/75 italic">{text}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

/* Заголовок: рукописне слово поверх книжкового капсу */
export function Heading({ script, title, className = '', align = 'center' }) {
  return (
    <div className={`${align === 'left' ? 'text-left' : 'text-center'} ${className}`}>
      {script && <div className="font-script text-terra text-[40px] leading-[.8] relative z-10 mb-1" style={{ transform: 'rotate(-4deg)' }}>{script}</div>}
      <h2 className="font-display foil-title text-[clamp(34px,9vw,58px)] leading-[1.04] pb-1 [text-wrap:balance]">{title}</h2>
    </div>
  )
}

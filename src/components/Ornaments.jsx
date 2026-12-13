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
export function Lace({ flip = false, className = '', color = '#F3EEE0' }) {
  const id = React.useId().replace(/:/g, '')
  return (
    <svg className={`block w-full h-[46px] ${className}`} style={{ transform: flip ? 'scaleY(-1)' : undefined, filter: 'drop-shadow(0 3px 3px rgba(30,27,22,.25))' }} aria-hidden="true" preserveAspectRatio="none">
      <defs>
        <pattern id={`p${id}`} width="64" height="46" patternUnits="userSpaceOnUse">
          <mask id={`m${id}`} maskUnits="userSpaceOnUse" x="0" y="0" width="64" height="46">
            <rect width="64" height="46" fill="#fff" />
            {[8, 24, 40, 56].map((x) => <circle key={x} cx={x} cy="6" r="2.1" fill="#000" />)}
            {[0, 16, 32, 48, 64].map((x) => <path key={x} d={`M${x - 4} 13 l4 -3 l4 3 l-4 3z`} fill="#000" />)}
            {[0, 60, 120, 180, 240, 300].map((a) => <ellipse key={a} cx="32" cy="26.5" rx="1.7" ry="4.2" transform={`rotate(${a} 32 30) translate(0 -1)`} fill="#000" />)}
            <circle cx="32" cy="30" r="1.6" fill="#000" />
            <path d="M6 26 q4 -5 8 0 q-4 5 -8 0z M50 26 q4 -5 8 0 q-4 5 -8 0z" fill="#000" />
            {[0, 64].map((x) => <circle key={x} cx={x} cy="22" r="2.2" fill="#000" />)}
          </mask>
          <path mask={`url(#m${id})`} fill={color} d="M0 0 H64 V18 C 64 22, 60 24, 58 26 C 56 34, 50 40, 40 41 C 37 44, 34 45, 32 45 C 30 45, 27 44, 24 41 C 14 40, 8 34, 6 26 C 4 24, 0 22, 0 18 Z" />
          <path d="M0 3 H64" stroke={color} strokeWidth="1" />
          {[4, 12, 20, 28, 36, 44, 52, 60].map((x, i) => <circle key={x} cx={x} cy={i < 2 || i > 5 ? 22 + (i < 2 ? i : 7 - i) * 6 : 38 + (i === 3 || i === 4 ? 4 : 0)} r=".9" fill={color} opacity=".0" />)}
        </pattern>
      </defs>
      <rect width="100%" height="46" fill={`url(#p${id})`} />
    </svg>
  )
}

/* Тонкий розділювач у дусі друкарських лінійок */
export const Rule = ({ className = '' }) => (
  <div className={`flex items-center gap-3 text-gold ${className}`} role="separator" aria-hidden="true">
    <span className="flex-1 h-px bg-current opacity-70" /><span className="font-old text-[13px]">❦</span><span className="flex-1 h-px bg-current opacity-70" />
  </div>
)

/* Троянда-бал для оцінки */
export function Rose({ size = 18, filled = true, half = false }) {
  const id = React.useId().replace(/:/g, '')
  const bloom = 'M12 2.6 C 16.4 2.6, 18.8 5.6, 18.3 9 C 17.8 12, 15 13.9, 12 13.9 C 9 13.9, 6.2 12, 5.7 9 C 5.2 5.6, 7.6 2.6, 12 2.6Z'
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
      <defs><clipPath id={id}><rect width="12" height="24" /></clipPath></defs>
      <path d="M12 21 V13.5" stroke="#5E6B45" strokeWidth="1.4" opacity={filled || half ? 1 : .55} />
      <path d="M12 17.4 C 8.6 15.4, 6.4 17, 5.4 19 C 8.4 19.4, 10.2 18.6, 12 17.4Z" fill="#8A9A6B" opacity={filled || half ? 1 : .55} />
      <path d={bloom} fill={filled ? '#C4553F' : 'none'} stroke="#5C1A24" strokeWidth=".9" opacity={filled ? 1 : .7} />
      {filled && <path d="M9.4 8.4 C 9 6.4, 11 5, 12.6 5.6 C 14.6 6.2, 15 8.4, 13.6 9.4 M10.6 7.6 C 11.4 6.8, 12.8 7, 13 8" fill="none" stroke="#5C1A24" strokeWidth=".8" />}
      {half && <g clipPath={`url(#${id})`}><path d={bloom} fill="#C4553F" stroke="#5C1A24" strokeWidth=".9" /></g>}
    </svg>
  )
}
export function Roses({ value = 0, size = 16 }) {
  const v = Math.round(value) / 2
  return (
    <span className="inline-flex items-center align-middle" role="img" aria-label={`Оцінка ${Math.round(value)} з 10`}>
      {[1, 2, 3, 4, 5].map((i) => <Rose key={i} size={size} filled={v >= i} half={v > i - 1 && v < i} />)}
    </span>
  )
}
export function RoseInput({ value, onChange }) {
  return (
    <div className="flex flex-wrap items-center gap-1" role="radiogroup" aria-label="Оцінка від 1 до 10">
      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
        <button key={n} type="button" role="radio" aria-checked={value === n} onClick={() => onChange(value === n ? 0 : n)}
          className={`w-10 h-12 rounded-xl flex flex-col items-center justify-center transition ${value >= n ? 'bg-[#f1ddd3]' : 'hover:bg-paper-dark'}`}>
          <Rose size={20} filled={value >= n} /><span className="text-[12px] leading-none text-velvet">{n}</span>
        </button>
      ))}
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

export function MaskStamp({ size = 30, color = '#5C1A24' }) {
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} aria-hidden="true">
      <circle cx="20" cy="20" r="18" fill="none" stroke={color} strokeWidth="1.5" strokeDasharray="2 1.6" />
      <circle cx="20" cy="20" r="14.5" fill={color} opacity=".88" />
      <path d="M12 15 C 12 26, 28 26, 28 15 C 24 13, 16 13, 12 15Z" fill="#EFEBDD" />
      <path d="M15 17.5 q1.6-1.6 3.2 0 M21.8 17.5 q1.6-1.6 3.2 0" stroke={color} strokeWidth="1.1" fill="none" />
      <path d="M16 21 q4 3.6 8 0" stroke={color} strokeWidth="1.2" fill="none" />
    </svg>
  )
}

export function Frame({ oval = false, children, className = '', innerClass = '', style }) {
  return <div className={`gold-frame relative ${oval ? 'gold-oval' : ''} ${className}`} style={style}><div className={`inner ${innerClass}`}>{children}</div></div>
}

/* Постер або типографська афіша в стилі старих театральних програмок */
export function Poster({ show, theatre, small = false }) {
  const [bad, setBad] = React.useState(false)
  if (show.poster_url && !bad) return <img src={show.poster_url} alt={`Постер: ${show.title}`} className="w-full h-full object-cover" onError={() => setBad(true)} loading="lazy" />
  if (small) return <div className="w-full h-full paper grid place-items-center font-display text-[28px] text-velvet border border-velvet/30">{(show.title || '?')[0]}</div>
  return (
    <div className="w-full h-full paper flex flex-col items-center text-center px-[7cqi] py-[8cqi] text-ink overflow-hidden [container-type:inline-size]">
      <div className="w-full border-y border-ink/60 py-0.5"><div className="border-y border-ink/30 py-1 smallcaps text-[clamp(9px,7cqi,13px)] leading-tight truncate">{theatre || 'Театр'}</div></div>
      <div className="mt-[4cqi] font-old italic text-[clamp(9px,7cqi,14px)] text-ink/70 whitespace-nowrap">прем’єра сезону</div>
      <div className="flex-1 flex items-center"><span className="font-display uppercase leading-[.92] text-velvet text-[clamp(12px,14cqi,32px)] [text-wrap:balance] [overflow-wrap:anywhere]">{show.title}</span></div>
      {show.playwright && <div className="font-old italic text-[clamp(9px,7cqi,14px)] leading-tight line-clamp-2">{show.playwright}</div>}
      <div className="w-full border-t border-ink/50 mt-[4cqi] pt-1 smallcaps text-[clamp(9px,7cqi,13px)] text-ink/70 truncate">{(show.genres || [])[0] || 'вистава'}</div>
    </div>
  )
}

/* Порожня сцена із завісою */
export function EmptyStage({ title = 'Завіса ще не піднялась', text, action }) {
  return (
    <div className="flex flex-col items-center text-center py-8 px-4">
      <div className="relative w-full max-w-[340px] aspect-[16/10] overflow-hidden clip">
        <img src={art('hero.jpg')} alt="" className="absolute inset-0 w-full h-full object-cover" style={{ filter: 'sepia(.25) brightness(.9)' }} />
        <div className="velvet absolute inset-y-0 left-0 w-[46%]" style={{ borderRadius: '0 0 60% 0 / 0 0 22% 0' }} />
        <div className="velvet absolute inset-y-0 right-0 w-[46%]" style={{ borderRadius: '0 0 0 60% / 0 0 0 22%' }} />
        <div className="velvet absolute inset-x-0 top-0 h-[18%]" /><div className="fringe absolute inset-x-0 top-[17%]" style={{ height: 14 }} />
        <div className="absolute inset-x-0 bottom-0 h-[10%]" style={{ background: 'linear-gradient(#6b4a2f,#3e2a18)' }} />
      </div>
      <h3 className="font-old uppercase text-velvet text-[26px] leading-tight mt-5 [text-wrap:balance]">{title}</h3>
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
      <h2 className="font-old uppercase text-ink text-[clamp(30px,8.4vw,52px)] leading-[.98] tracking-[-.01em] [text-wrap:balance]">{title}</h2>
    </div>
  )
}

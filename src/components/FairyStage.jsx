import React, { useMemo } from 'react'
import { art } from '../lib/util.js'

/*
  Казкова сцена: смарагдовий оксамит, рожеві атласні завіси з золотими підхватами,
  зірки й місяці на нитках, гірлянда-вогники і блискітки на підлозі.
  Малюється SVG, тож ніяких чужих картинок і чітко на будь-якому екрані.
*/
const rng = (seed) => { let s = seed; return () => ((s = (s * 9301 + 49297) % 233280) / 233280) }
const starD = (r) => { let d = ''; for (let k = 0; k < 10; k++) { const rr = k % 2 ? r * .46 : r; const a = -Math.PI / 2 + k * Math.PI / 5; d += `${k ? 'L' : 'M'}${(Math.cos(a) * rr).toFixed(2)} ${(Math.sin(a) * rr).toFixed(2)} ` } return d + 'Z' }

export function DrawnStage({ className = '', density = 1, curtains = true, floor = true, valance = true, seed = 11 }) {
  const id = React.useId().replace(/:/g, '')
  const { hangs, lights, glitter } = useMemo(() => {
    const r = rng(seed)
    const n = Math.round(16 * density)
    const hangs = Array.from({ length: n }, (_, i) => {
      const x = 170 + (i + r() * .7) * (860 / n)
      return { x, len: 70 + r() * 300, kind: r() < .2 ? 'moon' : 'star', size: 9 + r() * 11, delay: -r() * 6, dur: 5 + r() * 4, extra: r() < .45 ? 30 + r() * 50 : 0 }
    })
    const lights = Array.from({ length: Math.round(40 * density) }, () => ({ x: r() * 1200, y: 40 + r() * 420, r: .8 + r() * 1.8, delay: -r() * 4, dur: 2 + r() * 3 }))
    const glitter = Array.from({ length: 140 }, () => { const a = r() * Math.PI * 2, d = Math.sqrt(r()); return { x: 600 + Math.cos(a) * d * 560, y: 640 + Math.sin(a) * d * 56, r: .6 + r() * 1.6, c: r() < .3 ? '#f6b8c4' : '#f2d27a', o: .35 + r() * .6 } })
    return { hangs, lights, glitter }
  }, [density, seed])

  return (
    <div className={`fairy-stage overflow-hidden ${className}`} aria-hidden="true">
    <svg viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 w-full h-full">
      <defs>
        <linearGradient id={`bg${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0b2b2c" /><stop offset=".55" stopColor="#134240" /><stop offset="1" stopColor="#0a2526" /></linearGradient>
        <pattern id={`fold${id}`} width="46" height="700" patternUnits="userSpaceOnUse">
          <rect width="46" height="700" fill="url(#fg${id})" />
        </pattern>
        <linearGradient id={`fg${id}`} x1="0" x2="1"><stop offset="0" stopColor="#000" stopOpacity=".32" /><stop offset=".45" stopColor="#5fb3a6" stopOpacity=".14" /><stop offset=".6" stopColor="#9fe0d2" stopOpacity=".10" /><stop offset="1" stopColor="#000" stopOpacity=".32" /></linearGradient>
        <radialGradient id={`spot${id}`} cx=".5" cy=".42" r=".55"><stop offset="0" stopColor="#ffe6b0" stopOpacity=".38" /><stop offset=".5" stopColor="#ffd28a" stopOpacity=".1" /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient>
        <linearGradient id={`gold${id}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff3c4" /><stop offset=".45" stopColor="#f2c94c" /><stop offset="1" stopColor="#b5781a" /></linearGradient>
        <linearGradient id={`satL${id}`} x1="0" x2="1"><stop offset="0" stopColor="#b9606f" /><stop offset=".18" stopColor="#f6c4c9" /><stop offset=".32" stopColor="#d98995" /><stop offset=".5" stopColor="#fbd9da" /><stop offset=".68" stopColor="#cf7a88" /><stop offset=".85" stopColor="#f3bcc2" /><stop offset="1" stopColor="#a8505f" /></linearGradient>
        <linearGradient id={`satV${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c46f7d" /><stop offset=".5" stopColor="#f7cfd2" /><stop offset="1" stopColor="#c8707e" /></linearGradient>
        <radialGradient id={`floor${id}`} cx=".5" cy=".3" r=".7"><stop offset="0" stopColor="#1f5652" /><stop offset="1" stopColor="#081d1e" /></radialGradient>
        <filter id={`glow${id}`} x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation="3" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
      </defs>

      <rect width="1200" height="700" fill={`url(#bg${id})`} />
      <rect width="1200" height="700" fill={`url(#fold${id})`} />
      <rect width="1200" height="700" fill={`url(#spot${id})`} />

      {/* підлога з блискітками */}
      {floor && <g>
        <ellipse cx="600" cy="660" rx="640" ry="92" fill={`url(#floor${id})`} />
        <path d="M-40 640 Q600 560 1240 640" fill="none" stroke="#c9a24a" strokeOpacity=".35" strokeWidth="2" />
        {glitter.map((g, i) => <circle key={i} cx={g.x} cy={g.y} r={g.r} fill={g.c} opacity={g.o} className="fs-twinkle" style={{ animationDelay: `${(i % 9) * -.4}s` }} />)}
      </g>}

      {/* вогники */}
      <g filter={`url(#glow${id})`}>
        {lights.map((l, i) => <circle key={i} cx={l.x} cy={l.y} r={l.r} fill="#fff1c9" className="fs-twinkle" style={{ animationDelay: `${l.delay}s`, animationDuration: `${l.dur}s` }} />)}
      </g>

      {/* зірки й місяці на нитках */}
      {hangs.map((h, i) => (
        <g key={i} className="fs-hang" style={{ transformOrigin: `${h.x}px 0px`, animationDelay: `${h.delay}s`, animationDuration: `${h.dur}s` }}>
          <line x1={h.x} y1="0" x2={h.x} y2={h.len + (h.extra || 0)} stroke="#e9cf8e" strokeOpacity=".55" strokeWidth="1" />
          {h.extra > 0 && <path d={starD(h.size * .55)} transform={`translate(${h.x} ${h.len - h.extra * .2})`} fill={`url(#gold${id})`} filter={`url(#glow${id})`} />}
          <g transform={`translate(${h.x} ${h.len + (h.extra || 0)})`} filter={`url(#glow${id})`}>
            {h.kind === 'star'
              ? <path d={starD(h.size)} fill={`url(#gold${id})`} />
              : <path d={`M${h.size * .3} ${-h.size * 1.2} A ${h.size * 1.2} ${h.size * 1.2} 0 1 0 ${h.size * .3} ${h.size * 1.2} A ${h.size * 1.6} ${h.size * 1.6} 0 0 1 ${h.size * .3} ${-h.size * 1.2} Z`} fill={`url(#gold${id})`} />}
          </g>
        </g>
      ))}

    </svg>
      {curtains && <>
        <Drape className="fs-drape fs-drape-l" />
        <Drape className="fs-drape fs-drape-r" />
      </>}
      {valance && <Valance />}
    </div>
  )
}

/* Гірлянда зірок і місяців на нитках під шапкою кожної сторінки */
export function DrawnGarland({ seed = 3 }) {
  const id = React.useId().replace(/:/g, '')
  const hangs = useMemo(() => {
    const r = rng(seed)
    return Array.from({ length: 22 }, (_, i) => ({ x: 20 + i * 55 + r() * 25, len: 14 + r() * 90, size: 5 + r() * 6, moon: r() < .18, delay: -r() * 6, dur: 5 + r() * 4 }))
  }, [seed])
  return (
    <div className="garland" aria-hidden="true">
      <svg viewBox="0 0 1240 150" preserveAspectRatio="xMidYMin slice">
        <defs><linearGradient id={`g${id}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff3c4" /><stop offset=".45" stopColor="#f2c94c" /><stop offset="1" stopColor="#b5781a" /></linearGradient>
          <filter id={`f${id}`} x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation="2.4" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter></defs>
        {hangs.map((h, i) => (
          <g key={i} className="fs-hang" style={{ transformOrigin: `${h.x}px 0px`, animationDelay: `${h.delay}s`, animationDuration: `${h.dur}s` }}>
            <line x1={h.x} y1="0" x2={h.x} y2={h.len} stroke="#e9cf8e" strokeOpacity=".45" />
            <g transform={`translate(${h.x} ${h.len + h.size})`} filter={`url(#f${id})`}>
              {h.moon ? <path d={`M${h.size * .3} ${-h.size * 1.2} A ${h.size * 1.2} ${h.size * 1.2} 0 1 0 ${h.size * .3} ${h.size * 1.2} A ${h.size * 1.6} ${h.size * 1.6} 0 0 1 ${h.size * .3} ${-h.size * 1.2} Z`} fill={`url(#g${id})`} /> : <path d={starD(h.size)} fill={`url(#g${id})`} />}
            </g>
          </g>
        ))}
      </svg>
    </div>
  )
}

/* Атласна завіса з золотим підхватом: окремий шар, щоб на вузькому екрані не обрізалася */
function Drape({ className }) {
  const id = React.useId().replace(/:/g, '')
  return (
    <svg viewBox="0 0 300 700" preserveAspectRatio="none" className={className}>
      <defs>
        <linearGradient id={`s${id}`} x1="0" x2="1"><stop offset="0" stopColor="#a94f61" /><stop offset=".18" stopColor="#f6c4c9" /><stop offset=".32" stopColor="#d98995" /><stop offset=".5" stopColor="#fbd9da" /><stop offset=".68" stopColor="#cf7a88" /><stop offset=".85" stopColor="#f3bcc2" /><stop offset="1" stopColor="#b75d6e" /></linearGradient>
        <linearGradient id={`g${id}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff3c4" /><stop offset=".45" stopColor="#f2c94c" /><stop offset="1" stopColor="#b5781a" /></linearGradient>
      </defs>
      <path d="M0 0 H300 C 260 150, 200 300, 150 395 C 135 430, 150 470, 175 520 C 205 590, 230 650, 250 700 H0 Z" fill={`url(#s${id})`} />
      {[40, 90, 140, 190, 240].map((x, k) => <path key={x} d={`M${x} 0 C ${x - k * 18} 180, ${120 + k * 6} 330, 150 400 C ${150 + k * 10} 520, ${150 + k * 22} 620, ${170 + k * 18} 700`} fill="none" stroke="#8f3d50" strokeOpacity=".16" strokeWidth="6" />)}
      <path d="M150 380 C 104 392, 104 422, 150 427 C 196 422, 196 392, 150 380 Z" fill={`url(#g${id})`} />
      <path d="M150 427 L 138 480 M150 427 L 162 480 M150 427 L 150 488" stroke="#d8b25a" strokeWidth="4" strokeLinecap="round" />
      <circle cx="150" cy="404" r="6" fill="#fff6dc" opacity=".7" />
    </svg>
  )
}

/* Ламбрекен-фестони з золотою облямівкою: повторюється, а не розтягується */
function Valance() {
  const id = React.useId().replace(/:/g, '')
  return (
    <svg className="fs-valance" aria-hidden="true">
      <defs>
        <linearGradient id={`v${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c46f7d" /><stop offset=".55" stopColor="#f7cfd2" /><stop offset="1" stopColor="#d47f8d" /></linearGradient>
        <linearGradient id={`g${id}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff3c4" /><stop offset=".45" stopColor="#f2c94c" /><stop offset="1" stopColor="#b5781a" /></linearGradient>
        <pattern id={`p${id}`} width="120" height="70" patternUnits="userSpaceOnUse">
          <path d="M-2 0 H122 V14 Q60 74 -2 14 Z" fill={`url(#v${id})`} />
          <path d="M-2 14 Q60 74 122 14" fill="none" stroke={`url(#g${id})`} strokeWidth="3" />
          <path d="M18 20 Q60 54 102 20" fill="none" stroke="#a9566a" strokeOpacity=".22" strokeWidth="3" />
          <path d="M60 46 l2.2 5 5.4.4 -4.1 3.5 1.3 5.3 -4.8 -2.9 -4.8 2.9 1.3 -5.3 -4.1 -3.5 5.4 -.4z" fill={`url(#g${id})`} />
        </pattern>
      </defs>
      <rect width="100%" height="70" fill={`url(#p${id})`} />
      <rect width="100%" height="6" fill={`url(#g${id})`} />
    </svg>
  )
}

/* ФОТОСЦЕНИ: власні згенеровані зображення (оксамит, атлас, зірки, вінтажний колаж).
   FairyStage тепер — фото з м'яким затемненням, щоб текст поверх читався. */
export default function FairyStage({ className = '', img = 'stage.jpg', pos = '50% 30%', shade = 'hero', sky = false, children }) {
  return (
    <div className={`fairy-stage photo-stage overflow-hidden ${className}`} aria-hidden={children ? undefined : 'true'}>
      <img src={art(img)} alt="" className="absolute inset-0 w-full h-full object-cover ken" style={{ objectPosition: pos }} />
      <div className={`absolute inset-0 shade-${shade}`} />
      {sky && <StarSky className="absolute inset-0" seed={11} />}
      {children}
    </div>
  )
}

/* Під шапкою внутрішніх сторінок: справжня стрічка зірок і місяців зі сцени, що тане в оксамиті */
export function StarGarland({ seed = 3 }) {
  return <StarSky className="sky-garland" seed={seed} count={22} maxLen={60} beam={false} dust={0} />
}

/* ЗОРЯНЕ НЕБО: чіткий векторний шар поверх фото — зірки й місяці на нитках гойдаються,
   вогники мерехтять, пилинки підіймаються в промені прожектора. Різке на будь-якому екрані. */
export function StarSky({ seed = 7, count = 18, maxLen = 340, beam = true, dust = 26, className = '' }) {
  const id = React.useId().replace(/:/g, '')
  const { hangs, lights, motes } = useMemo(() => {
    const r = rng(seed)
    const hangs = Array.from({ length: count }, (_, i) => {
      const x = 30 + (i + .15 + r() * .7) * (1140 / count)
      const big = r() < .35
      return { x, len: 30 + Math.pow(r(), 1.3) * maxLen, size: big ? 15 + r() * 9 : 7 + r() * 6, moon: r() < .16, twin: r() < .4, delay: -r() * 7, dur: 5 + r() * 4, tw: -r() * 3 }
    })
    const lights = Array.from({ length: 46 }, () => ({ x: r() * 1200, y: r() * 560, r: .6 + r() * 1.6, delay: -r() * 4, dur: 1.8 + r() * 3 }))
    const motes = Array.from({ length: dust }, () => ({ left: 30 + r() * 40, top: 40 + r() * 55, s: 1 + r() * 2.5, delay: -r() * 9, dur: 7 + r() * 7, dx: (r() - .5) * 80 }))
    return { hangs, lights, motes }
  }, [seed, count, maxLen, dust])
  const moon = (s) => `M${s * .3} ${-s * 1.2} A ${s * 1.2} ${s * 1.2} 0 1 0 ${s * .3} ${s * 1.2} A ${s * 1.6} ${s * 1.6} 0 0 1 ${s * .3} ${-s * 1.2} Z`
  return (
    <div className={`star-sky pointer-events-none ${className}`} aria-hidden="true">
      {beam && <div className="sky-beam" />}
      <svg viewBox="0 0 1200 700" preserveAspectRatio="xMidYMin slice" className="absolute inset-0 w-full h-full">
        <defs>
          <linearGradient id={`g${id}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff6d2" /><stop offset=".4" stopColor="#f4cf5e" /><stop offset=".75" stopColor="#d49a2a" /><stop offset="1" stopColor="#9c6512" /></linearGradient>
          <filter id={`f${id}`} x="-1.5" y="-1.5" width="4" height="4"><feGaussianBlur stdDeviation="4" result="b" /><feColorMatrix in="b" type="matrix" values="1 0 0 0 .2  0 1 0 0 .12  0 0 1 0 0  0 0 0 .9 0" result="c" /><feMerge><feMergeNode in="c" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
          <filter id={`l${id}`} x="-3" y="-3" width="7" height="7"><feGaussianBlur stdDeviation="2.2" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
        </defs>
        <g filter={`url(#l${id})`}>
          {lights.map((l, i) => <circle key={i} cx={l.x} cy={l.y} r={l.r} fill="#fff1c9" className="fs-twinkle" style={{ animationDelay: `${l.delay}s`, animationDuration: `${l.dur}s` }} />)}
        </g>
        {hangs.map((h, i) => (
          <g key={i} className="fs-hang" style={{ transformOrigin: `${h.x}px 0px`, animationDelay: `${h.delay}s`, animationDuration: `${h.dur}s` }}>
            <line x1={h.x} y1="0" x2={h.x} y2={h.len} stroke="#f1dc9f" strokeOpacity=".5" strokeWidth=".8" />
            {h.twin && <path d={starD(h.size * .45)} transform={`translate(${h.x} ${h.len * .55})`} fill={`url(#g${id})`} filter={`url(#f${id})`} />}
            <g transform={`translate(${h.x} ${h.len + h.size})`}>
              <g className="sky-glint" style={{ animationDelay: `${h.tw}s` }} filter={`url(#f${id})`}>
                {h.moon ? <path d={moon(h.size * .9)} fill={`url(#g${id})`} /> : <path d={starD(h.size)} fill={`url(#g${id})`} stroke="#fff3c8" strokeOpacity=".6" strokeWidth=".6" />}
              </g>
            </g>
          </g>
        ))}
      </svg>
      {motes.map((m, i) => <i key={i} className="sky-mote" style={{ left: `${m.left}%`, top: `${m.top}%`, width: m.s, height: m.s, animationDelay: `${m.delay}s`, animationDuration: `${m.dur}s`, '--dx': `${m.dx}px` }} />)}
    </div>
  )
}

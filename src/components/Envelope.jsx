import React from 'react'
import { WaxSeal } from './Ornaments.jsx'

/*
  Розкішний конверт: кремовий папір із золотим обрізом, оксамитова підкладка
  з золотою ґраткою, клапан, що відкидається в 3D, і сургучна печатка, яка
  розламується навпіл. Вміст (лист чи квиток) передається як children.
  state: 'closed' | 'open' | 'out' | 'back'
  ('out' — вміст лежить поверх конверта; 'back' — повертається вгору перед тим, як сховатися)
*/
export default function Envelope({ state = 'closed', seal = 'T', children, face, className = '', style }) {
  const uid = React.useId().replace(/:/g, '')
  return (
    <div className={`lux-env ${state !== 'closed' ? 'is-open' : ''} ${state === 'out' ? 'is-out' : ''} ${state === 'back' ? 'is-back' : ''} ${className}`} style={style}>
      {/* задня стінка з підкладкою */}
      <div className="lux-back"><div className="lux-liner" /></div>

      {/* вміст */}
      <div className="lux-letter">{children}</div>

      {/* передня кишеня */}
      <svg viewBox="0 0 140 100" preserveAspectRatio="none" className="lux-pocket" aria-hidden="true">
        <defs>
          <linearGradient id={`s${uid}`} x1="0" x2="1"><stop offset="0" style={{ stopColor: 'var(--env-1, #eadfc6)' }} /><stop offset="1" style={{ stopColor: 'var(--env-2, #f4ecda)' }} /></linearGradient>
          <linearGradient id={`r${uid}`} x1="1" x2="0"><stop offset="0" style={{ stopColor: 'var(--env-3, #e6dabf)' }} /><stop offset="1" style={{ stopColor: 'var(--env-4, #f2e9d5)' }} /></linearGradient>
          <linearGradient id={`b${uid}`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" style={{ stopColor: 'var(--env-5, #f8f1e1)' }} /><stop offset="1" style={{ stopColor: 'var(--env-6, #ece2cb)' }} /></linearGradient>
          <filter id={`f${uid}`} x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="-.6" stdDeviation=".9" floodColor="#4a3a1c" floodOpacity=".28" /></filter>
        </defs>
        <path d="M0 0 L66 52 Q70 55 74 52 L140 0 V100 H0Z" fill={`url(#s${uid})`} />
        <path d="M140 0 L74 52 Q70 55 66 52 L140 100Z" fill={`url(#r${uid})`} />
        <path d="M0 100 L64 49 Q70 45 76 49 L140 100Z" fill={`url(#b${uid})`} filter={`url(#f${uid})`} />
        <path d="M2.5 97.5 L64.6 50.6 Q70 46.8 75.4 50.6 L137.5 97.5" fill="none" style={{ stroke: 'var(--env-line, #C9A24A)' }} strokeWidth=".45" opacity=".85" />
        <rect x="1.6" y="1.6" width="136.8" height="96.8" fill="none" style={{ stroke: 'var(--env-line, #C9A24A)' }} strokeWidth=".5" opacity=".75" />
        <rect x="3" y="3" width="134" height="94" fill="none" style={{ stroke: 'var(--env-line, #C9A24A)' }} strokeWidth=".25" opacity=".55" />
      </svg>

      {/* напис на кишені (адресат, марка) */}
      {face && <div className="lux-face">{face}</div>}

      {/* клапан: лицьовий бік — папір, зворотний — підкладка */}
      <div className="lux-flap">
        <svg viewBox="0 0 140 62" preserveAspectRatio="none" className="lux-flap-front" aria-hidden="true">
          <defs>
            <linearGradient id={`fl${uid}`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" style={{ stopColor: 'var(--env-7, #efe5cf)' }} /><stop offset="1" style={{ stopColor: 'var(--env-8, #f9f3e5)' }} /></linearGradient>
            <filter id={`ff${uid}`} x="-10%" y="-10%" width="120%" height="140%"><feDropShadow dx="0" dy="1.1" stdDeviation="1.1" floodColor="#3a2a10" floodOpacity=".33" /></filter>
          </defs>
          <path d="M0 0 H140 L76 55 Q70 60 64 55Z" fill={`url(#fl${uid})`} filter={`url(#ff${uid})`} />
          <path d="M3.5 1.8 H136.5 L75 54 Q70 57.6 65 54Z" fill="none" style={{ stroke: 'var(--env-line, #C9A24A)' }} strokeWidth=".5" opacity=".8" />
        </svg>
        <div className="lux-flap-back"><div className="lux-liner" /></div>
      </div>

      {/* печатка, що ламається */}
      <div className="lux-seal" aria-hidden="true">
        <span className="half l"><WaxSeal text={seal} size={64} /></span>
        <span className="half r"><WaxSeal text={seal} size={64} /></span>
      </div>
    </div>
  )
}

/* Поштова марка з перфорацією і штемпелем */
export function Stamp({ src, label = 'ТЕАТР', date = '', style }) {
  return (
    <div className="lux-stamp" style={style}>
      <div className="lux-stamp-in"><img src={src} alt="" /><span>{label}</span></div>
      <svg viewBox="0 0 80 80" className="lux-postmark" aria-hidden="true">
        <defs><path id="pmc" d="M40 40 m-27 0 a27 27 0 1 1 54 0 a27 27 0 1 1 -54 0" /></defs>
        <circle cx="40" cy="40" r="33" fill="none" stroke="#17403D" strokeWidth="1.3" />
        <circle cx="40" cy="40" r="21" fill="none" stroke="#17403D" strokeWidth=".9" />
        <text fontSize="8.4" fill="#17403D" letterSpacing="1.6" fontFamily="'Cormorant SC', serif"><textPath href="#pmc">ТЕАТРАЛЬНИЙ · ЩОДЕННИК ·</textPath></text>
        <text x="40" y="43.5" textAnchor="middle" fontSize="9.5" fill="#17403D" fontFamily="'Old Standard TT', serif">{date}</text>
        {[0, 1, 2, 3].map((i) => <path key={i} d={`M74 ${30 + i * 6.5} q 8 -3 16 0 t 16 0 t 16 0`} fill="none" stroke="#17403D" strokeWidth="1" />)}
      </svg>
    </div>
  )
}

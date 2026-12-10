import React from 'react'
import { fmtTime, MONTHS, WEEKDAYS, ROMAN } from '../lib/util.js'

const hash = (s) => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) } return h >>> 0 }

/* Гільйош — тонкий «грошовий» візерунок, як на справжніх бланках квитків */
function Guilloche({ className = '' }) {
  const loops = Array.from({ length: 36 }, (_, i) => i * 5)
  return (
    <svg viewBox="-100 -100 200 200" className={className} aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth=".45">
        {loops.map((a) => <ellipse key={a} rx="92" ry="34" transform={`rotate(${a})`} />)}
        {loops.filter((_, i) => i % 2).map((a) => <ellipse key={'b' + a} rx="52" ry="20" transform={`rotate(${a})`} />)}
        <circle r="96" /><circle r="99" strokeDasharray="1.5 2" />
      </g>
    </svg>
  )
}

function Barcode({ seed, className = '' }) {
  let s = seed || 1
  const rnd = () => ((s = (Math.imul(s, 1103515245) + 12345) >>> 0) / 4294967296)
  const bars = []; let x = 0
  while (x < 96) { const w = rnd() < 0.55 ? 1 : rnd() < 0.7 ? 2 : 3; bars.push([x, w]); x += w + (rnd() < 0.6 ? 1 : 2) }
  return (
    <svg viewBox="0 0 98 22" preserveAspectRatio="none" className={className} aria-hidden="true">
      {bars.map(([bx, w]) => <rect key={bx} x={bx} y="0" width={w} height="22" fill="currentColor" />)}
    </svg>
  )
}

/* Справжній театральний квиток: основна частина + контроль, що відривається */
export default function Ticket({ show, theatre }) {
  const dt = show.starts_at ? new Date(show.starts_at) : null
  const h = hash(show.id)
  const serial = String(h % 1000000).padStart(6, '0')
  const series = 'ТЩ'
  const row = show.entry?.seat_row || '—'
  const seat = show.entry?.seat_number || '—'
  const price = show.entry?.price
  const hall = show.stage || 'Глядацька зала'
  return (
    <div className="rt-wrap">
      <div className="rt">
        {/* основна частина */}
        <div className="rt-main">
          <Guilloche className="rt-guilloche" />
          <div className="rt-frame" />
          <div className="rt-top">
            <span className="truncate">{theatre || 'Театр'}</span>
          </div>
          <div className="rt-kind">Вхідний квиток</div>
          <div className="rt-title">{show.title}</div>
          {show.playwright && <div className="rt-author">{show.playwright}</div>}
          <div className="rt-grid">
            <div><b>Дата</b><span>{dt ? `${dt.getDate()} ${MONTHS[dt.getMonth()]}` : '—'}</span></div>
            <div><b>Початок</b><span>{dt ? fmtTime(show.starts_at) : '—'}</span></div>
            <div><b>Ряд</b><span>{row}</span></div>
            <div><b>Місце</b><span>{seat}</span></div>
          </div>
          <div className="rt-foot">
            <span className="truncate">{hall}{dt ? ` · ${WEEKDAYS[dt.getDay()]} · ${dt.getFullYear()}` : ''}</span>
            {price ? <span className="rt-price">{price} ₴</span> : <span className="rt-price">запрошення</span>}
          </div>
          <div className="rt-serial">{series} № {serial}</div>
        </div>

        {/* контроль */}
        <div className="rt-stub">
          <div className="rt-stub-in">
            <div className="rt-stub-label">контроль</div>
            <div className="rt-stub-month">{dt ? ROMAN[dt.getMonth()] : '—'}</div>
            <div className="rt-stub-day">{dt ? dt.getDate() : ''}</div>
            <div className="rt-stub-seat"><span>ряд {row}</span><span>місце {seat}</span></div>
            <Barcode seed={h} className="rt-barcode" />
            <div className="rt-stub-serial">{serial}</div>
          </div>
        </div>
      </div>
    </div>
  )
}

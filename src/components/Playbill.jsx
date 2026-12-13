import React from 'react'
import { fmtTime, showEnd, WEEKDAYS, fmtDate } from '../lib/util.js'

const sameDay = (a, b) => a.toDateString() === b.toDateString()
// програмка показується в день вистави (і за 3 години до опівночі напередодні — вже ні)
export const isShowDay = (s, now = new Date()) => !!s?.starts_at && sameDay(new Date(s.starts_at), now) && showEnd(s) > now

const mapsUrl = (q) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`

/* Програмка вечора: усе, що треба саме сьогодні — коли, де, хто грає, про що, і кава поруч */
export default function Playbill({ show: s, theatre: th, compact = false }) {
  const start = new Date(s.starts_at), end = showEnd(s)
  const place = [th?.name, th?.address, th?.city || s.city].filter(Boolean).join(', ')
  const near = th?.lat != null ? `кав'ярня поблизу ${th.lat},${th.lng}` : `кав'ярня біля ${place}`
  const doors = new Date(start.getTime() - 30 * 60000)
  return (
    <section className="playbill" aria-label="Програмка вечора">
      <div className="playbill-head">
        <div className="eyebrow !text-[#7a2a3c]">Програмка · сьогодні, {WEEKDAYS[start.getDay()]}</div>
        <h3 className="playbill-title">{s.title}</h3>
        {s.playwright && <div className="playbill-sub">{s.playwright}{s.director ? ` · режисер ${s.director}` : ''}</div>}
      </div>
      <ol className="playbill-time">
        <li><b>{fmtTime(doors.toISOString())}</b><span>відчиняють зал</span></li>
        <li><b>{fmtTime(s.starts_at)}</b><span>початок</span></li>
        {end && s.duration && <li><b>{fmtTime(end.toISOString())}</b><span>фінал · {s.duration}</span></li>}
      </ol>
      {!compact && s.description && <p className="playbill-text">{s.description}</p>}
      {(s.actors || []).length > 0 && (
        <div className="playbill-cast"><div className="eyebrow !text-[#7a2a3c]">Дійові особи та виконавці</div><p>{s.actors.join(' · ')}</p></div>
      )}
      <div className="playbill-links">
        {place && <a href={mapsUrl(place)} target="_blank" rel="noopener noreferrer">Як дістатися →</a>}
        <a href={mapsUrl(near)} target="_blank" rel="noopener noreferrer">Кава поруч →</a>
        {s.url && <a href={s.url} target="_blank" rel="noopener noreferrer">Сторінка вистави →</a>}
      </div>
      <div className="playbill-foot">{fmtDate(s.starts_at)} · вимкніть звук телефону · гарного вечора ✦</div>
    </section>
  )
}

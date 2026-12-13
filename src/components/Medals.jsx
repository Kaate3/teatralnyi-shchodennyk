import React, { useState } from 'react'
import { medals, medalHint, medalsLine } from '../lib/medals.js'

/* Медалі глядача: золоті — отримані, контурні — ще попереду, з прогресом */
export default function Medals({ items, thMap, limit = 0 }) {
  const [all, setAll] = useState(!limit)
  const list = medals(items, thMap).sort((a, b) => b.done - a.done || b.progress - a.progress)
  const shown = all ? list : list.slice(0, limit)
  return (
    <div>
      <div className="eyebrow">{medalsLine(list)}</div>
      <ul className="mt-5 grid grid-cols-3 sm:grid-cols-6 gap-x-3 gap-y-6">
        {shown.map((m) => (
          <li key={m.id} className={`medal ${m.done ? 'on' : ''}`} title={`${m.title}: ${m.text}`}>
            <div className="medal-disc" style={{ '--p': m.progress }}><span>{m.glyph}</span></div>
            <div className="medal-name">{m.title}</div>
            <div className="medal-hint">{m.done ? m.text : medalHint(m)}</div>
          </li>
        ))}
      </ul>
      {limit > 0 && list.length > limit && <button className="btn btn-ghost mt-6" onClick={() => setAll(!all)}>{all ? 'Згорнути' : `Усі медалі · ${list.length}`}</button>}
    </div>
  )
}

import React, { useState } from 'react'
import { MONTHS_NOM, fmtDate, plural } from '../lib/util.js'

const SHORT = ['січ', 'лют', 'бер', 'кві', 'тра', 'чер', 'лип', 'сер', 'вер', 'жов', 'лис', 'гру']

/* Лічильник вистав по місяцях: стовпчики з маленьких квиточків */
export default function MonthCounter({ months, year, onPick }) {
  const now = new Date()
  const [sel, setSel] = useState(year === now.getFullYear() ? now.getMonth() : null)
  const max = Math.max(3, ...months.map((m) => m.length))
  const list = sel != null ? months[sel] : []
  return (
    <div>
      <div className="grid grid-cols-12 gap-[3px] sm:gap-2 items-end min-h-[120px]" role="list" aria-label={`Вистави по місяцях ${year} року`}>
        {months.map((m, k) => {
          const future = year === now.getFullYear() && k > now.getMonth()
          return (
            <button key={k} role="listitem" onClick={() => setSel(k)} aria-label={`${MONTHS_NOM[k]}: ${m.length}`} aria-pressed={sel === k}
              className={`h-full flex flex-col items-center justify-end gap-[3px] ${future ? 'opacity-40' : ''}`}>
              <span className={`font-old text-[15px] leading-none mb-1 ${m.length ? 'text-velvet' : 'text-ink/30'}`}>{m.length || '·'}</span>
              {m.slice(0, max).map((_, i) => (
                <span key={i} className="w-full max-w-[34px] rounded-[1px]" style={{ height: Math.max(8, Math.min(26, 150 / max)), boxShadow: 'inset 0 0 0 1px rgba(244,234,210,.35)', backgroundImage: 'radial-gradient(circle 2.5px at 0 50%, #0d2e2d 98%, transparent), radial-gradient(circle 2.5px at 100% 50%, #0d2e2d 98%, transparent), ' + (i % 2 ? 'linear-gradient(180deg,#f8cdd3,#e48f9f)' : 'linear-gradient(180deg,#fff0c0,#d9a43a)') }} />
              ))}
              <span className={`mt-1 text-[12px] smallcaps ${sel === k ? 'text-velvet border-b border-velvet' : 'text-ink/60'}`}>{SHORT[k]}</span>
            </button>
          )
        })}
      </div>
      {sel != null && (
        <div className="mt-4 text-left">
          <div className="font-script text-terra text-[30px] leading-none">{MONTHS_NOM[sel]}</div>
          {!list.length ? <p className="italic text-ink/60 mt-1">У цьому місяці вистав не було.</p> : (
            <>
              <p className="italic text-ink/70 mt-1">{list.length} {plural(list.length, 'вистава', 'вистави', 'вистав')}</p>
              <ul className="mt-1 divide-y divide-ink/10">{list.map((i) => <li key={i.id}><a href={onPick ? undefined : `#show-${i.id}`} onClick={onPick ? () => onPick(i) : undefined} role="link" className="flex gap-3 py-2 items-baseline cursor-pointer"><span className="font-old uppercase text-[16px]">{i.title}</span><span className="ml-auto italic text-[14px] text-ink/60 whitespace-nowrap">{fmtDate(i.starts_at).replace(/ \d{4}$/, '')}</span></a></li>)}</ul>
            </>
          )}
        </div>
      )}
    </div>
  )
}

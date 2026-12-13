import React, { useMemo, useState } from 'react'
import { Heading, Stars } from './Ornaments.jsx'
import { peopleStats } from '../lib/stats.js'
import { plural } from '../lib/util.js'

const TABS = [['actors', 'Актори'], ['directors', 'Режисери'], ['playwrights', 'Драматурги']]

/* Кого ви бачили найчастіше і хто з режисерів вам подобається найбільше */
export default function PeopleStats({ items, mine = true }) {
  const st = useMemo(() => peopleStats(items), [items])
  const [tabSel, setTab] = useState('actors')
  const [all, setAll] = useState(false)
  if (!st.actors.length && !st.directors.length && !st.playwrights.length) return null
  const tab = st[tabSel].length ? tabSel : TABS.find(([k]) => st[k].length)[0]
  const list = st[tab]
  const shown = all ? list : list.slice(0, 6)
  const max = list[0]?.n || 1
  const fav = st.actors[0]
  const dir = st.lovedDirectors[0]
  return (
    <section className="max-w-3xl mx-auto mt-12">
      <Heading script="хто на сцені" title={mine ? 'Мої актори й режисери' : 'Актори й режисери'} />
      {(fav || dir) && (
        <div className="grid sm:grid-cols-2 gap-3 mt-6">
          {fav && <Card label={mine ? 'Найчастіше ви бачили' : 'Найчастіше на сцені'} name={fav.name} note={`${fav.n} ${plural(fav.n, 'вистава', 'вистави', 'вистав')}`} />}
          {dir && <Card label="Улюблений режисер" name={dir.name} note={<><Stars value={dir.avg} size={14} /> <span className="ml-1">{dir.avg.toFixed(1)}</span></>} />}
        </div>
      )}
      <div className="flex gap-2 justify-center mt-6 flex-wrap" role="tablist">
        {TABS.map(([k, t]) => st[k].length > 0 && (
          <button key={k} role="tab" aria-selected={tab === k} className={`chip ${tab === k ? 'on' : ''}`} onClick={() => { setTab(k); setAll(false) }}>{t} <span className="opacity-60 ml-1">{st[k].length}</span></button>
        ))}
      </div>
      <ol className="paper clip p-4 sm:p-5 mt-4 space-y-3">
        {shown.map((x, k) => (
          <li key={x.name} className="grid grid-cols-[28px_1fr_auto] items-center gap-3">
            <span className="font-old text-velvet text-[22px] text-center">{k + 1}</span>
            <div className="min-w-0">
              <div className="flex items-baseline gap-2 min-w-0">
                <span className="font-semibold text-[17px] truncate">{x.name}</span>
                <span className="ui-hint shrink-0">{x.n} {plural(x.n, 'вистава', 'вистави', 'вистав')}</span>
              </div>
              <div className="h-1.5 rounded-full bg-ink/10 mt-1 overflow-hidden"><div className="h-full rounded-full bg-gradient-to-r from-velvet to-terra" style={{ width: `${(x.n / max) * 100}%` }} /></div>
              <div className="ui-hint truncate mt-0.5">{x.shows.map((s) => `«${s.title}»`).join(', ')}</div>
            </div>
            <span className="text-right whitespace-nowrap">{x.avg ? <><Stars value={x.avg} size={13} /><span className="block ui-hint">{x.avg.toFixed(1)}</span></> : <span className="ui-hint">без оцінки</span>}</span>
          </li>
        ))}
        {list.length > 6 && <li className="text-center"><button className="ui-link" onClick={() => setAll(!all)}>{all ? 'Згорнути' : `Показати всіх (${list.length})`}</button></li>}
      </ol>
    </section>
  )
}

function Card({ label, name, note }) {
  return (
    <div className="paper clip p-4 text-center">
      <div className="ui-label">{label}</div>
      <div className="font-old uppercase text-velvet text-[24px] leading-tight mt-1 [overflow-wrap:anywhere]">{name}</div>
      <div className="ui-hint mt-1 flex items-center justify-center">{note}</div>
    </div>
  )
}

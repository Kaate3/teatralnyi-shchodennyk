import React, { useEffect, useState } from 'react'
import { useData } from '../App.jsx'
import { api } from '../lib/store.js'
import { peopleStats } from '../lib/stats.js'
import { useFavActors, newRoles } from '../lib/favs.js'
import { plural, fmtShort } from '../lib/util.js'

const initials = (n) => n.split(/\s+/).map((w) => w[0]).slice(0, 2).join('')

export default function Actors() {
  const { items, thMap } = useData()
  const { actors, directors } = peopleStats(items)
  const { favs, isFav, toggle } = useFavActors()
  const [tab, setTab] = useState('actors')
  const [q, setQ] = useState('')
  const [cat, setCat] = useState([])
  useEffect(() => { api.catalog('', 200).then(setCat).catch(() => setCat([])) }, [])
  const base = tab === 'actors' ? actors : directors
  const list = base.filter((a) => a.name.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => isFav(b.name) - isFav(a.name) || b.n - a.n)
  const roles = newRoles(cat, items, favs)
  return (
    <div className="max-w-5xl mx-auto px-5 sm:px-8 pt-8 pb-10">
      <div className="eyebrow">Колекція</div>
      <h1 className="ed-title text-[clamp(40px,7vw,76px)] mt-3">Мої <i>актори</i></h1>
      <p className="mt-3 max-w-xl text-[#efe6d8]/75">Усі, кого ви бачили на сцені: скільки разів, у чому і як ви оцінили ці вечори. Позначте улюблених зірочкою, і ми покажемо їхні нові ролі з афіші.</p>

      {roles.length > 0 && (
        <section className="mt-8 paper clip p-5">
          <div className="eyebrow">Нові ролі улюблених</div>
          <ul className="mt-3 divide-y divide-[rgba(239,230,216,.1)]">{roles.slice(0, 8).map((r) => (
            <li key={r.title + r.theatre_id} className="py-3 flex flex-wrap items-baseline gap-x-3">
              <span className="font-display italic text-[20px]">{r.title}</span>
              <span className="text-[14px] text-[#efe6d8]/60">{thMap[r.theatre_id]?.name || ''}{r.next_at ? ` · ${fmtShort(r.next_at)}` : ''}</span>
              <span className="ml-auto text-[14px] text-[var(--blush)]">★ {r.favs.join(', ')}</span>
            </li>))}</ul>
        </section>
      )}

      <div className="flex gap-2 mt-8 flex-wrap items-center">
        <button className={`chip px-4 py-2 ${tab === 'actors' ? 'on' : ''}`} onClick={() => setTab('actors')}>Актори · {actors.length}</button>
        <button className={`chip px-4 py-2 ${tab === 'directors' ? 'on' : ''}`} onClick={() => setTab('directors')}>Режисери · {directors.length}</button>
        <input className="field flex-1 min-w-[180px]" type="search" placeholder="Пошук за імʼям" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Пошук за імʼям" />
      </div>
      {!list.length ? <p className="italic text-[#efe6d8]/60 mt-8">Поки нікого. Склад зʼявиться, коли у виставах будуть заповнені актори й режисери.</p> : (
        <ul className="mt-6 grid sm:grid-cols-2 gap-4">{list.map((a) => (
          <li key={a.name} className="actor-card">
            <div className="actor-mono">{initials(a.name)}</div>
            <div className="min-w-0 flex-1">
              <div className="flex items-start gap-2">
                <div className="font-display text-[21px] leading-tight">{a.name}</div>
                {tab === 'actors' && <button className={`fav-btn ml-auto ${isFav(a.name) ? 'on' : ''}`} onClick={() => toggle(a.name)} aria-pressed={isFav(a.name)} aria-label={isFav(a.name) ? 'Прибрати з улюблених' : 'Додати в улюблені'}>★</button>}
              </div>
              <div className="text-[13px] text-[#efe6d8]/60 mt-0.5">{a.n} {plural(a.n, 'вистава', 'вистави', 'вистав')}{a.avg ? ` · середня ${a.avg.toFixed(1)}` : ''}</div>
              <div className="flex flex-wrap gap-1.5 mt-2">{a.shows.map((s) => <a key={s.id} href={`#show-${s.id}`} className="chip px-2 py-1 !text-[12px]">{s.title}</a>)}</div>
            </div>
          </li>))}</ul>
      )}
    </div>
  )
}

import React, { useEffect, useMemo, useState } from 'react'
import { useData } from '../App.jsx'
import { api } from '../lib/store.js'
import { Heading, Poster, EmptyStage } from '../components/Ornaments.jsx'
import { fmtShort, fmtTime, WEEKDAYS, go, plural } from '../lib/util.js'

const norm = (t) => (t || '').toLowerCase().replace(/[«»"'ʼ’`.,!?:;()—–-]/g, ' ').replace(/\s+/g, ' ').trim()

// Відкрити форму нової вистави, уже заповнену з афіші
export function prefillShow(c, starts_at = '', status = 'planned') {
  const { dates, next_at, people, ...show } = c
  try { sessionStorage.setItem('td-prefill', JSON.stringify({ ...show, starts_at, status })) } catch {}
  go('add')
}
export function takePrefill() {
  try { const v = JSON.parse(sessionStorage.getItem('td-prefill') || 'null'); sessionStorage.removeItem('td-prefill'); return v } catch { return null }
}

/* Що йде: спільна афіша з вистав, які додали всі користувачі щоденника */
export default function Afisha() {
  const [q, setQ] = useState('')
  const [list, setList] = useState(null)
  useEffect(() => {
    let live = true
    const t = setTimeout(() => api.catalog(q, 60).then((l) => live && setList(l)).catch(() => live && setList([])), q ? 250 : 0)
    return () => { live = false; clearTimeout(t) }
  }, [q])
  const soon = (list || []).filter((c) => c.next_at)
  const rest = (list || []).filter((c) => !c.next_at)
  return (
    <div className="max-w-4xl mx-auto px-4 pt-8 pb-6">
      <Heading script="що йде" title="Афіша спільноти" />
      <p className="ui-hint text-center max-w-md mx-auto mt-2">Вистави, які глядачі вже додали у свої щоденники. Оберіть дату, і вистава зʼявиться у вас без ручного заповнення.</p>
      <input className="field mt-5 max-w-md mx-auto block" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Назва вистави або автор" aria-label="Пошук в афіші" />
      {list === null ? <p className="text-center italic mt-10">Розгортаю афішу…</p>
        : !list.length ? <EmptyStage title={q ? 'Нічого не знайшлося' : 'Афіша ще порожня'} text={q ? 'Спробуйте іншу назву або додайте виставу самі — вона зʼявиться тут для всіх.' : 'Щойно хтось додасть виставу, вона зʼявиться тут.'} action={<a href="#add" className="btn btn-primary">Додати виставу</a>} />
        : <>
            {soon.length > 0 && <Group title="Найближчі вистави" list={soon} />}
            {rest.length > 0 && <Group title="Без дати" list={rest} />}
          </>}
    </div>
  )
}

function Group({ title, list }) {
  return (
    <section className="mt-8">
      <h3 className="ui-label text-center">{title}</h3>
      <ul className="mt-3 space-y-3">{list.map((c) => <CatalogCard key={c.title + c.theatre_id} c={c} />)}</ul>
    </section>
  )
}

export function CatalogCard({ c }) {
  const { items, thMap, reload } = useData()
  const [pick, setPick] = useState(c.dates[0] || '')
  const [all, setAll] = useState(false)
  const [busy, setBusy] = useState('')
  const mine = useMemo(() => items.find((i) => norm(i.title) === norm(c.title) && (i.theatre_id || '') === (c.theatre_id || '')), [items, c])
  const th = thMap[c.theatre_id]
  const dates = all ? c.dates : c.dates.slice(0, 4)
  const wish = async () => {
    setBusy('wish')
    try { const { dates: _d, next_at: _n, people: _p, ...show } = c; await api.saveShow({ show: { ...show, starts_at: '' }, entry: { status: 'wish' } }); await reload(); setBusy('ok') } catch { setBusy('') }
  }
  return (
    <li className="paper clip p-3 sm:p-4 flex gap-3 sm:gap-4">
      <div className="w-[72px] sm:w-[92px] shrink-0 aspect-[2/3] rounded-lg overflow-hidden shadow-md self-start"><Poster show={c} small /></div>
      <div className="flex-1 min-w-0">
        <div className="font-display text-velvet text-[21px] leading-tight [overflow-wrap:anywhere]">{c.title}</div>
        <div className="ui-hint">{[th?.name, c.playwright].filter(Boolean).join(' · ')}</div>
        {c.people > 0 && <div className="ui-hint !text-[12.5px] mt-0.5">★ у {c.people} {plural(c.people, 'щоденнику', 'щоденниках', 'щоденниках')}</div>}
        {c.dates.length > 0 && (
          <div className="flex gap-1.5 flex-wrap mt-2" role="radiogroup" aria-label="Дата">
            {dates.map((d) => {
              const dt = new Date(d)
              return <button key={d} role="radio" aria-checked={pick === d} className={`chip !min-h-[34px] !px-3 ${pick === d ? 'on' : ''}`} onClick={() => setPick(d)}>{WEEKDAYS[dt.getDay()].slice(0, 2)}, {fmtShort(d)} · {fmtTime(d)}</button>
            })}
            {c.dates.length > 4 && !all && <button className="ui-link" onClick={() => setAll(true)}>ще {c.dates.length - 4}</button>}
          </div>
        )}
        {mine ? (
          <a href={`#show-${mine.id}`} className="inline-block mt-2 text-sage-deep text-[15px]">✓ Уже у вашому щоденнику →</a>
        ) : busy === 'ok' ? (
          <p className="mt-2 text-sage-deep text-[15px]">✓ Додано у «Хочу піти»</p>
        ) : (
          <div className="flex gap-2 flex-wrap mt-2.5">
            {c.dates.length > 0 && <button className="btn btn-primary btn-sm" onClick={() => prefillShow(c, pick)}>Іду {pick ? fmtShort(pick) : ''}</button>}
            <button className="btn btn-ghost btn-sm" disabled={busy === 'wish'} onClick={wish}>Хочу піти</button>
          </div>
        )}
      </div>
    </li>
  )
}

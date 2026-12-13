import React, { useEffect, useMemo, useRef, useState } from 'react'
import L from 'leaflet'
import { useData } from '../App.jsx'
import { STATUSES, GENRES } from '../lib/constants.js'
import { Heading, Frame, Poster, EmptyStage, MaskStamp, Rule } from '../components/Ornaments.jsx'
import { Ratings, Companions, StatusBadge, nameOf } from '../components/ShowBits.jsx'
import Ticket from '../components/Ticket.jsx'
import { yearOf, showAvg, tiltFor, MONTHS_NOM, fmtTime, fmtDate, go } from '../lib/util.js'

const VIEWS = [['wall', 'Афішна стіна'], ['tickets', 'Квитки'], ['calendar', 'Календар'], ['map', 'Мапа']]
const EMPTY = { status: 'all', q: '', genre: '', theatre: '', year: '', min: 0, actor: '', who: '', sort: 'date-desc' }

export default function Shows({ view }) {
  const { items } = useData()
  return (
    <div className="max-w-6xl mx-auto px-4 pt-8">
      <Heading script="Моя" title="Афіша" />
      <div className="text-center mt-3 flex gap-2 justify-center flex-wrap"><a href="#afisha" className="btn btn-primary btn-sm">✦ Що йде в театрах</a><a href="#theatres" className="btn btn-ghost btn-sm">Довідник театрів</a></div>
      <DiaryViews items={items} view={view} onView={(v) => go(`view-${v}`)} storeKey="teatr-filters-v2" />
    </div>
  )
}

/* Перегляди щоденника — і для себе, і для чужого профілю (onOpen) */
export function DiaryViews({ items, view, onView, onOpen, storeKey }) {
  const { theatres } = useData()
  const [f, setF] = useState(() => { try { return storeKey ? { ...EMPTY, ...JSON.parse(localStorage.getItem(storeKey) || '{}') } : EMPTY } catch { return EMPTY } })
  const [more, setMore] = useState(false)
  useEffect(() => { if (storeKey) try { localStorage.setItem(storeKey, JSON.stringify(f)) } catch {} }, [f, storeKey])
  const set = (k) => (e) => setF((p) => ({ ...p, [k]: e?.target ? e.target.value : e }))

  const years = [...new Set(items.map((s) => yearOf(s.starts_at)).filter(Boolean))].sort((a, b) => b - a)
  const actors = [...new Set(items.flatMap((s) => s.actors || []))].sort((a, b) => a.localeCompare(b, 'uk'))
  const usedTh = theatres.filter((t) => items.some((s) => s.theatre_id === t.id))
  const people = {}; items.forEach((i) => (i.people || []).forEach(({ profile, entry }) => entry.invite_state !== 'pending' && profile && (people[profile.id] = profile)))
  // Збережені фільтри можуть посилатися на театри, людей чи роки, яких у цьому щоденнику немає
  // (наприклад, лишилися з демоверсії) — тоді «Знайдено: 0». Такі значення стираємо.
  const stale = items.length ? {
    theatre: f.theatre && !usedTh.some((t) => t.id === f.theatre),
    actor: f.actor && !actors.includes(f.actor),
    who: f.who && f.who !== 'alone' && !people[f.who],
    year: f.year && !years.map(String).includes(f.year),
    genre: f.genre && !GENRES.includes(f.genre),
  } : {}
  const staleKey = Object.keys(stale).filter((k) => stale[k]).join()
  useEffect(() => { if (staleKey) setF((p) => ({ ...p, ...Object.fromEntries(staleKey.split(',').map((k) => [k, ''])) })) }, [staleKey])

  const list = useMemo(() => {
    const q = f.q.trim().toLowerCase()
    const r = items.filter((s) =>
      (f.status === 'all' || s.entry.status === f.status) &&
      (!q || s.title.toLowerCase().includes(q) || (s.playwright || '').toLowerCase().includes(q)) &&
      (!f.genre || s.genres?.includes(f.genre)) &&
      (!f.theatre || s.theatre_id === f.theatre) &&
      (!f.year || String(yearOf(s.starts_at)) === f.year) &&
      (!+f.min || showAvg(s) >= +f.min) &&
      (!f.actor || s.actors?.includes(f.actor)) &&
      (!f.who || (f.who === 'alone' ? !(s.people || []).some((p) => p.entry.invite_state !== 'pending') && !s.entry.companions_text : (s.people || []).some((p) => p.profile?.id === f.who && p.entry.invite_state !== 'pending'))))
    const t = (s) => (s.starts_at ? new Date(s.starts_at).getTime() : null)
    const by = {
      'date-desc': (a, b) => (t(b) ?? -Infinity) - (t(a) ?? -Infinity),
      'date-asc': (a, b) => (t(a) ?? Infinity) - (t(b) ?? Infinity),
      rating: (a, b) => showAvg(b) - showAvg(a),
      title: (a, b) => a.title.localeCompare(b.title, 'uk'),
    }
    return [...r].sort(by[f.sort])
  }, [items, f])
  const activeCount = ['genre', 'theatre', 'year', 'actor', 'who'].filter((k) => f[k]).length + (+f.min ? 1 : 0)

  return (
    <>
      <div className="mt-6 flex gap-1 overflow-x-auto no-scrollbar justify-start sm:justify-center border-b border-gold/40" role="tablist">
        {VIEWS.map(([id, label]) => (
          <button key={id} role="tab" aria-selected={view === id} onClick={() => onView(id)} className={`shrink-0 px-4 py-2.5 smallcaps text-[17px] border-b-2 -mb-px ${view === id ? 'border-velvet text-velvet' : 'border-transparent text-ink/60'}`}>{label}</button>
        ))}
      </div>
      <div className="mt-4 space-y-3">
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          {[['all', 'Усі'], ...STATUSES.map((s) => [s.id, s.label])].map(([id, l]) => <button key={id} className={`chip ${f.status === id ? 'on' : ''}`} onClick={() => set('status')(id)}>{l}</button>)}
        </div>
        <div className="flex gap-2">
          <input className="field flex-1" type="search" placeholder="Пошук за назвою чи автором" value={f.q} onChange={set('q')} aria-label="Пошук" />
          <button className={`btn btn-ghost shrink-0 ${activeCount ? '!bg-sage-deep !text-paper-light' : ''}`} onClick={() => setMore((m) => !m)} aria-expanded={more}>Фільтри{activeCount ? ` · ${activeCount}` : ''}</button>
        </div>
        {more && (
          <div className="paper clip p-4 grid grid-cols-1 min-[480px]:grid-cols-2 md:grid-cols-4 gap-3">
            <Sel label="Жанр" v={f.genre} on={set('genre')} opts={GENRES.map((g) => [g, g])} />
            <Sel label="Театр" v={f.theatre} on={set('theatre')} opts={usedTh.map((t) => [t.id, t.name])} />
            <Sel label="Рік" v={f.year} on={set('year')} opts={years.map((y) => [String(y), String(y)])} />
            <Sel label="Оцінка від" v={String(f.min)} on={set('min')} opts={[5, 6, 7, 8, 9].map((n) => [String(n), `${n}+`])} all="будь-яка" />
            <Sel label="Актор" v={f.actor} on={set('actor')} opts={actors.map((a) => [a, a])} />
            <Sel label="З ким" v={f.who} on={set('who')} opts={[['alone', 'Сама / сам'], ...Object.values(people).map((p) => [p.id, nameOf(p)])]} all="з будь-ким" />
            <Sel label="Сортування" v={f.sort} on={set('sort')} opts={[['date-desc', 'Спершу нові'], ['date-asc', 'Спершу старі'], ['rating', 'За оцінкою'], ['title', 'За назвою']]} noAll />
            <div className="flex items-end"><button className="btn btn-ghost w-full" onClick={() => setF({ ...EMPTY, status: f.status, q: f.q })}>Скинути</button></div>
          </div>
        )}
        <p className="text-[15px] italic text-ink/60">Знайдено: {list.length}</p>
      </div>
      <div className="mt-4">
        {!items.length ? <EmptyStage text={onOpen ? 'У цьому щоденнику ще немає вистав.' : 'Додайте першу виставу — і щоденник оживе.'} action={!onOpen && <a href="#add" className="btn btn-primary">Додати виставу</a>} />
          : view === 'calendar' ? <CalendarView list={list} onOpen={onOpen} />
          : view === 'map' ? <MapView list={list} />
          : !list.length ? <EmptyStage title="Нічого не знайшлося" text="Спробуйте змінити фільтри або пошук." />
          : view === 'tickets' ? <div className="grid md:grid-cols-2 gap-x-8 gap-y-10 max-w-5xl mx-auto py-4">{list.map((s) => <TicketCard key={s.id} item={s} onOpen={onOpen} />)}</div>
          : <Wall list={list} onOpen={onOpen} />}
      </div>
    </>
  )
}

function Sel({ label, v, on, opts, all = 'усі', noAll }) {
  return (
    <label className="block">
      <span className="smallcaps text-[15px] text-sage-deep">{label}</span>
      <select className="field mt-1" value={v} onChange={on}>{!noAll && <option value="">{all}</option>}{opts.map(([val, l]) => <option key={val} value={val}>{l}</option>)}</select>
    </label>
  )
}

const Opener = ({ item, onOpen, className, style, children }) => onOpen
  ? <button type="button" onClick={() => onOpen(item)} className={`text-left ${className}`} style={style}>{children}</button>
  : <a href={`#show-${item.id}`} className={className} style={style}>{children}</a>

function Wall({ list, onOpen }) {
  const { thMap } = useData()
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-5 gap-y-10 py-6">
      {list.map((s, i) => (
        <Opener key={s.id} item={s} onOpen={onOpen} className="tilt block relative" style={{ transform: `rotate(${tiltFor(s.id, 4)}deg)`, marginTop: i % 3 === 1 ? 28 : i % 3 === 2 ? 10 : 0 }}>
          <Frame innerClass="aspect-[2/3]"><Poster show={s} theatre={thMap[s.theatre_id]?.name} /></Frame>
          <div className="plaque mx-auto -mt-3 relative w-[84%] px-4 py-1.5 text-center">
            <div className="font-forum uppercase tracking-[.04em] text-[14px] sm:text-[16px] leading-tight line-clamp-2">{s.title}</div>
            <div className="smallcaps text-[11px] sm:text-[12px] tracking-[.12em] text-[#3a2410]/75 truncate">{thMap[s.theatre_id]?.name || '—'}</div>
          </div>
          <div className="mt-2 flex justify-center">{s.entry.status === 'seen' ? <Ratings item={s} compact /> : <StatusBadge status={s.entry.status} />}</div>
        </Opener>
      ))}
    </div>
  )
}

/* Квиток у колекції: клік відриває контроль і відкриває виставу */
function TicketCard({ item, onOpen }) {
  const { thMap } = useData()
  const [torn, setTorn] = useState(false)
  const open = () => { setTorn(true); setTimeout(() => (onOpen ? (onOpen(item), setTorn(false)) : go(`show-${item.id}`)), 520) }
  const seen = item.entry.status === 'seen'
  return (
    <div>
      <div role="button" tabIndex={0} onClick={open} onKeyDown={(ev) => ev.key === 'Enter' && open()} aria-label={`Відкрити: ${item.title}`}
        className="rt-link" style={{ transform: `rotate(${tiltFor(item.id, 1.5)}deg)` }}>
        <Ticket show={item} theatre={thMap[item.theatre_id]?.name} used={seen} torn={torn} />
      </div>
      <div className="mt-3 flex items-center justify-center gap-x-3 gap-y-1 flex-wrap text-[15px]">
        {seen ? <Ratings item={item} compact /> : <StatusBadge status={item.entry.status} />}
        <Companions item={item} />
      </div>
    </div>
  )
}

function CalendarView({ list, onOpen }) {
  const dated = list.filter((s) => s.starts_at)
  const init = new Date()
  const [ym, setYm] = useState([init.getFullYear(), init.getMonth()])
  const [sel, setSel] = useState(null)
  const [y, m] = ym
  const startDow = (new Date(y, m, 1).getDay() + 6) % 7
  const daysIn = new Date(y, m + 1, 0).getDate()
  const byDay = {}
  dated.forEach((s) => { const d = new Date(s.starts_at); if (d.getFullYear() === y && d.getMonth() === m) (byDay[d.getDate()] ||= []).push(s) })
  const shift = (k) => { const d = new Date(y, m + k, 1); setYm([d.getFullYear(), d.getMonth()]); setSel(null) }
  const today = new Date(); const isToday = (d) => today.getFullYear() === y && today.getMonth() === m && today.getDate() === d
  const daySel = sel && byDay[sel]
  return (
    <div className="max-w-xl mx-auto paper clip p-4 sm:p-6">
      <div className="flex items-center justify-between">
        <button className="btn btn-ghost !px-3" onClick={() => shift(-1)} aria-label="Попередній місяць">‹</button>
        <div className="text-center"><div className="font-old uppercase text-velvet text-[30px] leading-none">{MONTHS_NOM[m]}</div><div className="font-script text-terra text-[28px] leading-none mt-1">{y}</div></div>
        <button className="btn btn-ghost !px-3" onClick={() => shift(1)} aria-label="Наступний місяць">›</button>
      </div>
      <div className="grid grid-cols-7 mt-4 text-center smallcaps text-[14px] text-sage-deep">{['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'нд'].map((d) => <div key={d}>{d}</div>)}</div>
      <div className="grid grid-cols-7 gap-1 mt-1">
        {Array.from({ length: startDow }, (_, i) => <div key={'e' + i} />)}
        {Array.from({ length: daysIn }, (_, i) => i + 1).map((d) => {
          const has = byDay[d]
          return (
            <button key={d} disabled={!has} onClick={() => setSel(d)} aria-label={has ? `${d}: ${has.map((s) => s.title).join(', ')}` : String(d)}
              className={`relative aspect-square grid place-items-center text-[17px] ${sel === d ? 'bg-paper-dark' : ''} ${isToday(d) ? 'outline outline-1 outline-terra' : ''}`}>
              {has ? <span className="relative grid place-items-center" style={{ transform: `rotate(${tiltFor(d, 12)}deg)` }}><MaskStamp size={34} color={has[0].entry.status === 'seen' ? '#17403D' : has[0].entry.status === 'planned' ? '#D0607A' : '#1F5A52'} /><span className="absolute -bottom-1 -right-1 text-[11px] smallcaps bg-paper-light rounded-full px-1 leading-4">{d}</span></span> : <span className="text-ink/70">{d}</span>}
            </button>
          )
        })}
      </div>
      <div className="flex gap-4 justify-center mt-3 text-[14px] text-ink/70 flex-wrap">
        <span className="flex items-center gap-1"><MaskStamp size={18} />переглянуто</span><span className="flex items-center gap-1"><MaskStamp size={18} color="#D0607A" />заплановано</span>
      </div>
      {daySel && <div className="mt-4 space-y-2">{daySel.map((s) => <Opener key={s.id} item={s} onOpen={onOpen} className="block w-full border-t border-gold/40 pt-2"><span className="font-old uppercase text-velvet text-[18px]">{s.title}</span><span className="block text-[15px] text-ink/70">{fmtTime(s.starts_at)} · {fmtDate(s.starts_at)}</span></Opener>)}</div>}
      {!Object.keys(byDay).length && <p className="text-center italic text-ink/60 mt-4">Цього місяця вистав немає.</p>}
    </div>
  )
}

function MapView({ list }) {
  const { theatres } = useData()
  const el = useRef(null)
  const counts = {}; list.forEach((s) => s.theatre_id && (counts[s.theatre_id] = (counts[s.theatre_id] || 0) + 1))
  const rows = theatres.filter((t) => counts[t.id]).map((t) => ({ ...t, n: counts[t.id] })).sort((a, b) => b.n - a.n)
  const pins = rows.filter((t) => t.lat != null && t.lng != null)
  useEffect(() => {
    if (!el.current) return
    const map = L.map(el.current, { scrollWheelZoom: false }).setView(pins[0] ? [pins[0].lat, pins[0].lng] : [50.4501, 30.5234], 12)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18, className: 'sepia-tiles', attribution: '© OpenStreetMap' }).addTo(map)
    const ms = pins.map((t) => {
      const html = `<svg viewBox="0 0 40 52" width="36" height="46"><path d="M20 50 C 8 34, 2 26, 2 18 A18 18 0 1 1 38 18 C 38 26, 32 34, 20 50Z" fill="#17403D" stroke="#C9A24A" stroke-width="2"/><text x="20" y="24" text-anchor="middle" font-family="Oranienbaum,serif" font-size="16" fill="#FFF8F0">${t.n}</text></svg>`
      const mk = L.marker([t.lat, t.lng], { icon: L.divIcon({ html, className: 'map-pin', iconSize: [36, 46], iconAnchor: [18, 46], popupAnchor: [0, -40] }) }).addTo(map)
      const p = document.createElement('div'); const b = document.createElement('b'); b.textContent = t.name; p.appendChild(b)
      p.appendChild(document.createElement('br')); p.appendChild(document.createTextNode(`${t.address || ''}`)); mk.bindPopup(p); return mk
    })
    if (ms.length > 1) map.fitBounds(L.featureGroup(ms).getBounds().pad(0.25))
    setTimeout(() => map.invalidateSize(), 200)
    return () => map.remove()
  }, [JSON.stringify(pins.map((p) => [p.id, p.n]))])
  return (
    <div className="max-w-4xl mx-auto">
      <div className="gold-frame"><div className="inner"><div ref={el} className="h-[min(60vh,460px)] w-full" role="region" aria-label="Мапа театрів" /></div></div>
      <Rule className="my-5" />
      {!rows.length ? <EmptyStage title="Мапа ще чиста" text="Коли у списку з’являться вистави з театром, тут будуть позначені театри." /> : (
        <ul className="divide-y divide-gold/30">
          {rows.map((t) => (
            <li key={t.id} className="flex items-baseline gap-3 py-2">
              <span className="font-old text-velvet text-[26px] w-8 text-right">{t.n}</span>
              <span className="flex-1"><span className="smallcaps text-[18px]">{t.name}</span><span className="block text-[14px] text-ink/60">{[t.city, t.address].filter(Boolean).join(', ') || 'адресу варто уточнити'}{t.lat == null ? ' · без координат' : ''}</span></span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

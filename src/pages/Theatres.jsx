import React, { useState } from 'react'
import { useData } from '../App.jsx'
import { api } from '../lib/store.js'
import { Heading, Rule, Fragment } from '../components/Ornaments.jsx'
import { plural } from '../lib/util.js'

const NEW = { name: '', city: '', address: '', website: '', lat: '', lng: '' }

export default function Theatres() {
  const { theatres, items, reload } = useData()
  const [edit, setEdit] = useState(null)
  const [q, setQ] = useState('')
  const count = (id, st) => items.filter((s) => s.theatre_id === id && (!st || s.entry.status === st)).length
  const list = theatres.filter((t) => t.name.toLowerCase().includes(q.toLowerCase())).sort((a, b) => count(b.id, 'seen') - count(a.id, 'seen') || a.name.localeCompare(b.name, 'uk'))
  const save = async () => {
    if (!edit.name.trim()) return
    await api.saveTheatre({ ...edit, lat: edit.lat === '' || edit.lat == null ? null : +edit.lat, lng: edit.lng === '' || edit.lng == null ? null : +edit.lng })
    await reload(); setEdit(null)
  }
  return (
    <div className="max-w-3xl mx-auto px-4 pt-8 relative">
      <Fragment src="satin.jpg" torn seed={6} className="absolute right-0 top-4 w-28 h-20 rotate-[6deg] hidden sm:block" />
      <Heading script="Наші" title="Театри" />
      <p className="text-center italic text-ink/70 mt-2">Спільний довідник для всіх користувачів: з нього працюють автодоповнення й мапа. Координати можна скопіювати з будь-якої онлайн-мапи.</p>
      <div className="flex gap-2 mt-6">
        <input className="field flex-1" type="search" placeholder="Пошук театру" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Пошук театру" />
        <button className="btn btn-primary shrink-0" onClick={() => setEdit({ ...NEW })}>Новий</button>
      </div>
      {edit && !edit.id && <TheatreEditor t={edit} set={setEdit} save={save} />}
      <Rule className="my-5" />
      <ul className="space-y-3">
        {list.map((t) => (
          <li key={t.id} className="paper clip p-4">
            {edit?.id === t.id ? <TheatreEditor t={edit} set={setEdit} save={save} /> : (
              <div className="flex gap-4 items-start">
                <div className="text-center w-14 shrink-0"><div className="font-old text-velvet text-[32px] leading-none">{count(t.id, 'seen')}</div><div className="text-[13px] text-ink/60">{plural(count(t.id, 'seen'), 'мій візит', 'мої візити', 'моїх візитів')}</div></div>
                <div className="flex-1">
                  <div className="smallcaps text-[19px] leading-tight">{t.name}</div>
                  <div className="text-[15px] text-ink/70">{[t.city, t.address].filter(Boolean).join(', ') || 'адресу не вказано'}</div>
                  <div className="text-[14px] text-ink/55 italic">{t.lat == null ? 'без координат — не зʼявиться на мапі' : `${(+t.lat).toFixed(4)}, ${(+t.lng).toFixed(4)}`}{count(t.id, 'planned') ? ` · заплановано: ${count(t.id, 'planned')}` : ''}</div>
                  {t.website && <a className="text-[15px] text-velvet underline break-all" href={t.website} target="_blank" rel="noopener noreferrer">{t.website.replace(/^https?:\/\//, '')}</a>}
                </div>
                <button className="btn btn-ghost !px-3 shrink-0" onClick={() => setEdit({ ...t, lat: t.lat ?? '', lng: t.lng ?? '' })}>Змінити</button>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}

function TheatreEditor({ t, set, save }) {
  const f = (k) => (e) => set({ ...t, [k]: e.target.value })
  return (
    <div className="space-y-2 mt-3">
      <input className="field" placeholder="Назва" value={t.name} onChange={f('name')} aria-label="Назва" />
      <div className="grid grid-cols-2 gap-2"><input className="field" placeholder="Місто" value={t.city} onChange={f('city')} aria-label="Місто" /><input className="field" placeholder="Адреса" value={t.address || ''} onChange={f('address')} aria-label="Адреса" /></div>
      <input className="field" placeholder="Сайт" value={t.website || ''} onChange={f('website')} aria-label="Сайт" />
      <input className="field" placeholder="Сторінка афіші (для автоматичного репертуару)" value={t.afisha_url || ''} onChange={f('afisha_url')} aria-label="Сторінка афіші" />
      <div className="grid grid-cols-2 gap-2"><input className="field" inputMode="decimal" placeholder="Широта" value={t.lat} onChange={f('lat')} aria-label="Широта" /><input className="field" inputMode="decimal" placeholder="Довгота" value={t.lng} onChange={f('lng')} aria-label="Довгота" /></div>
      <div className="flex gap-2"><button className="btn btn-primary" onClick={save}>Зберегти</button><button className="btn btn-ghost" onClick={() => set(null)}>Скасувати</button></div>
    </div>
  )
}

import VoiceReview from '../components/VoiceReview.jsx'
import React, { useMemo, useRef, useState } from 'react'
import { useData } from '../App.jsx'
import { api, canUninvite } from '../lib/store.js'
import { takeInvites } from '../components/Together.jsx'
import { takePrefill } from './Afisha.jsx'
import { STATUSES, GENRES, PHOTO_KINDS } from '../lib/constants.js'
import { Heading, Frame, Poster, StarInput } from '../components/Ornaments.jsx'
import { Avatar, nameOf } from '../components/ShowBits.jsx'
import { toLocalInput, fromLocalInput, go } from '../lib/util.js'

const BLANK = { title: '', theatre_id: '', stage: '', city: '', starts_at: '', status: 'planned', url: '', poster_url: '', director: '', playwright: '', actors: [], genres: [], quote: '', companions_text: '', seat_row: '', seat_number: '', price: '', duration: '', description: '', rating: 0, review: '' }
const ENTRY = ['status', 'rating', 'review', 'quote', 'seat_row', 'seat_number', 'price', 'companions_text']

export default function ShowForm({ id }) {
  const { items, me, reload, thMap } = useData()
  const existing = id && items.find((x) => x.id === id)
  // назву, дату, театр і склад змінює лише автор вистави; інші — свій статус, оцінку, місце й фото
  const canEditShow = !existing || !existing.created_by || existing.created_by === me.id
  const creator = existing && (existing.people || []).find((p) => p.profile?.id === existing.created_by)?.profile
  const [s, setS] = useState(() => existing ? { ...BLANK, ...existing, ...Object.fromEntries(ENTRY.map((k) => [k, existing.entry[k] ?? BLANK[k]])) } : fromCatalog({ ...BLANK, city: me.city || '' }, takePrefill()))
  const [invites, setInvites] = useState(() => (existing ? takeInvites(existing.id).filter((p) => !(existing.people || []).some((x) => x.profile?.id === p.id)) : []))          // нові компаньйони (профілі)
  const [uninvite, setUninvite] = useState([])        // скасовані запрошення (id)
  const [posterFile, setPosterFile] = useState(null)
  const [posterPreview, setPosterPreview] = useState('')
  const [newPhotos, setNewPhotos] = useState([])
  const [removed, setRemoved] = useState([])
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [parse, setParse] = useState({ state: 'idle', msg: '' })
  const set = (k) => (e) => setS((p) => ({ ...p, [k]: e?.target ? e.target.value : e }))
  const toggle = (k, v) => setS((p) => ({ ...p, [k]: p[k].includes(v) ? p[k].filter((x) => x !== v) : [...p[k], v] }))
  const shows = items

  const fetchMeta = async () => {
    if (!/^https?:\/\//i.test(s.url.trim())) { setParse({ state: 'fail', msg: 'Посилання має починатися з http:// або https://' }); return }
    setParse({ state: 'loading', msg: '' })
    try {
      const m = await api.parseUrl(s.url.trim())
      setS((p) => ({
        ...p,
        title: m.title || p.title, poster_url: m.image || p.poster_url, description: m.description || p.description,
        duration: m.duration || p.duration, actors: [...new Set([...(p.actors || []), ...(m.cast || [])])],
        director: m.director || p.director, playwright: m.playwright || p.playwright,
        genres: p.genres?.length ? p.genres : (m.genres || []),
        starts_at: p.starts_at || ((m.dates || []).map((d) => new Date(d)).filter((d) => d > Date.now()).sort((a, b) => a - b)[0]?.toISOString() || ''),
      }))
      if (m.image) { setPosterFile(null); setPosterPreview('') }
      setParse({ state: 'ok', msg: `Підтягнуто: ${['назву', m.image && 'постер', m.description && 'опис', m.duration && 'тривалість', m.cast?.length && `акторів (${m.cast.length})`].filter(Boolean).join(', ')}. Перевірте й підправте.` })
    } catch (e) { setParse({ state: 'fail', msg: e.message }) }
  }

  const save = async (e) => {
    e.preventDefault()
    if (!s.title.trim()) { setErr('Вкажіть назву вистави.'); return }
    setBusy(true); setErr('')
    try {
      const entry = { ...Object.fromEntries(ENTRY.map((k) => [k, s[k]])), id: existing?.entry.id, rating: s.rating || null }
      const nid = await api.saveShow({ show: { ...s, id: existing?.id, title: s.title.trim() }, entry, inviteIds: invites.map((p) => p.id), uninviteIds: uninvite, posterFile, newPhotos, removedPhotoIds: removed })
      await reload(); go(`show-${nid}`)
    } catch (x) { setErr(x.message || String(x)); setBusy(false) }
  }

  const photos = (existing?.photos || []).filter((p) => p.user_id === me.id && !removed.includes(p.id))
  const people = (existing?.people || []).filter((p) => !uninvite.includes(p.profile?.id))
  const isPast = s.status === 'seen' || (!!s.starts_at && new Date(s.starts_at) < new Date())

  return (
    <form onSubmit={save} className="max-w-3xl mx-auto px-4 pt-8">
      <Heading script={existing ? (canEditShow ? 'Редагуємо' : 'Мої нотатки') : 'Новий вечір'} title={existing ? existing.title : 'Нова вистава'} />

      {!canEditShow && (
        <Block title="Вистава" hint={`Назву, дату, театр, постер і склад змінює той, хто додав виставу${creator ? ` — ${nameOf(creator)}` : ''}. Тут — лише ваше.`}>
          <div className="grid grid-cols-[72px_minmax(0,1fr)] gap-4 items-center">
            <div className="aspect-[2/3] rounded-lg overflow-hidden shadow-md"><Poster show={existing} small /></div>
            <div>
              <div className="font-display uppercase text-velvet text-[26px] leading-none">{existing.title}</div>
              <div className="ui-label mt-1">{[thMap[existing.theatre_id]?.name, existing.starts_at && new Date(existing.starts_at).toLocaleString('uk-UA', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })].filter(Boolean).join(' · ')}</div>
            </div>
          </div>
          <Field label="Мій статус"><div className="flex gap-2 flex-wrap">{STATUSES.map((x) => <button type="button" key={x.id} className={`chip ${s.status === x.id ? 'on' : ''}`} onClick={() => set('status')(x.id)}>{x.label}</button>)}</div></Field>
        </Block>
      )}

      {canEditShow && <>
      {/* автопідтягування */}
      {!existing && <div className="text-center mt-2 mb-6"><a href="#afisha" className="btn btn-rose">✦ Обрати з афіші спільноти</a><p className="ui-hint mt-2">або заповніть самі нижче</p></div>}
      <Block title="Афіша театру" hint="Вставте посилання на сторінку вистави — я спробую заповнити поля самостійно.">
        <div className="flex gap-2 flex-col min-[480px]:flex-row">
          <input className="field flex-1" type="url" inputMode="url" placeholder="https://театр.ua/вистава" value={s.url} onChange={set('url')} aria-label="Посилання на виставу" />
          <button type="button" className="btn btn-primary shrink-0" onClick={fetchMeta} disabled={!s.url || parse.state === 'loading'}>{parse.state === 'loading' ? 'Читаю афішу…' : 'Підтягнути'}</button>
        </div>
        {parse.state === 'ok' && <p className="mt-3 text-sage-deep italic">{parse.msg}</p>}
        {parse.state === 'fail' && (
          <div className="mt-3 border border-terra/50 bg-[rgba(242,160,180,.12)] rounded-2xl p-4 flex gap-3 items-start">
            <svg viewBox="0 0 40 40" width="40" height="40" className="shrink-0" aria-hidden="true"><path d="M8 10 C 8 28, 32 28, 32 10 C 26 7, 14 7, 8 10Z" fill="#17403D" /><path d="M13 15 q2.5 2 5 0 M22 15 q2.5 2 5 0" stroke="#FFF8F0" strokeWidth="1.4" fill="none" /><path d="M15 23 q5 -4 10 0" stroke="#FFF8F0" strokeWidth="1.4" fill="none" /></svg>
            <div><div className="font-script text-[30px] text-velvet leading-none">Афіша не відгукнулася</div><p className="text-[16px] mt-1">{parse.msg}</p><p className="text-[16px] italic mt-1">Нічого страшного — заповніть поля нижче вручну, посилання збережеться.</p></div>
          </div>
        )}
      </Block>

      <Block title="Основне">
        <Field label="Назва вистави *"><input className="field" value={s.title} onChange={set('title')} required autoComplete="off" /></Field>
        {!existing && <CatalogSuggest q={s.title} onPick={(c, d) => setS((x) => fromCatalog(x, { ...c, starts_at: d || x.starts_at }))} />}
        <Field label="Театр"><TheatrePicker value={s.theatre_id} onChange={(tid, t) => setS((p) => ({ ...p, theatre_id: tid, city: t?.city || p.city }))} /></Field>
        <div className="grid min-[480px]:grid-cols-2 gap-3">
          <Field label="Сцена / зала"><input className="field" value={s.stage} onChange={set('stage')} placeholder="Основна сцена" /></Field>
          <Field label="Місто"><input className="field" value={s.city || ''} onChange={set('city')} /></Field>
          <Field label="Дата й час"><input className="field" type="datetime-local" value={toLocalInput(s.starts_at)} onChange={(e) => set('starts_at')(fromLocalInput(e.target.value))} /></Field>
          <Field label="Тривалість"><input className="field" value={s.duration} onChange={set('duration')} placeholder="2 год 30 хв" /></Field>
        </div>
        <Field label="Статус" ><p className="ui-hint -mt-0.5 mb-1.5">«Переглянуто» стане й у ваших компаньйонів.</p><div className="flex gap-2 flex-wrap">{STATUSES.map((x) => <button type="button" key={x.id} className={`chip ${s.status === x.id ? 'on' : ''}`} onClick={() => set('status')(x.id)}>{x.label}</button>)}</div></Field>
      </Block>

      <Block title="Постер">
        <div className="grid grid-cols-[110px_minmax(0,1fr)] gap-4 items-start">
          <Frame innerClass="aspect-[2/3]"><Poster show={{ ...s, poster_url: posterPreview || s.poster_url }} /></Frame>
          <div className="space-y-3">
            <label className="btn btn-ghost w-full cursor-pointer">Завантажити з телефона<input type="file" accept="image/*" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) { setPosterFile(f); setPosterPreview(URL.createObjectURL(f)) } }} /></label>
            <input className="field" type="url" placeholder="або посилання на зображення" value={posterFile ? '' : s.poster_url?.startsWith('data:') ? '' : s.poster_url} onChange={(e) => { setPosterFile(null); setPosterPreview(''); set('poster_url')(e) }} aria-label="Посилання на постер" />
            {(s.poster_url || posterFile) && <button type="button" className="text-terra underline text-[16px]" onClick={() => { setPosterFile(null); setPosterPreview(''); set('poster_url')('') }}>Прибрати постер</button>}
          </div>
        </div>
      </Block>

      <Block title="Склад і жанр">
        <div className="grid min-[480px]:grid-cols-2 gap-3">
          <Field label="Режисер"><input className="field" value={s.director} onChange={set('director')} /></Field>
          <Field label="Автор п’єси"><input className="field" value={s.playwright} onChange={set('playwright')} /></Field>
        </div>
        <Field label="Актори"><TagInput value={s.actors} onChange={set('actors')} suggestions={[...new Set(shows.flatMap((x) => x.actors || []))]} placeholder="Імʼя та Enter" /></Field>
        <Field label="Жанри"><div className="flex gap-2 flex-wrap">{GENRES.map((g) => <button type="button" key={g} className={`chip ${s.genres.includes(g) ? 'on' : ''}`} onClick={() => toggle('genres', g)}>{g}</button>)}</div></Field>
        <Field label="Опис"><textarea className="field min-h-[90px]" value={s.description} onChange={set('description')} /></Field>
      </Block>
      </>}

      <Block title="Мої враження" hint="Ваші оцінка й рецензія бачите ви і ті, кому відкритий ваш щоденник. У компаньйонів — свої.">
        <Field label="Моя оцінка"><StarInput value={s.rating || 0} onChange={(n) => set('rating')(n)} /></Field>
        <Field label="Моя рецензія"><textarea className="field min-h-[150px] just" value={s.review || ''} onChange={set('review')} placeholder="Що запамʼяталося, що зачепило…" /><VoiceReview value={s.review || ''} onChange={set('review')} title={s.title} onQuote={(q) => !s.quote && set('quote')(q)} /></Field>
        <Field label="Цитата вечора"><textarea className="field min-h-[70px] italic" value={s.quote || ''} onChange={set('quote')} placeholder="Репліка, яку хочеться запамʼятати" /></Field>
      </Block>

      <Block title="Компаньйони" hint="Знайдіть людину за ніком. Якщо вистава вже була, вона одразу зʼявиться в щоденнику компаньйона. Якщо попереду — йому прийде запрошення.">
        {people.length > 0 && (
          <ul className="space-y-2">
            {people.map(({ profile, entry }) => (
              <li key={profile.id} className="flex items-center gap-2">
                <Avatar p={profile} size={32} /><span>{nameOf(profile)}</span><span className="text-ink/50 text-[15px]">@{profile.username}</span>
                <span className="ml-auto italic text-[14px] text-ink/60">{entry.invite_state === 'pending' ? 'чекає підтвердження' : 'у щоденнику'}</span>
                {entry.invited_by === me.id && canUninvite(entry) && <button type="button" className="text-terra text-lg px-2" aria-label={entry.invite_state === 'pending' ? 'Скасувати запрошення' : 'Прибрати компаньйона'} onClick={() => setUninvite((u) => [...u, profile.id])}>×</button>}
              </li>
            ))}
          </ul>
        )}
        {invites.length > 0 && <ul className="space-y-2">{invites.map((p) => <li key={p.id} className="flex items-center gap-2"><Avatar p={p} size={32} /><span>{nameOf(p)}</span><span className="text-ink/50 text-[15px]">@{p.username}</span><span className="ml-auto italic text-[14px] text-sage-deep">{isPast ? 'додамо в щоденник' : 'надішлемо запрошення'}</span><button type="button" className="text-terra text-lg px-2" aria-label="Прибрати" onClick={() => setInvites((a) => a.filter((x) => x.id !== p.id))}>×</button></li>)}</ul>}
        <PeoplePicker exclude={[me.id, ...people.map((p) => p.profile?.id), ...invites.map((p) => p.id)]} onPick={(p) => setInvites((a) => [...a, p])} />
        <Field label="Хто ще був (без акаунта)"><input className="field" value={s.companions_text || ''} onChange={set('companions_text')} placeholder="мама, Оля з роботи…" /></Field>
      </Block>

      <Block title="Моє місце">
        <div className="grid grid-cols-3 gap-3">
          <Field label="Ряд"><input className="field" value={s.seat_row || ''} onChange={set('seat_row')} /></Field>
          <Field label="Місце"><input className="field" value={s.seat_number || ''} onChange={set('seat_number')} /></Field>
          <Field label="Ціна, грн"><input className="field" inputMode="decimal" value={s.price ?? ''} onChange={set('price')} /></Field>
        </div>
      </Block>

      <Block title="Фото" hint="Квиток, програмка, наш образ на вечір.">
        <div className="flex flex-wrap gap-4">
          {photos.map((p) => <PhotoThumb key={p.id} src={p.url} label={PHOTO_KINDS.find((k) => k.id === p.kind)?.label} onRemove={() => setRemoved((r) => [...r, p.id])} />)}
          {newPhotos.map((p, i) => <PhotoThumb key={i} src={p.preview} label={PHOTO_KINDS.find((k) => k.id === p.kind)?.label} onRemove={() => setNewPhotos((a) => a.filter((_, j) => j !== i))} />)}
        </div>
        <div className="flex gap-2 flex-wrap mt-2">
          {PHOTO_KINDS.map((k) => (
            <label key={k.id} className="btn btn-ghost cursor-pointer">+ {k.label}<input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => { const fs = [...(e.target.files || [])]; setNewPhotos((a) => [...a, ...fs.map((file) => ({ file, kind: k.id, preview: URL.createObjectURL(file) }))]); e.target.value = '' }} /></label>
          ))}
        </div>
      </Block>

      {err && <p className="text-terra text-center mt-4">{err}</p>}
      <div className="sticky bottom-[88px] md:bottom-4 z-30 mt-6 flex gap-3 justify-center glass rounded-full py-2.5 px-3 w-fit mx-auto">
        <button className="btn btn-primary min-w-[160px]" disabled={busy}>{busy ? 'Зберігаю…' : 'Зберегти'}</button>
        <button type="button" className="btn btn-ghost" onClick={() => history.back()}>Скасувати</button>
      </div>
    </form>
  )
}

function Block({ title, hint, children }) {
  return (
    <section className="mt-8">
      <h2 className="font-script text-[38px] text-terra leading-none">{title}</h2>
      {hint && <p className="text-[16px] italic text-ink/65 mt-1">{hint}</p>}
      <div className="mt-2 space-y-3 paper clip p-4 sm:p-5">{children}</div>
    </section>
  )
}
function Field({ label, children }) {
  return <label className="block"><span className="block smallcaps text-[15px] text-sage-deep mb-1">{label}</span>{children}</label>
}
function PhotoThumb({ src, label, onRemove }) {
  return (
    <div className="polaroid w-[120px] !pb-7">
      <img src={src} alt="" className="w-full aspect-square object-cover" />
      <span className="absolute bottom-0.5 left-2 font-script text-[20px]">{label}</span>
      <button type="button" onClick={onRemove} className="absolute -right-2 -top-2 w-8 h-8 rounded-full bg-velvet text-paper-light text-lg leading-none" aria-label="Прибрати фото">×</button>
    </div>
  )
}

export function TagInput({ value, onChange, suggestions = [], placeholder }) {
  const [t, setT] = useState('')
  const listId = useRef('dl-' + Math.random().toString(36).slice(2)).current
  const add = () => { const v = t.trim().replace(/,$/, ''); if (v && !value.includes(v)) onChange([...value, v]); setT('') }
  return (
    <div>
      <div className="flex flex-wrap gap-1.5 mb-2">{value.map((a) => <span key={a} className="chip on !min-h-0 !py-1">{a}<button type="button" onClick={() => onChange(value.filter((x) => x !== a))} aria-label={`Прибрати ${a}`} className="text-lg leading-none">×</button></span>)}</div>
      <div className="flex gap-2">
        <input className="field flex-1" list={listId} value={t} placeholder={placeholder} onChange={(e) => setT(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); add() } }} />
        <button type="button" className="btn btn-ghost" onClick={add}>Додати</button>
      </div>
      <datalist id={listId}>{suggestions.filter((x) => !value.includes(x)).map((x) => <option key={x} value={x} />)}</datalist>
    </div>
  )
}

function TheatrePicker({ value, onChange }) {
  const { theatres, thMap, reload } = useData()
  const [q, setQ] = useState(thMap[value]?.name || '')
  const [open, setOpen] = useState(false)
  const [adding, setAdding] = useState(null)
  const matches = useMemo(() => theatres.filter((t) => t.name.toLowerCase().includes(q.trim().toLowerCase())).slice(0, 8), [q, theatres])
  const pick = (t) => { onChange(t.id, t); setQ(t.name); setOpen(false) }
  const exact = theatres.some((t) => t.name.toLowerCase() === q.trim().toLowerCase())
  const saveNew = async () => {
    if (!adding.name.trim()) return
    const t = { ...adding, lat: adding.lat ? +adding.lat : null, lng: adding.lng ? +adding.lng : null }
    const id = await api.saveTheatre(t); await reload(); onChange(id, t); setQ(t.name); setAdding(null)
  }
  if (adding) return (
    <div className="border border-gold/50 p-3 space-y-2 bg-paper-light">
      <div className="font-script text-[28px] text-terra leading-none">Новий театр</div>
      <input className="field" placeholder="Назва" value={adding.name} onChange={(e) => setAdding({ ...adding, name: e.target.value })} />
      <div className="grid grid-cols-2 gap-2"><input className="field" placeholder="Місто" value={adding.city} onChange={(e) => setAdding({ ...adding, city: e.target.value })} /><input className="field" placeholder="Адреса" value={adding.address} onChange={(e) => setAdding({ ...adding, address: e.target.value })} /></div>
      <input className="field" placeholder="Сайт" value={adding.website} onChange={(e) => setAdding({ ...adding, website: e.target.value })} />
      <div className="grid grid-cols-2 gap-2"><input className="field" inputMode="decimal" placeholder="Широта (50.45)" value={adding.lat} onChange={(e) => setAdding({ ...adding, lat: e.target.value })} /><input className="field" inputMode="decimal" placeholder="Довгота (30.52)" value={adding.lng} onChange={(e) => setAdding({ ...adding, lng: e.target.value })} /></div>
      <div className="flex gap-2"><button type="button" className="btn btn-primary" onClick={saveNew}>Додати театр</button><button type="button" className="btn btn-ghost" onClick={() => setAdding(null)}>Скасувати</button></div>
    </div>
  )
  return (
    <div className="relative">
      <input className="field" value={q} role="combobox" aria-expanded={open} aria-autocomplete="list" placeholder="Почніть вводити назву"
        onChange={(e) => { setQ(e.target.value); setOpen(true); if (!e.target.value) onChange('', null) }} onFocus={() => setOpen(true)} onBlur={() => setTimeout(() => setOpen(false), 180)} />
      {open && (
        <ul className="absolute z-30 left-0 right-0 mt-1 bg-paper-light border border-gold/60 shadow-xl max-h-72 overflow-auto" role="listbox">
          {matches.map((t) => <li key={t.id}><button type="button" className="w-full text-left px-3 py-2.5 hover:bg-paper-dark" onMouseDown={(e) => e.preventDefault()} onClick={() => pick(t)}><span className="smallcaps text-[17px]">{t.name}</span><span className="block text-[14px] text-ink/60">{[t.city, t.address].filter(Boolean).join(', ')}</span></button></li>)}
          {q.trim() && !exact && <li><button type="button" className="w-full text-left px-3 py-2.5 text-velvet italic border-t border-gold/40" onMouseDown={(e) => e.preventDefault()} onClick={() => setAdding({ name: q.trim(), city: '', address: '', website: '', lat: '', lng: '' })}>+ Додати театр «{q.trim()}»</button></li>}
        </ul>
      )}
    </div>
  )
}

/* Пошук людей за ніком */
export function PeoplePicker({ exclude = [], onPick, label = 'Додати компаньйона' }) {
  const [q, setQ] = useState('')
  const [res, setRes] = useState([])
  const t = useRef(0)
  const search = (v) => { setQ(v); clearTimeout(t.current); t.current = setTimeout(async () => setRes(v.trim().length > 1 ? await api.searchProfiles(v) : []), 250) }
  const list = res.filter((p) => !exclude.includes(p.id))
  return (
    <div>
      <span className="block smallcaps text-[15px] text-sage-deep mb-1">{label}</span>
      <input className="field" value={q} onChange={(e) => search(e.target.value)} placeholder="@нік або імʼя" autoCapitalize="off" autoCorrect="off" />
      {q.trim().length > 1 && (
        <ul className="mt-1 border border-gold/50 bg-paper-light divide-y divide-gold/20">
          {list.map((p) => <li key={p.id}><button type="button" className="w-full flex items-center gap-2 px-3 py-2 text-left hover:bg-paper-dark" onClick={() => { onPick(p); setQ(''); setRes([]) }}><Avatar p={p} size={30} /><span>{nameOf(p)}</span><span className="text-ink/50 text-[15px]">@{p.username}</span>{p.city && <span className="ml-auto text-[14px] italic text-ink/50">{p.city}</span>}</button></li>)}
          {!list.length && <li className="px-3 py-2 italic text-ink/60">Нікого не знайдено. Якщо людини ще немає в щоденнику, впишіть її нижче.</li>}
        </ul>
      )}
    </div>
  )
}

// поля з афіші спільноти поверх порожньої форми (власні нотатки не чіпаємо)
function fromCatalog(base, c) {
  if (!c) return base
  const keys = ['title', 'theatre_id', 'stage', 'city', 'starts_at', 'url', 'poster_url', 'director', 'playwright', 'actors', 'genres', 'duration', 'description', 'status']
  const out = { ...base }
  for (const k of keys) if (c[k] != null && c[k] !== '' && !(Array.isArray(c[k]) && !c[k].length)) out[k] = c[k]
  return out
}

/* Підказки з афіші спільноти під назвою: обрали — і театр, склад, опис і дата вже заповнені */
function CatalogSuggest({ q, onPick }) {
  const { thMap } = useData()
  const [list, setList] = React.useState([])
  const [hide, setHide] = React.useState('')
  React.useEffect(() => {
    if (q.trim().length < 2 || hide === q) { setList([]); return }
    let live = true
    const t = setTimeout(() => api.catalog(q, 6).then((l) => live && setList(l.filter((c) => c.title.toLowerCase() !== q.trim().toLowerCase() || l.length > 1))).catch(() => {}), 250)
    return () => { live = false; clearTimeout(t) }
  }, [q, hide])
  if (!list.length) return null
  return (
    <div className="catalog-suggest" role="listbox" aria-label="З афіші спільноти">
      <div className="ui-label px-3 pt-2">✦ З афіш театрів і спільноти</div>
      {list.map((c) => (
        <div key={c.title + c.theatre_id} className="px-3 py-2 border-t border-rose/40 first-of-type:border-0">
          <button type="button" className="text-left w-full" onClick={() => { onPick(c, c.dates[0]); setHide(c.title); setList([]) }}>
            <span className="font-display text-velvet text-[18px] leading-tight block">{c.title}</span>
            <span className="ui-hint block">{[thMap[c.theatre_id]?.name, c.playwright, c.actors?.length ? `склад: ${c.actors.length}` : '', c.dates.length ? `${c.dates.length} ${c.dates.length === 1 ? 'дата' : c.dates.length < 5 ? 'дати' : 'дат'}` : ''].filter(Boolean).join(' · ')}</span>
          </button>
          {c.dates.length > 1 && <div className="flex gap-1.5 flex-wrap mt-1.5">{c.dates.slice(0, 5).map((d) => <button type="button" key={d} className="chip !min-h-[30px] !px-2.5 !text-[12.5px]" onClick={() => { onPick(c, d); setHide(c.title); setList([]) }}>{new Date(d).toLocaleDateString('uk-UA', { day: 'numeric', month: 'short' })}, {new Date(d).toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit' })}</button>)}</div>}
        </div>
      ))}
    </div>
  )
}

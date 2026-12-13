import React, { useState } from 'react'
import { useData } from '../App.jsx'
import { api } from '../lib/store.js'
import { PHOTO_KINDS } from '../lib/constants.js'
import { Frame, Poster, Stars, Rule, EmptyStage, fmtRating } from '../components/Ornaments.jsx'
import { StatusBadge, Avatar, nameOf } from '../components/ShowBits.jsx'
import Ticket from '../components/Ticket.jsx'
import RateCard from '../components/RateCard.jsx'
import { TogetherHint } from '../components/Together.jsx'
import { ShareTicket } from '../components/ShareTicket.jsx'
import { PeoplePicker } from './ShowForm.jsx'
import Playbill, { isShowDay } from '../components/Playbill.jsx'
import { fmtDate, fmtTime, WEEKDAYS, tiltFor, go, useReveal, googleCalUrl, showEnd } from '../lib/util.js'

export default function ShowPage({ id }) {
  const { items } = useData()
  const item = items.find((x) => x.id === id)
  if (!item) return <EmptyStage title="Вистави не знайдено" text="Можливо, її прибрали зі щоденника." action={<a className="btn btn-ghost" href="#shows">До афіші</a>} />
  return <div className="max-w-6xl mx-auto px-4 pt-6"><a href="#shows" className="smallcaps text-[16px] text-sage-deep">← до афіші</a><ShowDetail item={item} /></div>
}

/* Розворот програмки. owner — чий це запис (для чужого профілю), readOnly — без редагування */
export function ShowDetail({ item: s, owner, readOnly = false }) {
  const { thMap, me, reload, calendar = {} } = useData()
  const [ask, setAsk] = useState(false)
  const [zoom, setZoom] = useState(null)
  const ref = useReveal()
  const th = thMap[s.theatre_id]
  const author = owner || me
  const accepted = (s.people || []).filter((p) => p.entry.invite_state !== 'pending')
  const pending = (s.people || []).filter((p) => p.entry.invite_state === 'pending')
  const del = async () => { await api.removeFromDiary(s.id); await reload(); go('shows') }
  const e = s.entry
  const creator = s.created_by === me.id ? me : (s.people || []).find((p) => p.profile?.id === s.created_by)?.profile
  const facts = [
    ['Де', [th?.name, s.stage, s.city || th?.city].filter(Boolean).join(', ')],
    ['Коли', s.starts_at ? `${WEEKDAYS[new Date(s.starts_at).getDay()]}, ${fmtDate(s.starts_at)}, ${fmtTime(s.starts_at)}` : 'ще не визначено'],
    ['Тривалість', s.duration],
    !readOnly && ['Місце', [e.seat_row && `ряд ${e.seat_row}`, e.seat_number && `місце ${e.seat_number}`].filter(Boolean).join(', ')],
    !readOnly && ['Квиток', e.price ? `${e.price} грн` : ''],
  ].filter((x) => x && x[1])
  const reviews = [[author, e], ...accepted.map((p) => [p.profile, p.entry])]
  const photos = s.photos || []

  return (
    <article ref={ref} className="reveal">
      <div className="paper clip corners mt-3 relative">
        <div className="hidden lg:block absolute top-0 bottom-0 left-[38%] w-8 -ml-4 pointer-events-none" style={{ background: 'linear-gradient(90deg,transparent,rgba(43,34,53,.10),transparent)' }} />
        <div className="grid lg:grid-cols-[38%_62%]">
          <div className="p-5 sm:p-8">
            {!readOnly && isShowDay(s) && <div className="max-w-[420px] mx-auto mb-8"><Playbill show={s} theatre={th} /></div>}
            <Frame className="max-w-[min(62vw,340px)] mx-auto rotate-[-1.5deg]" innerClass="aspect-[2/3]"><Poster show={s} theatre={th?.name} /></Frame>
            {!readOnly && e.status !== 'wish' && s.starts_at && (
              <div className="max-w-[380px] mx-auto mt-8">
                <div className="font-script text-terra text-[30px] leading-none text-center mb-3" style={{ transform: 'rotate(-3deg)' }}>{e.status === 'seen' ? 'квиток на памʼять' : 'ваш квиток'}</div>
                <Ticket show={s} theatre={th?.name} used={e.status === 'seen'} style={{ transform: 'rotate(1.2deg)' }} />
                <div className="text-center mt-6"><ShareTicket show={s} theatre={th?.name} user={me} /></div>
                {e.status === 'planned' && new Date(s.starts_at) > Date.now() && (
                  <div className="text-center mt-3">
                    {calendar.connected
                      ? <p className="italic text-sage-deep">✓ Вже у вашому Google Календарі</p>
                      : <a className="btn btn-ghost" href={googleCalUrl(s, th)} target="_blank" rel="noopener noreferrer">Додати в Google Календар</a>}
                  </div>
                )}
              </div>
            )}
            <dl className="mt-7 space-y-2 max-w-[340px] mx-auto">
              {facts.map(([k, v]) => <div key={k} className="grid grid-cols-[96px_minmax(0,1fr)] gap-2"><dt className="font-script text-[26px] text-terra leading-none">{k}</dt><dd className="text-[17px] leading-snug">{v}</dd></div>)}
            </dl>
            {(accepted.length > 0 || e.companions_text) && (
              <div className="max-w-[340px] mx-auto mt-4">
                <div className="font-script text-[26px] text-terra leading-none">Разом із</div>
                <ul className="mt-2 space-y-1.5">
                  {accepted.map(({ profile }) => <li key={profile.id}><a href={`#u-${profile.username}`} className="flex items-center gap-2"><Avatar p={profile} size={30} /><span>{nameOf(profile)}</span><span className="text-ink/50 text-[15px]">@{profile.username}</span></a></li>)}
                  {e.companions_text && <li className="italic text-ink/75">{e.companions_text}</li>}
                </ul>
              </div>
            )}
            {!readOnly && <AddCompanion item={s} />}
            {!readOnly && pending.length > 0 && <p className="max-w-[340px] mx-auto mt-3 text-[15px] italic text-ink/60">Чекають підтвердження: {pending.map((p) => '@' + p.profile?.username).join(', ')}</p>}
            {s.url && <div className="text-center mt-5"><a className="btn btn-ghost" href={s.url} target="_blank" rel="noopener noreferrer">Сторінка на сайті театру ↗</a></div>}
          </div>
          <div className="p-5 sm:p-8 lg:border-l border-gold/30">
            <div className="flex items-center gap-2 flex-wrap"><StatusBadge status={e.status} />{(s.genres || []).map((g) => <span key={g} className="chip !min-h-0 !py-0.5 !text-[15px]">{g}</span>)}</div>
            <div className="font-script text-terra text-[30px] leading-none mt-4" style={{ transform: 'rotate(-2deg)', transformOrigin: 'left' }}>програмка вечора</div>
            <h1 className="font-display uppercase text-velvet text-[clamp(42px,11vw,76px)] leading-[.92] mt-1 [text-wrap:balance]">{s.title}</h1>
            {s.playwright && <div className="font-old italic text-[19px] text-ink/75 mt-2">Автор п’єси — {s.playwright}</div>}
            <Rule className="my-5" />
            {!readOnly && (e.status === 'seen' || (showEnd(s) && showEnd(s) < Date.now())) && e.status !== 'wish' && (
              <div className="mb-6"><RateCard key={e.id + (e.rating || 0)} item={s} /></div>
            )}
            {!readOnly && <TogetherHint item={s} />}
            <div className="lg:columns-2 gap-8 [column-rule:1px_solid_rgba(201,162,74,.35)]">
              <section className="break-inside-avoid mb-6">
                <h2 className="font-script text-[38px] text-terra leading-none">Враження</h2>
                {reviews.map(([p, r]) => (
                  <div key={p?.id} className="mt-3 break-inside-avoid">
                    <div className="flex items-center gap-2 flex-wrap"><Avatar p={p} size={26} /><span className="smallcaps text-[17px]">{p?.id === me.id ? 'Мої' : nameOf(p)}</span>{r?.rating ? <><b className="font-display text-terra text-[24px] leading-none">{fmtRating(r.rating)}</b><Stars value={r.rating} size={16} /></> : <span className="italic text-ink/50 text-[15px]">без оцінки</span>}</div>
                    {r?.review ? <p className="just dropcap mt-1 text-[18px]">{r.review}</p> : null}
                  </div>
                ))}
              </section>
              {[e, ...accepted.map((p) => p.entry)].some((x) => x.quote) && (
                <section className="break-inside-avoid mb-6">
                  <h2 className="font-script text-[38px] text-terra leading-none">Цитата вечора</h2>
                  {[e, ...accepted.map((p) => p.entry)].filter((x) => x.quote).map((x, i) => <blockquote key={i} className="relative mt-3 pl-6 italic text-[21px] leading-snug text-ink/85"><span className="absolute left-0 -top-3 font-display text-[54px] text-gold leading-none" aria-hidden="true">«</span>{x.quote}»</blockquote>)}
                </section>
              )}
              <section className="break-inside-avoid mb-6">
                <h2 className="font-script text-[38px] text-terra leading-none">Склад</h2>
                <dl className="mt-1 text-[17px]">
                  {s.director && <><dt className="smallcaps text-[15px] text-sage-deep mt-2">Режисер</dt><dd>{s.director}</dd></>}
                  {s.playwright && <><dt className="smallcaps text-[15px] text-sage-deep mt-2">Автор п’єси</dt><dd>{s.playwright}</dd></>}
                  {s.actors?.length > 0 && <><dt className="smallcaps text-[15px] text-sage-deep mt-2">Актори</dt><dd className="flex flex-wrap gap-1.5 mt-1">{s.actors.map((a) => <span key={a} className="chip !min-h-0 !py-0.5">{a}</span>)}</dd></>}
                  {!s.director && !s.playwright && !s.actors?.length && <dd className="italic text-ink/50">Склад ще не записано.</dd>}
                </dl>
              </section>
              {s.description && <section className="break-inside-avoid mb-6"><h2 className="font-script text-[38px] text-terra leading-none">Про виставу</h2><p className="just text-[17px]">{s.description}</p></section>}
            </div>
          </div>
        </div>
      </div>

      {photos.length > 0 && (
        <section className="mt-10">
          <h2 className="font-script text-[40px] text-terra text-center">Памʼятні дрібниці</h2>
          <div className="mt-6 flex flex-wrap justify-center gap-7">
            {photos.map((p) => (
              <button key={p.id} className="polaroid tilt w-[44vw] max-w-[220px]" style={{ transform: `rotate(${tiltFor(p.id, 5)}deg)` }} onClick={() => setZoom(p)}>
                <div className="aspect-square overflow-hidden bg-paper-dark"><img src={p.url} alt={PHOTO_KINDS.find((k) => k.id === p.kind)?.label || 'Фото'} className="w-full h-full object-cover" /></div>
                <span className="absolute bottom-1 inset-x-0 text-center font-script text-[24px] text-ink/80">{PHOTO_KINDS.find((k) => k.id === p.kind)?.label}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {!readOnly && s.created_by !== me.id && (
        <p className="ui-hint text-center mt-10">Назву, дату, театр і склад змінює той, хто додав виставу{creator ? <> — {nameOf(creator)}</> : null}.</p>
      )}
      {!readOnly && (
        <div className="flex gap-3 justify-center mt-4 flex-wrap">
          <a className="btn btn-primary" href={`#edit-${s.id}`}>{s.created_by === me.id ? 'Редагувати виставу' : 'Моє місце, нотатки й фото'}</a>
          {!ask ? <button className="btn btn-ghost" onClick={() => setAsk(true)}>Прибрати зі щоденника</button> : (
            <span className="flex items-center gap-2 flex-wrap justify-center"><span className="italic">Прибрати з мого щоденника?</span><button className="btn bg-terra text-paper-light" onClick={del}>Так</button><button className="btn btn-ghost" onClick={() => setAsk(false)}>Ні</button></span>
          )}
        </div>
      )}

      {zoom && (
        <div className="fixed inset-0 z-50 bg-black/80 grid place-items-center p-4" onClick={() => setZoom(null)} role="dialog" aria-label="Перегляд фото">
          <img src={zoom.url} alt="" className="max-h-[85vh] max-w-full border-[10px] border-[#fbf9f2] shadow-2xl" />
        </div>
      )}
    </article>
  )
}

/* «+ компаньйон» прямо на сторінці вистави: друзі одним дотиком або пошук за ніком */
function AddCompanion({ item: s }) {
  const { me, friends, reload } = useData()
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState('')
  const [done, setDone] = useState('')
  const taken = [me.id, ...(s.people || []).map((p) => p.profile?.id)]
  const quick = (friends?.friends || []).filter((f) => !taken.includes(f.id))
  const past = s.entry.status === 'seen' || (s.starts_at && new Date(s.starts_at) < Date.now())
  const add = async (p) => {
    setBusy(p.id)
    try { await api.addCompanions(s.id, [p.id]); await reload(); setDone(past ? `${nameOf(p)} тепер у цьому вечорі` : `${nameOf(p)} отримає запрошення`) }
    catch (x) { setDone(x.message) }
    setBusy('')
  }
  return (
    <div className="max-w-[340px] mx-auto mt-4">
      {!open ? (
        <button className="btn btn-ghost w-full" onClick={() => { setOpen(true); setDone('') }}>＋ Додати компаньйона</button>
      ) : (
        <div className="paper clip p-4">
          <div className="font-script text-[26px] text-terra leading-none">З ким ви {past ? 'були' : 'йдете'}?</div>
          {quick.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              {quick.map((f) => <button key={f.id} disabled={!!busy} onClick={() => add(f)} className="chip !pl-1 gap-1.5"><Avatar p={f} size={26} />{nameOf(f)}{busy === f.id && '…'}</button>)}
            </div>
          )}
          <div className="mt-3"><PeoplePicker exclude={taken} onPick={add} label={quick.length ? 'Або знайдіть за ніком' : 'Знайдіть за ніком'} /></div>
          {done && <p className="italic text-sage mt-2">✓ {done}</p>}
          <button className="ui-link mt-3" onClick={() => setOpen(false)}>Готово</button>
        </div>
      )}
    </div>
  )
}

import VoiceReview from './VoiceReview.jsx'
import React, { useState } from 'react'
import { useData } from '../App.jsx'
import { api } from '../lib/store.js'
import { StarInput, Stars, Poster, fmtRating } from './Ornaments.jsx'
import { fmtDate } from '../lib/util.js'

/*
  Оцінка вистави окремо від редагування.
  compact — швидка картка на головній: торкнулися зірки — оцінка збережена,
  вистава позначена «Переглянуто» (і в компаньйонів теж).
*/
export default function RateCard({ item, compact = false }) {
  const { reload, thMap } = useData()
  const e = item.entry
  const [rating, setRating] = useState(e.rating || 0)
  const [review, setReview] = useState(e.review || '')
  const [quote, setQuote] = useState(e.quote || '')
  const [open, setOpen] = useState(!e.rating)
  const [state, setState] = useState('')
  const save = async (patch) => {
    setState('saving')
    try {
      await api.updateEntry(e.id, { status: 'seen', ...patch }); setState('saved')
      // на головній картка ще кілька секунд показує «Дякую», потім зникає
      if (compact) setTimeout(reload, 2600); else { await reload(); setOpen(false) }
    } catch (x) { setState(x.message) }
  }
  const th = thMap[item.theatre_id]

  if (compact) return (
    <div className="rate-card">
      <a href={`#show-${item.id}`} className="w-[64px] shrink-0 aspect-[2/3] rounded-lg overflow-hidden block shadow-md"><Poster show={item} small /></a>
      <div className="min-w-0 flex-1">
        <a href={`#show-${item.id}`} className="font-display uppercase text-velvet text-[22px] leading-none block truncate">{item.title}</a>
        <div className="ui-label mt-1 truncate">{[fmtDate(item.starts_at), th?.name].filter(Boolean).join(' · ')}</div>
        {state === 'saved'
          ? <p className="mt-2 text-sage-deep">Дякую! <a className="underline text-velvet" href={`#show-${item.id}`}>Написати враження →</a></p>
          : <div className="mt-1.5 flex items-center gap-2 flex-wrap">
              <StarInput compact value={rating} onChange={(n) => { setRating(n); if (n) save({ rating: n }) }} />
            </div>}
        {!state && <button className="ui-link mt-1" onClick={() => save({ status: 'wish' })}>Не вдалося піти — повернути у «Хочу піти»</button>}
        {state && state !== 'saved' && state !== 'saving' && <p className="text-terra mt-1">{state}</p>}
      </div>
    </div>
  )

  if (!open) return (
    <div className="flex items-center gap-3 flex-wrap">
      <span className="ui-label">Моя оцінка</span><b className="font-display text-terra text-[26px] leading-none">{fmtRating(e.rating)}</b><Stars value={e.rating} size={18} />
      <button className="btn btn-ghost btn-sm" onClick={() => setOpen(true)}>Змінити</button>
    </div>
  )

  return (
    <div className="rate-panel">
      <div className="font-script text-terra text-[34px] leading-none">{e.rating ? 'Змінити оцінку' : 'Як вам вистава?'}</div>
      <div className="mt-3"><StarInput value={rating} onChange={setRating} /></div>
      <textarea className="field mt-3 min-h-[110px]" value={review} onChange={(x) => setReview(x.target.value)} placeholder="Що запамʼяталося, що зачепило…" aria-label="Моя рецензія" />
      <VoiceReview value={review} onChange={setReview} title={item?.title} onQuote={(q) => !quote && setQuote(q)} />
      <textarea className="field mt-2 min-h-[56px] italic" value={quote} onChange={(x) => setQuote(x.target.value)} placeholder="Цитата вечора" aria-label="Цитата вечора" />
      <div className="flex gap-2 mt-3 flex-wrap items-center">
        <button className="btn btn-primary" disabled={!rating || state === 'saving'} onClick={() => save({ rating, review, quote })}>{state === 'saving' ? 'Зберігаю…' : 'Зберегти оцінку'}</button>
        {e.rating ? <button className="btn btn-ghost" onClick={() => setOpen(false)}>Скасувати</button> : null}
        {state && !['saved', 'saving'].includes(state) && <span className="text-terra">{state}</span>}
      </div>
      <p className="ui-hint mt-2">Вистава стане «Переглянутою» — і у ваших компаньйонів теж. Оцінка й рецензія в кожного свої.</p>
    </div>
  )
}

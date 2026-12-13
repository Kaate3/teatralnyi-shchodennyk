import React, { useEffect, useState } from 'react'
import { useData } from '../App.jsx'
import { api } from '../lib/store.js'
import { Heading, Rule, Frame, Poster, EmptyStage, fmtRating } from '../components/Ornaments.jsx'
import { Avatar, nameOf, StatusBadge } from '../components/ShowBits.jsx'
import { PeoplePicker } from './ShowForm.jsx'
import { fmtDate, go, tiltFor } from '../lib/util.js'

export default function Friends() {
  const { friends, me, thMap, reload } = useData()
  const [feed, setFeed] = useState(null)
  useEffect(() => { api.friendsFeed().then(setFeed).catch(() => setFeed([])) }, [friends.friends.length])
  const act = (fn) => async (id) => { await fn(id); await reload() }
  return (
    <div className="max-w-3xl mx-auto px-5 pt-8">
      <Heading script="Мої" title="Друзі" />
      <p className="text-center italic text-ink/70 mt-2">Друзів можна позначати компаньйонами на виставах і бачити їхні щоденники.</p>
      <div className="mt-6 paper clip p-4"><PeoplePicker label="Знайти людину за ніком" exclude={[me.id]} onPick={(p) => go(`u-${p.username}`)} /></div>

      {friends.incoming.length > 0 && (
        <section className="mt-8">
          <h2 className="font-script text-terra text-[34px] leading-none">Хочуть дружити</h2>
          <ul className="mt-3 space-y-2">{friends.incoming.map((p) => (
            <li key={p.id} className="flex items-center gap-2 flex-wrap"><a href={`#u-${p.username}`} className="flex items-center gap-2"><Avatar p={p} size={40} /><span>{nameOf(p)}</span><span className="text-ink/50 text-[15px]">@{p.username}</span></a>
              <span className="ml-auto flex gap-2"><button className="btn btn-primary !min-h-[40px]" onClick={() => act(api.acceptFriend)(p.id)}>Прийняти</button><button className="btn btn-ghost !min-h-[40px]" onClick={() => act(api.removeFriend)(p.id)}>Ні</button></span></li>
          ))}</ul>
        </section>
      )}

      <section className="mt-8">
        <h2 className="font-script text-terra text-[34px] leading-none">Друзі · {friends.friends.length}</h2>
        {!friends.friends.length ? <p className="italic text-ink/70 mt-2">Поки нікого. Знайдіть людину за ніком і надішліть запит.</p> : (
          <ul className="mt-3 grid grid-cols-1 min-[480px]:grid-cols-2 gap-3">{friends.friends.map((p) => (
            <li key={p.id}><a href={`#u-${p.username}`} className="flex items-center gap-3 paper clip p-3"><Avatar p={p} size={48} /><span className="min-w-0"><span className="block truncate">{nameOf(p)}</span><span className="block text-ink/55 text-[15px] truncate">@{p.username}{p.city ? ` · ${p.city}` : ''}</span></span></a></li>
          ))}</ul>
        )}
        {friends.outgoing.length > 0 && <p className="mt-3 italic text-[15px] text-ink/60">Очікують відповіді: {friends.outgoing.map((p) => '@' + p.username).join(', ')}</p>}
      </section>

      <Rule className="my-10" />
      <Heading script="Що дивилися" title="Друзі" />
      {feed === null ? <p className="text-center italic mt-4">Завантажую…</p> : !feed.length ? <EmptyStage title="Тиша в залі" text="Коли друзі додаватимуть вистави, вони зʼявлятимуться тут." /> : (
        <ul className="mt-8 space-y-5">
          {feed.map((it) => (
            <li key={it.entry.id}>
              <a href={`#u-${it.owner.username}`} className="grid grid-cols-[72px_minmax(0,1fr)] gap-4 items-start">
                <Frame innerClass="aspect-[2/3]" style={{ transform: `rotate(${tiltFor(it.entry.id, 3)}deg)` }}><Poster show={it} small /></Frame>
                <div>
                  <div className="flex items-center gap-2"><Avatar p={it.owner} size={24} /><span className="italic">{nameOf(it.owner)}</span></div>
                  <div className="font-old uppercase text-velvet text-[19px] leading-tight mt-1">{it.title}</div>
                  <div className="text-[15px] text-ink/70">{[thMap[it.theatre_id]?.name, it.starts_at && fmtDate(it.starts_at)].filter(Boolean).join(' · ')}</div>
                  <div className="mt-1 flex items-center gap-2">{it.entry.status === 'seen' && it.entry.rating ? <span className="font-old text-terra">оцінка {fmtRating(it.entry.rating)}</span> : <StatusBadge status={it.entry.status} />}</div>
                </div>
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

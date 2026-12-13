import React, { useEffect, useState } from 'react'
import { useData } from '../App.jsx'
import { api } from '../lib/store.js'
import { Heading, Rule, EmptyStage } from '../components/Ornaments.jsx'
import { nameOf } from '../components/ShowBits.jsx'
import { Portrait } from './Cabinet.jsx'
import { DiaryViews } from './Shows.jsx'
import { ShowDetail } from './ShowPage.jsx'
import MonthCounter from '../components/MonthCounter.jsx'
import { stats } from '../lib/stats.js'
import PeopleStats from '../components/PeopleStats.jsx'
import { plural } from '../lib/util.js'

/* Публічна сторінка щоденника людини: #u-нік */
export default function Profile({ username }) {
  const { me, items: mine, friends, reload } = useData()
  const [p, setP] = useState(undefined)
  const [items, setItems] = useState(undefined)
  const [view, setView] = useState('wall')
  const [open, setOpen] = useState(null)
  useEffect(() => {
    let live = true
    api.profileByUsername(username).then(async (pr) => {
      if (!live) return; setP(pr)
      if (pr) { const d = await api.diary(pr.id); if (live) setItems(d) }
    })
    return () => { live = false }
  }, [username, friends])
  if (p === undefined) return <p className="text-center italic mt-16">Відкриваю щоденник…</p>
  if (!p) return <EmptyStage title="Такого ніка немає" text={`Користувача @${username} не знайдено.`} action={<a href="#friends" className="btn btn-ghost">До пошуку</a>} />

  const isMe = p.id === me.id
  const rel = isMe ? 'me' : friends.friends.some((f) => f.id === p.id) ? 'friend' : friends.incoming.some((f) => f.id === p.id) ? 'incoming' : friends.outgoing.some((f) => f.id === p.id) ? 'outgoing' : 'none'
  const act = (fn) => async () => { await fn(p.id); await reload() }
  const year = new Date().getFullYear()
  const st = items ? stats(items, year) : null
  const all = items ? stats(items) : null

  // збіг смаків: вистави, які оцінили обоє
  const shared = items && !isMe ? items.filter((i) => i.entry.rating && mine.find((m) => m.id === i.id)?.entry.rating) : []
  const close = shared.filter((i) => Math.abs(i.entry.rating - mine.find((m) => m.id === i.id).entry.rating) <= 1).length
  const match = shared.length ? Math.round((close / shared.length) * 100) : null

  return (
    <div className="max-w-6xl mx-auto px-4 pt-8 pb-6">
      <section className="flex flex-col sm:flex-row items-center gap-6 sm:gap-10 max-w-3xl mx-auto">
        <Portrait p={p} className="w-36 h-44" />
        <div className="text-center sm:text-left">
          <div className="font-script text-terra text-[34px] leading-none" style={{ transform: 'rotate(-3deg)' }}>Театральний щоденник</div>
          <h1 className="font-display uppercase text-velvet text-[clamp(44px,13vw,84px)] leading-[.9] [overflow-wrap:anywhere]">{nameOf(p)}</h1>
          <div className="smallcaps text-[16px] tracking-[.12em] text-ink/70 mt-1">@{p.username}{p.city ? ` · ${p.city}` : ''}</div>
          {p.bio && <p className="italic mt-2 max-w-sm">{p.bio}</p>}
          <div className="mt-4 flex gap-2 justify-center sm:justify-start flex-wrap">
            {rel === 'me' && <a href="#cabinet" className="btn btn-ghost">Мій кабінет</a>}
            {rel === 'none' && <button className="btn btn-primary" onClick={act(api.requestFriend)}>Додати в друзі</button>}
            {rel === 'outgoing' && <span className="btn btn-ghost pointer-events-none">Запит надіслано</span>}
            {rel === 'incoming' && <button className="btn btn-primary" onClick={act(api.acceptFriend)}>Прийняти запит у друзі</button>}
            {rel === 'friend' && <><span className="btn btn-ghost pointer-events-none">У друзях</span><button className="text-[15px] underline text-ink/60 px-2" onClick={act(api.removeFriend)}>прибрати</button></>}
          </div>
        </div>
      </section>

      {items === null ? (
        <EmptyStage title="Щоденник закритий" text={p.privacy === 'friends' ? 'Цей щоденник бачать лише друзі. Надішліть запит у друзі.' : 'Власник вирішив не показувати свої вистави.'} />
      ) : items === undefined ? <p className="text-center italic mt-10">Гортаю сторінки…</p> : (
        <>
          <Rule className="max-w-3xl mx-auto my-8" />
          <section className="max-w-3xl mx-auto grid grid-cols-3 gap-3 text-center">
            <div><div className="font-old text-velvet text-[44px] leading-none">{all.count}</div><div className="smallcaps text-[14px]">{plural(all.count, 'вистава', 'вистави', 'вистав')} загалом</div></div>
            <div><div className="font-old text-velvet text-[44px] leading-none">{st.count}</div><div className="smallcaps text-[14px]">у {year} році</div></div>
            <div><div className="font-old text-velvet text-[44px] leading-none">{all.avg ? all.avg.toFixed(1) : '—'}</div><div className="smallcaps text-[14px]">середня оцінка</div></div>
          </section>
          {match !== null && <p className="text-center mt-6 text-[18px]"><span className="font-script text-terra text-[30px]">Збіг смаків</span> <b className="font-old text-velvet text-[26px]">{match}%</b> <span className="italic text-ink/70">на {shared.length} {plural(shared.length, 'спільній виставі', 'спільних виставах', 'спільних виставах')}</span></p>}
          <div className="max-w-3xl mx-auto mt-10">
            <Heading script={`${year}`} title="По місяцях" />
            <div className="mt-6"><MonthCounter months={st.months} year={year} onPick={setOpen} /></div>
          </div>
          <PeopleStats items={items} mine={isMe} />
          <div className="mt-10"><DiaryViews items={items} view={view} onView={setView} onOpen={setOpen} /></div>
        </>
      )}

      {open && (
        <div className="fixed inset-0 z-50 bg-black/60 overflow-y-auto" role="dialog" aria-label={open.title} onClick={() => setOpen(null)}>
          <div className="max-w-5xl mx-auto px-3 py-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-end"><button className="btn btn-primary" onClick={() => setOpen(null)}>Закрити</button></div>
            <ShowDetail item={open} owner={p} readOnly />
          </div>
        </div>
      )}
    </div>
  )
}

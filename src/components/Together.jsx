import React, { useEffect, useMemo, useState } from 'react'
import { useData } from '../App.jsx'
import { api } from '../lib/store.js'
import { Poster } from './Ornaments.jsx'
import { Avatar, nameOf } from './ShowBits.jsx'
import { go, fmtDate } from '../lib/util.js'

const norm = (t) => (t || '').toLowerCase().replace(/[«»"'ʼ’`.,!?:;()—–-]/g, ' ').replace(/\s+/g, ' ').trim()

// Вистави з мого «Хочу піти» або заплановані, які друзі теж мають у «Хочу піти»
export function matchTogether(mine, wishes, now = new Date()) {
  const out = []
  for (const it of mine) {
    const st = it.entry.status
    if (!(st === 'wish' || (st === 'planned' && (!it.starts_at || new Date(it.starts_at) > now)))) continue
    const already = new Set((it.people || []).map((p) => p.profile?.id))
    const friends = []
    for (const w of wishes) {
      if (w.id === it.id || !w.owner || already.has(w.owner.id) || friends.some((f) => f.id === w.owner.id)) continue
      if (norm(w.title) === norm(it.title)) friends.push(w.owner)
    }
    if (friends.length) out.push({ item: it, friends })
  }
  return out
}

let cache = null // {at, list}: щоб не питати базу на кожен перехід
export function useFriendsWishes() {
  const { friends } = useData()
  const [list, setList] = useState(cache?.list || [])
  useEffect(() => {
    let live = true
    if (cache && Date.now() - cache.at < 60e3) return
    api.friendsWishes().then((l) => { cache = { at: Date.now(), list: l }; if (live) setList(l) }).catch(() => {})
    return () => { live = false }
  }, [friends])
  return list
}

// Відкрити форму вистави з уже доданими друзями-компаньйонами
export function inviteTogether(item, friends) {
  try { sessionStorage.setItem('td-invite', JSON.stringify({ id: item.id, profiles: friends })) } catch {}
  go(`edit-${item.id}`)
}
export function takeInvites(id) {
  try {
    const v = JSON.parse(sessionStorage.getItem('td-invite') || 'null')
    sessionStorage.removeItem('td-invite')
    return v && v.id === id ? v.profiles || [] : []
  } catch { return [] }
}

const names = (fs) => fs.length === 1 ? nameOf(fs[0]) : fs.slice(0, -1).map(nameOf).join(', ') + ' і ' + nameOf(fs[fs.length - 1])

/* Головна: «Хто хоче піти?» */
export default function Together() {
  const { items, thMap } = useData()
  const wishes = useFriendsWishes()
  const list = useMemo(() => matchTogether(items, wishes), [items, wishes])
  if (!list.length) return null
  return (
    <section className="px-5 sm:px-8 pt-16 max-w-6xl mx-auto">
      <div className="eyebrow">Разом</div>
      <h2 className="ed-title text-[clamp(30px,5vw,46px)] mt-2">Хто хоче піти?</h2>
      <p className="text-[#efe6d8]/60 mt-2 max-w-xl">Друзі мають ці вистави у «Хочу піти». Сходіть разом!</p>
      <ul className="mt-6 grid md:grid-cols-2 gap-4">
        {list.map(({ item, friends }) => (
          <li key={item.entry.id} className="paper clip p-3 sm:p-4 flex gap-3 items-center together-card">
            <a href={`#show-${item.id}`} className="w-14 h-[74px] shrink-0 rounded-md overflow-hidden block"><Poster show={item} small /></a>
            <div className="flex-1 min-w-0">
              <a href={`#show-${item.id}`} className="font-old uppercase text-velvet text-[19px] leading-tight block truncate">{item.title}</a>
              <div className="ui-hint truncate">{[thMap[item.theatre_id]?.name, item.starts_at ? fmtDate(item.starts_at) : item.entry.status === 'wish' ? 'дату ще не обрано' : ''].filter(Boolean).join(' · ')}</div>
              <div className="flex items-center gap-2 mt-1.5">
                <span className="flex -space-x-2">{friends.slice(0, 4).map((f) => <Avatar key={f.id} p={f} size={26} />)}</span>
                <span className="text-[15px] leading-tight"><b className="font-semibold">{names(friends)}</b> {friends.length > 1 ? 'теж хочуть' : 'теж хоче'}</span>
              </div>
            </div>
            <button className="btn btn-primary btn-sm shrink-0" onClick={() => inviteTogether(item, friends)}>Піти разом</button>
          </li>
        ))}
      </ul>
    </section>
  )
}

/* Сторінка вистави: маленька підказка */
export function TogetherHint({ item }) {
  const wishes = useFriendsWishes()
  const m = useMemo(() => matchTogether([item], wishes)[0], [item, wishes])
  if (!m) return null
  return (
    <div className="paper clip p-3 flex items-center gap-3 mb-6">
      <span className="flex -space-x-2">{m.friends.slice(0, 4).map((f) => <Avatar key={f.id} p={f} size={30} />)}</span>
      <span className="flex-1 text-[15px] leading-snug"><b className="font-semibold">{names(m.friends)}</b> {m.friends.length > 1 ? 'теж хочуть' : 'теж хоче'} на цю виставу</span>
      <button className="btn btn-primary btn-sm" onClick={() => inviteTogether(item, m.friends)}>Піти разом</button>
    </div>
  )
}

import React from 'react'
import { useData } from '../App.jsx'
import { passport } from '../lib/medals.js'
import { fmtShort, plural, tiltFor } from '../lib/util.js'
import Medals from '../components/Medals.jsx'

const INK = ['#b2384f', '#2f6b8a', '#6a4a8f', '#2e7a5b', '#9a5a1e']

/* Печатка-штемпель: коло з назвою по колу, дата першого візиту в центрі */
function Stamp({ p, i }) {
  const id = 'st' + i
  const name = (p.theatre.name || '').toUpperCase()
  const color = INK[i % INK.length]
  return (
    <a href={`#show-${p.firstShow.id}`} className="stamp" style={{ '--r': `${tiltFor(p.id, 9)}deg`, color }}>
      <svg viewBox="0 0 200 200" aria-hidden="true">
        <defs><path id={id} d="M100 100 m-74 0 a74 74 0 1 1 148 0 a74 74 0 1 1 -148 0" /></defs>
        <circle cx="100" cy="100" r="94" fill="none" stroke="currentColor" strokeWidth="4" />
        <circle cx="100" cy="100" r="60" fill="none" stroke="currentColor" strokeWidth="1.6" strokeDasharray="3 4" />
        <text fontSize={name.length > 26 ? 12 : 14} fontWeight="700" letterSpacing="2" fill="currentColor" fontFamily="Manrope, sans-serif"><textPath href={`#${id}`} startOffset="50%" textAnchor="middle">{name} ✦ {p.theatre.city || ''}</textPath></text>
        <text x="100" y="92" textAnchor="middle" fontSize="11" fontWeight="700" letterSpacing="3" fill="currentColor" fontFamily="Manrope, sans-serif">ВПЕРШЕ</text>
        <text x="100" y="118" textAnchor="middle" fontSize="24" fill="currentColor" fontFamily="Playfair Display, serif">{fmtShort(p.first)}</text>
        <text x="100" y="140" textAnchor="middle" fontSize="11" fontWeight="700" letterSpacing="2" fill="currentColor" fontFamily="Manrope, sans-serif">{p.n} {plural(p.n, 'ВІЗИТ', 'ВІЗИТИ', 'ВІЗИТІВ')}</text>
      </svg>
      <span className="sr-only">{p.theatre.name}: вперше {fmtShort(p.first)}, {p.n} {plural(p.n, 'візит', 'візити', 'візитів')}</span>
    </a>
  )
}

export default function Passport() {
  const { items, thMap, me } = useData()
  const list = passport(items, thMap)
  const total = Object.values(thMap).length
  return (
    <div className="max-w-5xl mx-auto px-5 sm:px-8 pt-8 pb-10">
      <div className="eyebrow">Паспорт глядача · @{me.username}</div>
      <h1 className="ed-title text-[clamp(40px,7vw,76px)] mt-3">Театральний <i>паспорт</i></h1>
      <p className="mt-3 max-w-xl text-[#efe6d8]/75">Кожен театр, у якому ви побували, ставить свою печатку: дата першого візиту і скільки вечорів ви там провели. Зібрано {list.length} з {total}.</p>
      <div className="passport mt-8">
        {!list.length ? <p className="italic text-ink/70 p-8 text-center">Поки сторінки порожні. Позначте першу виставу як переглянуту, і тут зʼявиться печатка.</p> : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6 p-6 sm:p-10">{list.map((p, i) => <Stamp key={p.id} p={p} i={i} />)}</div>
        )}
      </div>
      <section className="mt-14">
        <h2 className="ed-title text-[36px]">Медалі <i>глядача</i></h2>
        <div className="mt-4"><Medals items={items} thMap={thMap} /></div>
      </section>
    </div>
  )
}

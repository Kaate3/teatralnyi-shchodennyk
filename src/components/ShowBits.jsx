import React, { useState } from 'react'
import { useData } from '../App.jsx'
import { Rose, Roses, Poster } from './Ornaments.jsx'
import { statusLabel } from '../lib/constants.js'
import { fmtShort, fmtTime, fmtDate, go, art } from '../lib/util.js'

const PORTRAITS = [['ermine.jpg', '50% 14%'], ['angel.jpg', '62% 18%'], ['venus.jpg', '50% 30%'], ['flowers.jpg', '50% 50%'], ['hora.jpg', '45% 8%']]
export function portraitFor(id = '') { let h = 0; for (const c of String(id)) h = (h * 31 + c.charCodeAt(0)) | 0; return PORTRAITS[Math.abs(h) % PORTRAITS.length] }

/* Аватар: власне фото або фрагмент портрета за замовчуванням */
export function Avatar({ p, size = 40, className = '' }) {
  if (!p) return null
  const [src, pos] = portraitFor(p.id)
  return (
    <span className={`inline-block rounded-full overflow-hidden border border-gold shrink-0 align-middle ${className}`} style={{ width: size, height: size }}>
      <img src={p.avatar_url || art(src)} alt="" className="w-full h-full object-cover" style={p.avatar_url ? undefined : { objectPosition: pos }} />
    </span>
  )
}

export const nameOf = (p) => p?.display_name || (p?.username ? '@' + p.username : 'гість')

/* Оцінки власника запису і компаньйонів: «я 9 · Олена 8» */
export function Ratings({ item, compact = false, owner }) {
  const { me } = useData()
  const who = owner || me
  const list = [[who, item.entry], ...(item.people || []).filter((x) => x.entry.invite_state !== 'pending').map((x) => [x.profile, x.entry])].filter(([, e]) => e?.rating)
  if (!list.length) return compact ? null : <span className="italic text-ink/50">ще без оцінок</span>
  return (
    <span className="inline-flex items-center gap-x-2 gap-y-0.5 flex-wrap justify-center text-[16px]">
      {list.map(([p, e], i) => (
        <span key={p?.id || i} className="inline-flex items-center gap-1 whitespace-nowrap">
          {i > 0 && <span className="text-gold mr-0.5">·</span>}
          <span className="italic">{p?.id === me.id ? 'я' : nameOf(p)}</span>
          {compact ? <><Rose size={14} /><b className="font-old text-velvet">{e.rating}</b></> : <><b className="font-old text-velvet">{e.rating}</b><Roses value={e.rating} size={14} /></>}
        </span>
      ))}
    </span>
  )
}

export function Companions({ item, className = '' }) {
  const { me } = useData()
  const ps = (item.people || []).filter((x) => x.entry.invite_state !== 'pending' && x.profile?.id !== me.id)
  const extra = item.entry?.companions_text
  if (!ps.length && !extra) return null
  return (
    <span className={`inline-flex items-center gap-1.5 flex-wrap ${className}`}>
      <span className="italic text-ink/60">разом із</span>
      {ps.map(({ profile }) => <a key={profile.id} href={`#u-${profile.username}`} onClick={(e) => e.stopPropagation()} className="inline-flex items-center gap-1"><Avatar p={profile} size={20} /><span className="italic">{nameOf(profile)}</span></a>)}
      {extra && <span className="italic text-ink/70">{ps.length ? `, ${extra}` : extra}</span>}
    </span>
  )
}

export function StatusBadge({ status }) {
  const c = status === 'seen' ? 'bg-sage-deep text-paper-light' : status === 'planned' ? 'bg-terra text-paper-light' : 'bg-gold/25 text-velvet border border-gold/60'
  return <span className={`inline-block px-2 py-0.5 text-[13px] smallcaps ${c}`}>{statusLabel(status)}</span>
}

/* Вінтажний квиток з корінцем, що «відривається» */
export function Ticket({ item, onOpen }) {
  const { thMap } = useData()
  const [torn, setTorn] = useState(false)
  const th = thMap[item.theatre_id]
  const e = item.entry
  const open = () => { setTorn(true); setTimeout(() => (onOpen ? (onOpen(item), setTorn(false)) : go(`show-${item.id}`)), 520) }
  return (
    <div role="button" tabIndex={0} onClick={open} onKeyDown={(ev) => ev.key === 'Enter' && open()} className={`ticket w-full text-left cursor-pointer ${torn ? 'torn-off' : ''}`} aria-label={`Відкрити: ${item.title}`}>
      <div className="body relative grid grid-cols-[60px_minmax(0,1fr)] gap-3 p-3 pl-4 overflow-hidden">
        <div className="w-[60px] aspect-[2/3] overflow-hidden border border-gold/50"><Poster show={item} small /></div>
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap"><StatusBadge status={e.status} /><span className="smallcaps text-[14px] text-sage-deep truncate">{th?.name || 'Театр'}</span></div>
          <div className="font-old uppercase text-velvet text-[19px] leading-[1.05] mt-1 [text-wrap:balance]">{item.title}</div>
          <div className="text-[15px] text-ink/75 truncate">{item.starts_at ? `${fmtDate(item.starts_at)}, ${fmtTime(item.starts_at)}` : 'дату не обрано'}</div>
          <div className="mt-1 flex flex-col gap-0.5 items-start text-[15px]"><Ratings item={item} compact /><Companions item={item} /></div>
        </div>
        <span className="absolute right-2 bottom-0 font-script text-[46px] leading-none text-velvet/[.08] select-none" aria-hidden="true">Teatro</span>
      </div>
      <div className="stub flex flex-col items-center justify-center text-center px-1 py-3">
        <span className="smallcaps text-[12px] text-sage-deep">ряд</span>
        <span className="font-display text-velvet text-[20px] leading-none">{e.seat_row || '—'}</span>
        <span className="smallcaps text-[12px] text-sage-deep mt-1">місце</span>
        <span className="font-display text-velvet text-[18px] leading-none">{e.seat_number || '—'}</span>
        <span className="text-[13px] mt-1.5 text-ink/70 whitespace-nowrap">{fmtShort(item.starts_at)}</span>
      </div>
    </div>
  )
}

import React from 'react'
import { useData } from '../App.jsx'
import { Star, Stars, fmtRating } from './Ornaments.jsx'
import { statusLabel } from '../lib/constants.js'
import { art } from '../lib/util.js'

/* Персонажі казкової сцени: П’єро, Коломбіна, Арлекін, Місяць, балерина, фокусник */
const PORTRAITS = [['av-1.jpg', '50% 35%'], ['av-2.jpg', '50% 40%'], ['av-3.jpg', '50% 38%'], ['av-4.jpg', '50% 50%'], ['av-5.jpg', '50% 35%'], ['av-6.jpg', '50% 35%']]
export const PRESETS = PORTRAITS.map(([f]) => f)
export const PRESET_NAMES = ['П’єро', 'Коломбіна', 'Арлекін', 'Місяць', 'Балерина', 'Фокусник']
/* Власне фото, обраний персонаж («preset:av-3.jpg») або персонаж за замовчуванням */
export const isPhoto = (p) => !!p?.avatar_url && !p.avatar_url.startsWith('preset:')
export function avatarSrc(p) {
  const a = p?.avatar_url || ''
  if (a.startsWith('preset:')) return art(a.slice(7))
  return a || art(portraitFor(p?.id)[0])
}
export function portraitFor(id = '') { let h = 0; for (const c of String(id)) h = (h * 31 + c.charCodeAt(0)) | 0; return PORTRAITS[Math.abs(h) % PORTRAITS.length] }

/* Аватар: власне фото або фрагмент портрета за замовчуванням */
export function Avatar({ p, size = 40, className = '' }) {
  if (!p) return null
  const [src, pos] = portraitFor(p.id)
  return (
    <span className={`inline-block rounded-full overflow-hidden border border-gold shrink-0 align-middle ${className}`} style={{ width: size, height: size }}>
      <img src={avatarSrc(p)} alt="" className="w-full h-full object-cover" style={isPhoto(p) ? undefined : { objectPosition: pos }} />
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
          {compact ? <><Star size={14} /><b className="font-old text-velvet">{fmtRating(e.rating)}</b></> : <><b className="font-old text-velvet">{fmtRating(e.rating)}</b><Stars value={e.rating} size={14} /></>}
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

import { useEffect, useRef, useState } from 'react'

export const MONTHS = ['січня', 'лютого', 'березня', 'квітня', 'травня', 'червня', 'липня', 'серпня', 'вересня', 'жовтня', 'листопада', 'грудня']
export const MONTHS_NOM = ['Січень', 'Лютий', 'Березень', 'Квітень', 'Травень', 'Червень', 'Липень', 'Серпень', 'Вересень', 'Жовтень', 'Листопад', 'Грудень']
export const WEEKDAYS = ['неділя', 'понеділок', 'вівторок', 'середа', 'четвер', 'пʼятниця', 'субота']

export const d = (iso) => (iso ? new Date(iso) : null)
export const fmtDate = (iso) => { const x = d(iso); return x ? `${x.getDate()} ${MONTHS[x.getMonth()]} ${x.getFullYear()}` : 'дату не обрано' }
export const fmtShort = (iso) => { const x = d(iso); return x ? `${String(x.getDate()).padStart(2, '0')}.${String(x.getMonth() + 1).padStart(2, '0')}.${String(x.getFullYear()).slice(2)}` : '—' }
export const fmtTime = (iso) => { const x = d(iso); return x ? `${String(x.getHours()).padStart(2, '0')}:${String(x.getMinutes()).padStart(2, '0')}` : '' }
export const yearOf = (iso) => (iso ? new Date(iso).getFullYear() : null)
export const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII']

// datetime-local ↔ ISO у локальному часі
export const toLocalInput = (iso) => { const x = d(iso); if (!x) return ''; const p = (n) => String(n).padStart(2, '0'); return `${x.getFullYear()}-${p(x.getMonth() + 1)}-${p(x.getDate())}T${p(x.getHours())}:${p(x.getMinutes())}` }
export const fromLocalInput = (v) => (v ? new Date(v).toISOString() : '')

export function plural(n, one, few, many) {
  const a = Math.abs(n) % 100, b = a % 10
  if (a > 10 && a < 20) return many
  if (b > 1 && b < 5) return few
  if (b === 1) return one
  return many
}

export function useHash() {
  const get = () => decodeURIComponent(location.hash.slice(1)) || 'home'
  const [h, setH] = useState(get)
  useEffect(() => { const f = () => { setH(get()); window.scrollTo({ top: 0 }) }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f) }, [])
  return h
}
export const go = (h) => { location.hash = h }

export function useNow(ms = 60000) {
  const [n, setN] = useState(Date.now())
  useEffect(() => { const t = setInterval(() => setN(Date.now()), ms); return () => clearInterval(t) }, [ms])
  return n
}

// плавна поява при скролі
export function useReveal() {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current; if (!el) return
    if (!('IntersectionObserver' in window)) { el.classList.add('in'); return }
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }), { threshold: 0.12 })
    io.observe(el); return () => io.disconnect()
  }, [])
  return ref
}

// детермінований «хаотичний» нахил від id
export function tiltFor(id, max = 3) {
  let h = 0; for (const c of String(id)) h = (h * 31 + c.charCodeAt(0)) | 0
  return ((Math.abs(h) % (max * 20)) / 10 - max).toFixed(1)
}

export const avg = (arr) => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0)
export const showAvg = (i) => i.entry?.rating || 0

// шлях до фрагментів картин у public/art (працює і на хостингу, і в демо)
export const art = (name) => `${import.meta.env.BASE_URL}art/${name}`

export const ROMAN_YEAR = (y) => { const m = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]; let s = ''; for (const [v, r] of m) while (y >= v) { s += r; y -= v } return s }

// тривалість «2 год 30 хв», «2:30», «150 хв» → хвилини (за замовчуванням 2,5 години)
export function durationMin(d) {
  if (!d) return 150
  const s = String(d).toLowerCase().replace(',', '.')
  const hm = s.match(/(\d{1,2}):(\d{2})/); if (hm) return +hm[1] * 60 + +hm[2]
  const h = s.match(/(\d+(?:\.\d+)?)\s*(год|h)/), m = s.match(/(\d+)\s*(хв|min)/)
  const t = (h ? +h[1] * 60 : 0) + (m ? +m[1] : 0)
  return t ? Math.min(t, 720) : 150
}

// Готова подія в Google Календарі: відкривається з уже заповненими полями
export function googleCalUrl(show, theatre) {
  if (!show.starts_at) return ''
  const z = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
  const a = new Date(show.starts_at), b = new Date(a.getTime() + durationMin(show.duration) * 60000)
  const e = show.entry || {}
  const seat = [e.seat_row && `ряд ${e.seat_row}`, e.seat_number && `місце ${e.seat_number}`].filter(Boolean).join(', ')
  const details = [show.playwright && `Автор: ${show.playwright}`, show.stage && `Сцена: ${show.stage}`, seat && `Місце: ${seat}`, show.url, `${location.origin}${location.pathname}#show-${show.id}`].filter(Boolean).join('\n')
  const q = new URLSearchParams({ action: 'TEMPLATE', text: `🎭 ${show.title}`, dates: `${z(a)}/${z(b)}`, details, location: [theatre?.name, theatre?.address].filter(Boolean).join(', '), ctz: 'Europe/Kyiv' })
  return `https://calendar.google.com/calendar/render?${q}`
}

// Кінець вистави (початок + тривалість) і чи час просити оцінку:
// через годину після кінця, поки оцінки немає, протягом трьох тижнів
export const showEnd = (show) => (show.starts_at ? new Date(new Date(show.starts_at).getTime() + durationMin(show.duration) * 60000) : null)
export function needsRating(item, now = Date.now()) {
  const e = item.entry, end = showEnd(item)
  if (!e || e.rating || !end || !['planned', 'seen'].includes(e.status)) return false
  const t = end.getTime() + 36e5
  return t <= now && now - t < 21 * 864e5
}

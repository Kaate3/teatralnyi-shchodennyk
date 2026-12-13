// Медалі глядача: рахуються з щоденника, без бази
import { plural } from './util.js'

const seenOf = (items) => items.filter((i) => i.entry.status === 'seen' && i.starts_at)
const cityOf = (i, thMap) => (thMap[i.theatre_id]?.city || i.city || '').trim()
const hasGenre = (i, g) => (i.genres || []).includes(g)
const hour = (i) => new Date(i.starts_at).getHours()

// кожна медаль: id, гліф, назва, опис, need (поріг) і have (скільки вже є)
export function medals(items, thMap = {}) {
  const seen = seenOf(items)
  const byTheatre = {}
  seen.forEach((i) => i.theatre_id && (byTheatre[i.theatre_id] = (byTheatre[i.theatre_id] || 0) + 1))
  const [favTh, favN] = Object.entries(byTheatre).sort((a, b) => b[1] - a[1])[0] || [null, 0]
  const cities = new Set(seen.map((i) => cityOf(i, thMap)).filter(Boolean))
  const genres = new Set(seen.flatMap((i) => i.genres || []))
  const withFriends = seen.filter((i) => (i.people || []).some((p) => p.entry.invite_state !== 'pending')).length
  const reviews = seen.filter((i) => (i.entry.review || '').length > 40).length
  const quotes = seen.filter((i) => i.entry.quote).length
  const fives = seen.filter((i) => i.entry.rating === 5).length
  const months = new Set(seen.map((i) => { const d = new Date(i.starts_at); return d.getFullYear() * 12 + d.getMonth() }))
  // найдовша серія місяців поспіль
  const sorted = [...months].sort((a, b) => a - b); let streak = 0, cur = 0
  sorted.forEach((m, k) => { cur = k && m === sorted[k - 1] + 1 ? cur + 1 : 1; streak = Math.max(streak, cur) })
  const twice = (() => { const c = {}; seen.forEach((i) => { const k = i.title.trim().toLowerCase(); c[k] = (c[k] || 0) + 1 }); return Math.max(0, ...Object.values(c)) })()
  const late = seen.filter((i) => hour(i) >= 21).length
  const matinee = seen.filter((i) => hour(i) < 15).length
  const premiere = seen.filter((i) => i.entry.premiere || /прем.?єр/i.test(i.entry.review || '')).length
  const favName = favTh && thMap[favTh]?.name

  return [
    { id: 'first', glyph: '✦', title: 'Перша завіса', text: 'Перша переглянута вистава в щоденнику', need: 1, have: seen.length },
    { id: 'ten', glyph: 'X', title: 'Десятка', text: '10 вистав', need: 10, have: seen.length },
    { id: 'fifty', glyph: 'L', title: 'Завсідник', text: '50 вистав', need: 50, have: seen.length },
    { id: 'house', glyph: '⌂', title: favName ? `Свій у ${favName}` : 'Свій у театрі', text: '10 вистав в одному театрі', need: 10, have: favN },
    { id: 'tour', glyph: '⟡', title: 'Гастролер', text: 'Вистави у 3 різних містах', need: 3, have: cities.size },
    { id: 'opera', glyph: '♪', title: 'Перша опера', text: 'Подивитися оперу', need: 1, have: seen.filter((i) => hasGenre(i, 'опера')).length },
    { id: 'ballet', glyph: '❦', title: 'Пуанти', text: 'Подивитися балет', need: 1, have: seen.filter((i) => hasGenre(i, 'балет')).length },
    { id: 'mono', glyph: 'I', title: 'Сам на сам', text: 'Моновистава', need: 1, have: seen.filter((i) => hasGenre(i, 'моновистава')).length },
    { id: 'palette', glyph: '◐', title: 'Палітра', text: '6 різних жанрів', need: 6, have: genres.size },
    { id: 'company', glyph: '☺', title: 'Трупа', text: '5 вечорів із друзями', need: 5, have: withFriends },
    { id: 'critic', glyph: '✎', title: 'Критик', text: '5 розгорнутих рецензій', need: 5, have: reviews },
    { id: 'quotes', glyph: '❝', title: 'Суфлер', text: '5 записаних цитат', need: 5, have: quotes },
    { id: 'bravo', glyph: '★', title: 'Браво!', text: '3 вистави на пʼять зірок', need: 3, have: fives },
    { id: 'streak', glyph: '∞', title: 'Сезон без антракту', text: 'Театр щомісяця пів року поспіль', need: 6, have: streak },
    { id: 'again', glyph: '↺', title: 'На біс', text: 'Подивитися ту саму виставу двічі', need: 2, have: twice },
    { id: 'late', glyph: '☾', title: 'Нічна сцена', text: 'Вистава, що почалася о 21:00 чи пізніше', need: 1, have: late },
    { id: 'matinee', glyph: '☀', title: 'Ранкова', text: 'Денна вистава до 15:00', need: 1, have: matinee },
    { id: 'premiere', glyph: '✧', title: 'Прем’єрний вечір', text: 'Побувати на прем’єрі (позначка в записі)', need: 1, have: premiere },
  ].map((m) => ({ ...m, done: m.have >= m.need, progress: Math.min(1, m.have / m.need) }))
}

export const medalHint = (m) => m.done ? 'отримано' : `${Math.min(m.have, m.need)} з ${m.need}`
export const medalsLine = (list) => { const n = list.filter((m) => m.done).length; return `${n} ${plural(n, 'медаль', 'медалі', 'медалей')} з ${list.length}` }

// Паспорт: печатка на кожен театр — дата першого візиту, кількість
export function passport(items, thMap = {}) {
  const seen = seenOf(items).sort((a, b) => new Date(a.starts_at) - new Date(b.starts_at))
  const m = {}
  seen.forEach((i) => {
    const k = i.theatre_id || 'x:' + (i.city || '')
    if (!i.theatre_id) return
    m[k] ||= { id: k, theatre: thMap[i.theatre_id] || { name: 'Театр' }, first: i.starts_at, firstShow: i, n: 0, shows: [] }
    m[k].n++; m[k].shows.push(i)
  })
  return Object.values(m).sort((a, b) => new Date(a.first) - new Date(b.first))
}

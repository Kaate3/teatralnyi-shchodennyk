import { yearOf, avg } from './util.js'

const top = (arr) => { const c = {}; arr.forEach((x) => x && (c[x] = (c[x] || 0) + 1)); return Object.entries(c).sort((a, b) => b[1] - a[1]) }

// Статистика по записах одного щоденника (items) за рік (або за весь час, якщо year = null)
export function stats(items, year = null) {
  const seen = items.filter((i) => i.entry.status === 'seen' && i.starts_at && (!year || yearOf(i.starts_at) === year))
  const rated = seen.filter((i) => i.entry.rating)
  const months = Array.from({ length: 12 }, () => [])
  seen.forEach((i) => months[new Date(i.starts_at).getMonth()].push(i))
  const people = {}
  seen.forEach((i) => (i.people || []).filter((p) => p.entry.invite_state !== 'pending').forEach(({ profile }) => {
    if (!profile) return; people[profile.id] ||= { profile, n: 0 }; people[profile.id].n++
  }))
  const companions = Object.values(people).sort((a, b) => b.n - a.n)
  const genres = top(seen.flatMap((i) => i.genres || []))
  const theatres = top(seen.map((i) => i.theatre_id))
  const best = [...rated].sort((a, b) => b.entry.rating - a.entry.rating || new Date(b.starts_at) - new Date(a.starts_at))[0]
  const quotes = seen.filter((i) => i.entry.quote).sort((a, b) => (b.entry.rating || 0) - (a.entry.rating || 0))
  const busiest = months.map((m, k) => [k, m.length]).sort((a, b) => b[1] - a[1])[0]
  return {
    seen, rated, months,
    count: seen.length,
    theatresCount: new Set(seen.map((i) => i.theatre_id).filter(Boolean)).size,
    avg: rated.length ? avg(rated.map((i) => i.entry.rating)) : 0,
    favGenre: genres[0]?.[0], genres,
    favTheatreId: theatres[0]?.[0], theatres,
    best, quote: quotes[0],
    companions, alone: seen.filter((i) => !(i.people || []).some((p) => p.entry.invite_state !== 'pending') && !i.entry.companions_text).length,
    spent: seen.reduce((t, i) => t + (+i.entry.price || 0), 0),
    busiest: busiest && busiest[1] ? busiest : null,
    reviews: seen.filter((i) => i.entry.review).length,
  }
}

export const yearsOf = (items) => [...new Set(items.filter((i) => i.entry.status === 'seen').map((i) => yearOf(i.starts_at)).filter(Boolean))].sort((a, b) => b - a)

// Хто з акторів, режисерів і драматургів трапляється найчастіше і з якою середньою оцінкою
export function peopleStats(items) {
  const seen = items.filter((i) => i.entry.status === 'seen')
  const count = (get) => {
    const m = {}
    seen.forEach((i) => [...new Set(get(i).map((x) => (x || '').trim()).filter(Boolean))].forEach((name) => {
      const k = name.toLowerCase(); m[k] ||= { name, n: 0, rated: [], shows: [] }
      m[k].n++; m[k].shows.push(i); if (i.entry.rating) m[k].rated.push(i.entry.rating)
    }))
    return Object.values(m).map((x) => ({ ...x, avg: x.rated.length ? avg(x.rated) : 0 }))
      .sort((a, b) => b.n - a.n || b.avg - a.avg || a.name.localeCompare(b.name, 'uk'))
  }
  const loved = (list) => list.filter((x) => x.rated.length).sort((a, b) => b.avg - a.avg || b.n - a.n)
  const actors = count((i) => i.actors || [])
  const directors = count((i) => [i.director])
  const playwrights = count((i) => [i.playwright])
  return { actors, directors, playwrights, lovedDirectors: loved(directors), lovedActors: loved(actors.filter((a) => a.n > 1)) }
}

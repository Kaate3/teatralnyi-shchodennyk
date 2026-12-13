// Улюблені актори: зберігаються на пристрої (і в демо, і на справжньому сайті)
import { useEffect, useState } from 'react'
const KEY = 'td-fav-actors'
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || [] } catch { return [] } }
export function useFavActors() {
  const [list, setList] = useState(read)
  useEffect(() => { const f = (e) => e.key === KEY && setList(read()); addEventListener('storage', f); return () => removeEventListener('storage', f) }, [])
  const toggle = (name) => { const k = name.trim().toLowerCase(); const next = list.includes(k) ? list.filter((x) => x !== k) : [...list, k]; localStorage.setItem(KEY, JSON.stringify(next)); setList(next) }
  return { favs: list, isFav: (n) => list.includes((n || '').trim().toLowerCase()), toggle }
}
// вистави з афіші, де грають улюблені актори і яких ще немає в щоденнику
export function newRoles(catalog, items, favs) {
  const mine = new Set(items.map((i) => i.title.trim().toLowerCase() + '|' + (i.theatre_id || '')))
  return catalog.map((c) => ({ ...c, favs: (c.actors || []).filter((a) => favs.includes(a.trim().toLowerCase())) }))
    .filter((c) => c.favs.length && !mine.has(c.title.trim().toLowerCase() + '|' + (c.theatre_id || '')))
}

// Шар даних. З VITE_SUPABASE_URL і VITE_SUPABASE_ANON_KEY працює з Supabase,
// без них — демо в localStorage з кількома вигаданими користувачами (так працює опублікована демоверсія).
//
// Елемент щоденника (item):
// { id, title, theatre_id, stage, city, starts_at, url, poster_url, director, playwright, actors, genres,
//   duration, description, created_by,
//   entry: { id, user_id, status, invite_state, rating, review, quote, seat_row, seat_number, price, companions_text },
//   people: [{ profile, entry }],   // інші учасники цієї вистави, яких я можу бачити
//   photos: [{ id, kind, url, user_id }] }
import { createClient } from '@supabase/supabase-js'
import { SEED_THEATRES } from './constants.js'

const URL_ = import.meta.env.VITE_SUPABASE_URL
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY
export const MODE = URL_ && KEY ? 'supabase' : 'demo'
const sb = MODE === 'supabase' ? createClient(URL_, KEY, { auth: { flowType: 'pkce', detectSessionInUrl: true, persistSession: true } }) : null
const BUCKET = 'diary'
export const SHOW_FIELDS = ['title', 'theatre_id', 'stage', 'city', 'starts_at', 'url', 'poster_url', 'director', 'playwright', 'actors', 'genres', 'duration', 'description']
export const ENTRY_FIELDS = ['status', 'rating', 'review', 'quote', 'seat_row', 'seat_number', 'price', 'companions_text']

export const uid = () => (crypto.randomUUID ? crypto.randomUUID() : 'id-' + Math.random().toString(36).slice(2) + Date.now().toString(36))
export const validUsername = (u) => /^[a-z0-9_.]{3,24}$/.test(u)

export async function compressImage(file, max = 1000, q = 0.82) {
  const src = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(file) })
  const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src })
  const k = Math.min(1, max / Math.max(img.width, img.height))
  const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k)
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
  return { dataUrl: c.toDataURL('image/jpeg', q), blob: await new Promise((res) => c.toBlob(res, 'image/jpeg', q)) }
}
const pick = (o, keys) => Object.fromEntries(keys.map((k) => [k, o[k] === '' ? null : o[k] ?? null]))

/* ═════════════════════════ ДЕМО ═════════════════════════ */
const LS = 'teatr-diary-v4'
const DAY = 864e5
const at = (days, h = 19) => { const d = new Date(Date.now() + days * DAY); d.setHours(h, 0, 0, 0); return d.toISOString() }

function seed() {
  const K = 'u-katya', O = 'u-olena', M = 'u-marko', I = 'u-iryna'
  const profiles = [
    { id: K, username: 'katya', display_name: 'Катя', city: 'Київ', bio: 'Записую кожен вечір у театрі.', privacy: 'public', avatar_url: '' },
    { id: O, username: 'olena', display_name: 'Олена', city: 'Київ', bio: 'Опера, балет і все з живою музикою.', privacy: 'public', avatar_url: '' },
    { id: M, username: 'marko', display_name: 'Марко', city: 'Львів', bio: '', privacy: 'friends', avatar_url: '' },
    { id: I, username: 'iryna', display_name: 'Ірина', city: 'Одеса', bio: '', privacy: 'private', avatar_url: '' },
  ]
  const base = { stage: 'Основна сцена', city: 'Київ', url: '', poster_url: '', director: '', description: '', duration: '', actors: [], genres: [] }
  const shows = [], entries = []
  const add = (s, ents) => { shows.push({ ...base, ...s }); ents.forEach(([user_id, e]) => entries.push({ id: uid(), show_id: s.id, user_id, status: 'seen', invite_state: 'owner', invited_by: null, rating: null, review: '', quote: '', seat_row: '', seat_number: '', price: '', companions_text: '', ...e })) }
  add({ id: 's1', title: 'Конотопська відьма', theatre_id: 'th-franko', starts_at: at(-40), playwright: 'Григорій Квітка-Основʼяненко', director: 'Режисерка Приклад', actors: ['Ірина Вербицька', 'Остап Ланевич', 'Соломія Дорош'], genres: ['комедія', 'класика'], created_by: K },
    [[K, { rating: 9, review: 'Смішно і моторошно водночас: сцена з купанням відьом — чиста магія світла. Хочу ще раз, щоб роздивитися декорації.', quote: 'Ой, не так воно робиться, як думається…', seat_row: '7', seat_number: '12', price: '450' }],
     [O, { invite_state: 'accepted', invited_by: K, rating: 8, review: 'Сильний ансамбль, другий акт трохи довгий.', seat_row: '7', seat_number: '13', price: '450' }]])
  add({ id: 's2', title: 'Лісова пісня', theatre_id: 'th-opera', stage: 'Головна зала', starts_at: at(-75, 18), playwright: 'Леся Українка', actors: ['Соломія Дорош', 'Тарас Мельничук'], genres: ['балет', 'класика'], created_by: O },
    [[O, { rating: 10, review: 'Мавка, яка ніби не торкається сцени.', price: '600' }], [K, { invite_state: 'accepted', invited_by: O, rating: 10, review: 'Плакала на фіналі.', quote: 'Я в серці маю те, що не вмирає.', seat_row: 'бельетаж, 2', seat_number: '5', price: '600' }]])
  add({ id: 's3', title: 'Гамлет', theatre_id: 'th-livyi', starts_at: at(-120), playwright: 'Вільям Шекспір', actors: ['Остап Ланевич', 'Тарас Мельничук'], genres: ['трагедія', 'класика'], created_by: K },
    [[K, { rating: 8.5, review: 'Сучасний, нервовий Гамлет. Мінімалістична сцена працює.', quote: 'Бути чи не бути — ось питання.', seat_row: '4', seat_number: '8', price: '400' }]])
  add({ id: 's4', title: 'Наталка Полтавка', theatre_id: 'th-opera', stage: 'Головна зала', starts_at: at(6), playwright: 'Іван Котляревський', genres: ['опера', 'класика'], created_by: K },
    [[K, { status: 'planned', seat_row: '11', seat_number: '3', price: '550' }], [O, { status: 'planned', invite_state: 'pending', invited_by: K }]])
  add({ id: 's5', title: 'Чайка', theatre_id: 'th-podil', starts_at: at(34), playwright: 'Антон Чехов', genres: ['драма', 'класика'], created_by: K }, [[K, { status: 'planned' }]])
  add({ id: 's6', title: 'Тартюф', theatre_id: 'th-molodyi', starts_at: '', playwright: 'Мольєр', genres: ['комедія', 'класика'], created_by: K }, [[K, { status: 'wish' }]])
  add({ id: 's7', title: 'Листи, які не відправили', theatre_id: 'th-dykyi', stage: 'Мала сцена', starts_at: at(-15, 20), actors: ['Ірина Вербицька'], genres: ['моновистава', 'сучасна драматургія'], created_by: K },
    [[K, { rating: 9.5, review: 'Одна актриса, стіл і сто листів. Сиділа не дихаючи.', quote: 'Найважче — дописати постскриптум.', price: '350' }]])
  add({ id: 's8', title: 'Енеїда', theatre_id: 'th-franko', starts_at: at(-200), playwright: 'Іван Котляревський', actors: ['Остап Ланевич'], genres: ['мюзикл', 'комедія'], created_by: K },
    [[K, { rating: 8, price: '500' }], [O, { invite_state: 'accepted', invited_by: K, rating: 9 }]])
  add({ id: 's9', title: 'Кайдашева сімʼя', theatre_id: 'th-franko', starts_at: at(19), playwright: 'Іван Нечуй-Левицький', genres: ['комедія', 'класика'], created_by: M },
    [[M, { status: 'planned' }], [K, { status: 'planned', invite_state: 'pending', invited_by: M }]])
  add({ id: 's10', title: 'Мадам Баттерфляй', theatre_id: 'th-opera', starts_at: at(-9), playwright: 'Джакомо Пуччіні', genres: ['опера'], created_by: O },
    [[O, { rating: 9, review: 'Друга дія — суцільні мурашки.' }]])
  add({ id: 's11', title: 'Тіні забутих предків', theatre_id: 'th-lesya', starts_at: at(-1, 19), playwright: 'Михайло Коцюбинський', duration: '2 год', genres: ['драма', 'класика'], created_by: O },
    [[O, { status: 'planned', seat_row: '5', seat_number: '7' }], [K, { status: 'planned', invite_state: 'accepted', invited_by: O, seat_row: '5', seat_number: '8', price: '500' }]])
  add({ id: 's12', title: 'Тартюф', theatre_id: 'th-molodyi', starts_at: '', playwright: 'Мольєр', genres: ['комедія'], created_by: O }, [[O, { status: 'wish' }]])
  add({ id: 's14', title: 'Мина Мазайло', theatre_id: 'th-molodyi', starts_at: at(9), playwright: 'Микола Куліш', director: 'Режисерка Приклад', actors: ['Ірина Вербицька', 'Тарас Мельничук'], genres: ['комедія', 'класика'], duration: '2 год 30 хв', created_by: M }, [[M, { status: 'planned' }]])
  add({ id: 's15', title: 'Мина Мазайло', theatre_id: 'th-molodyi', starts_at: at(23), playwright: 'Микола Куліш', director: 'Режисерка Приклад', actors: ['Ірина Вербицька', 'Тарас Мельничук'], genres: ['комедія', 'класика'], duration: '2 год 30 хв', created_by: O }, [[O, { status: 'planned' }]])
  add({ id: 's16', title: 'Король Лір', theatre_id: 'th-franko', starts_at: at(15), playwright: 'Вільям Шекспір', actors: ['Остап Ланевич'], genres: ['трагедія', 'класика'], duration: '3 год', created_by: O }, [[O, { status: 'planned' }]])
  add({ id: 's13', title: 'Чайка', theatre_id: 'th-podil', starts_at: '', playwright: 'Антон Чехов', genres: ['драма'], created_by: O }, [[O, { status: 'wish' }]])
  return {
    profiles, me: K, loggedIn: false, theatres: SEED_THEATRES, shows, entries, photos: [],
    friendships: [{ requester: K, addressee: O, accepted: true }, { requester: M, addressee: K, accepted: false }],
  }
}
function load() { try { const s = JSON.parse(localStorage.getItem(LS)); if (s && s.entries) return s } catch {} return seed() }
let db = load()
const persist = () => { try { localStorage.setItem(LS, JSON.stringify(db)) } catch (e) { console.warn('localStorage недоступний', e) } }
const authCbs = new Set()
const P = (id) => db.profiles.find((p) => p.id === id)
// компаньйона, якого ви додали, можна прибрати, поки він нічого не написав (так само перевіряє база)
export const canUninvite = (e) => e.invite_state === 'pending' || (e.invite_state === 'accepted' && !e.rating && !e.review && !e.quote)
const areFriends = (a, b) => db.friendships.some((f) => f.accepted && ((f.requester === a && f.addressee === b) || (f.requester === b && f.addressee === a)))
const canView = (owner) => { const p = P(owner); return owner === db.me || p?.privacy === 'public' || (p?.privacy === 'friends' && areFriends(owner, db.me)) }
const isPart = (showId, u = db.me) => db.entries.some((e) => e.show_id === showId && e.user_id === u && e.invite_state !== 'declined')
const visibleEntry = (e) => e.user_id === db.me || isPart(e.show_id) || (['owner', 'accepted'].includes(e.invite_state) && canView(e.user_id))
function buildItem(e) {
  const s = db.shows.find((x) => x.id === e.show_id); if (!s) return null
  const people = db.entries.filter((x) => x.show_id === s.id && x.user_id !== e.user_id && x.invite_state !== 'declined' && visibleEntry(x)).map((x) => ({ profile: P(x.user_id), entry: x }))
  return { ...s, entry: e, people, photos: db.photos.filter((p) => p.show_id === s.id) }
}

// так само, як тригер у базі (0005_shared_status.sql): «Переглянуто» в одного — у всіх учасників
function shareSeen(showId) {
  const seen = db.entries.some((e) => e.show_id === showId && e.status === 'seen' && ['owner', 'accepted'].includes(e.invite_state))
  if (!seen) return
  db.entries = db.entries.map((e) => e.show_id !== showId ? e
    : e.invite_state === 'pending' ? { ...e, status: 'seen', invite_state: 'accepted' }
    : ['owner', 'accepted'].includes(e.invite_state) && e.status === 'planned' ? { ...e, status: 'seen' } : e)
}
const ENTRY_PATCH = ['status', 'rating', 'review', 'quote']

const demo = {
  async session() { return db.loggedIn ? { user: { id: db.me } } : null },
  onAuth(cb) { authCbs.add(cb); return () => authCbs.delete(cb) },
  async signInGoogle() { throw new Error('У демоверсії вхід через Google недоступний — оберіть демоакаунт нижче.') },
  async signInEmail() { throw new Error('У демоверсії лист не надсилається.') },
  async demoAccounts() { return db.profiles.slice(0, 3) },
  async demoLogin(id) { db.me = id; db.loggedIn = true; persist(); authCbs.forEach((f) => f({ user: { id } })) },
  async signOut() { db.loggedIn = false; persist(); authCbs.forEach((f) => f(null)) },
  async myProfile() { return P(db.me) },
  async saveProfile(patch, avatarFile) {
    if (patch.username && db.profiles.some((p) => p.username === patch.username && p.id !== db.me)) throw new Error('Цей нік уже зайнятий.')
    let avatar_url = P(db.me).avatar_url
    if (typeof avatarFile === 'string') avatar_url = avatarFile
    else if (avatarFile) avatar_url = (await compressImage(avatarFile, 500)).dataUrl
    if (avatarFile === null) avatar_url = ''
    db.profiles = db.profiles.map((p) => p.id === db.me ? { ...p, ...patch, avatar_url } : p); persist()
  },
  async usernameFree(u) { return !db.profiles.some((p) => p.username === u && p.id !== db.me) },
  async searchProfiles(q) { q = q.toLowerCase().replace(/^@/, ''); return q ? db.profiles.filter((p) => p.id !== db.me && p.username && (p.username.includes(q) || p.display_name.toLowerCase().includes(q))).slice(0, 10) : [] },
  async profileByUsername(u) { return db.profiles.find((p) => p.username === u) || null },
  async theatres() { return db.theatres },
  async saveTheatre(t) { const id = t.id || uid(); db.theatres = [...db.theatres.filter((x) => x.id !== id), { ...t, id }]; persist(); return id },
  async diary(userId = db.me) {
    if (!canView(userId)) return null
    return db.entries.filter((e) => e.user_id === userId && ['owner', 'accepted'].includes(e.invite_state)).map(buildItem).filter(Boolean)
  },
  async invitations() {
    return db.entries.filter((e) => e.user_id === db.me && e.invite_state === 'pending').map((e) => ({ ...buildItem(e), inviter: P(e.invited_by) }))
  },
  async respondInvite(entryId, accept) {
    db.entries = db.entries.map((e) => e.id === entryId ? { ...e, invite_state: accept ? 'accepted' : 'declined' } : e)
    const e = db.entries.find((x) => x.id === entryId); if (accept && e) shareSeen(e.show_id)
    persist()
  },
  async updateEntry(entryId, patch) {
    const e = db.entries.find((x) => x.id === entryId && x.user_id === db.me); if (!e) throw new Error('Запис не знайдено.')
    Object.assign(e, pick({ ...e, ...patch }, ENTRY_PATCH)); shareSeen(e.show_id); persist()
  },
  async saveShow({ show, entry, inviteIds = [], uninviteIds = [], posterFile, newPhotos = [], removedPhotoIds = [] }) {
    const id = show.id || uid()
    const prev = db.shows.find((s) => s.id === id)
    let poster_url = show.poster_url
    if (posterFile) poster_url = (await compressImage(posterFile, 900)).dataUrl
    // назву, дату, театр і склад змінює лише автор вистави
    if (!prev || prev.created_by === db.me) db.shows = [...db.shows.filter((s) => s.id !== id), { ...(prev || { created_by: db.me }), ...pick(show, SHOW_FIELDS), actors: show.actors || [], genres: show.genres || [], poster_url, id }]
    const mine = db.entries.find((e) => e.show_id === id && e.user_id === db.me)
    const data = { ...pick(entry, ENTRY_FIELDS), status: entry.status || 'planned' }
    if (mine) db.entries = db.entries.map((e) => e === mine ? { ...e, ...data } : e)
    else db.entries.push({ id: uid(), show_id: id, user_id: db.me, invite_state: 'owner', invited_by: null, ...data })
    // вистава вже була — компаньйон додається одразу; попереду — запрошення (так само робить база, 0003_companions_auto.sql)
    const past = data.status === 'seen' || (show.starts_at && new Date(show.starts_at) < new Date())
    for (const u of inviteIds) if (!db.entries.some((e) => e.show_id === id && e.user_id === u)) db.entries.push({ id: uid(), show_id: id, user_id: u, status: past ? 'seen' : data.status, invite_state: past ? 'accepted' : 'pending', invited_by: db.me })
    db.entries = db.entries.filter((e) => !(e.show_id === id && uninviteIds.includes(e.user_id) && e.invited_by === db.me && canUninvite(e)))
    shareSeen(id)
    db.photos = db.photos.filter((p) => !(removedPhotoIds.includes(p.id) && p.user_id === db.me))
    for (const p of newPhotos) db.photos.push({ id: uid(), show_id: id, user_id: db.me, kind: p.kind, url: (await compressImage(p.file, 900, .78)).dataUrl })
    persist(); return id
  },
  /* Компаньйони прямо зі сторінки вистави, без редагування */
  async addCompanions(showId, userIds) {
    const mine = db.entries.find((e) => e.show_id === showId && e.user_id === db.me); if (!mine) throw new Error('Цієї вистави немає у вашому щоденнику.')
    const sh = db.shows.find((x) => x.id === showId)
    const past = mine.status === 'seen' || (sh?.starts_at && new Date(sh.starts_at) < new Date())
    for (const u of userIds) if (!db.entries.some((e) => e.show_id === showId && e.user_id === u)) db.entries.push({ id: uid(), show_id: showId, user_id: u, status: past ? 'seen' : mine.status, invite_state: past ? 'accepted' : 'pending', invited_by: db.me })
    shareSeen(showId); persist()
  },
  async removeFromDiary(showId) {
    db.entries = db.entries.filter((e) => !(e.show_id === showId && e.user_id === db.me))
    if (!db.entries.some((e) => e.show_id === showId && e.invite_state !== 'pending')) { db.shows = db.shows.filter((s) => s.id !== showId); db.entries = db.entries.filter((e) => e.show_id !== showId) }
    persist()
  },
  async friends() {
    const mine = db.friendships.filter((f) => f.requester === db.me || f.addressee === db.me)
    return {
      friends: mine.filter((f) => f.accepted).map((f) => P(f.requester === db.me ? f.addressee : f.requester)),
      incoming: mine.filter((f) => !f.accepted && f.addressee === db.me).map((f) => P(f.requester)),
      outgoing: mine.filter((f) => !f.accepted && f.requester === db.me).map((f) => P(f.addressee)),
    }
  },
  async requestFriend(id) { if (!db.friendships.some((f) => (f.requester === db.me && f.addressee === id) || (f.requester === id && f.addressee === db.me))) db.friendships.push({ requester: db.me, addressee: id, accepted: false }); persist() },
  async acceptFriend(id) { db.friendships = db.friendships.map((f) => f.requester === id && f.addressee === db.me ? { ...f, accepted: true } : f); persist() },
  async removeFriend(id) { db.friendships = db.friendships.filter((f) => !((f.requester === db.me && f.addressee === id) || (f.requester === id && f.addressee === db.me))); persist() },
  async friendsFeed() {
    const { friends } = await demo.friends()
    const ids = friends.map((f) => f.id)
    return db.entries.filter((e) => ids.includes(e.user_id) && ['owner', 'accepted'].includes(e.invite_state) && canView(e.user_id)).map((e) => ({ ...buildItem(e), owner: P(e.user_id) }))
      .sort((a, b) => new Date(b.starts_at || 0) - new Date(a.starts_at || 0)).slice(0, 12)
  },
  async friendsWishes() {
    const { friends } = await demo.friends()
    const ids = friends.map((f) => f.id)
    return db.entries.filter((e) => ids.includes(e.user_id) && e.status === 'wish' && ['owner', 'accepted'].includes(e.invite_state) && canView(e.user_id)).map((e) => ({ ...buildItem(e), owner: P(e.user_id) })).filter((x) => x.title)
  },
  // спільна афіша: вистави всіх, хто не закрив щоденник (так само робить функція catalog у базі)
  async catalog(q = '', lim = 40) {
    q = q.trim().toLowerCase()
    const now = Date.now(), g = {}
    for (const sh of db.shows) {
      const owner = P(sh.created_by); if (!owner || owner.privacy === 'private') continue
      if (q && !(sh.title.toLowerCase().includes(q) || (sh.playwright || '').toLowerCase().includes(q))) continue
      const k = sh.title.trim().toLowerCase() + '|' + (sh.theatre_id || '')
      g[k] ||= { ...pick(sh, SHOW_FIELDS), starts_at: undefined, dates: [], people: new Set() }
      if (sh.starts_at && new Date(sh.starts_at) > now && !g[k].dates.includes(sh.starts_at)) g[k].dates.push(sh.starts_at)
      db.entries.filter((e) => e.show_id === sh.id && ['owner', 'accepted'].includes(e.invite_state)).forEach((e) => g[k].people.add(e.user_id))
    }
    return Object.values(g).map((x) => { const dates = x.dates.sort(); return { ...x, dates, next_at: dates[0] || null, people: x.people.size } })
      .sort((a, b) => (!a.next_at) - (!b.next_at) || (a.next_at || '').localeCompare(b.next_at || '') || b.people - a.people || a.title.localeCompare(b.title, 'uk'))
      .slice(0, lim)
  },
  async polishReview(text) {
    // у демо — проста локальна чистка: слова-паразити, пробіли, велика літера й крапка
    let t = text.replace(/\b(ну|типу|короче|як би|ее+|мм+)\b[,]?\s*/gi, '').replace(/\s+([,.!?])/g, '$1').replace(/\s{2,}/g, ' ').trim()
    t = t.replace(/(^|[.!?]\s+)([а-яіїєґa-z])/g, (m, a, b) => a + b.toUpperCase()); if (!/[.!?…]$/.test(t)) t += '.'
    return { review: t, quote: '', demo: true }
  },
  async parseUrl() { throw new Error('У демоверсії сайт театру недоступний: браузер не пускає запити до інших доменів. На справжньому сайті це зробить Edge Function.') },
  async exportData() { return { profile: P(db.me), diary: await demo.diary(), friends: await demo.friends() } },
  async deleteAccount() {
    const me = db.me
    db.entries = db.entries.filter((e) => e.user_id !== me)
    db.shows = db.shows.filter((s) => db.entries.some((e) => e.show_id === s.id))
    db.friendships = db.friendships.filter((f) => f.requester !== me && f.addressee !== me)
    db.photos = db.photos.filter((p) => p.user_id !== me)
    db.profiles = db.profiles.filter((p) => p.id !== me)
    db.me = db.profiles[0]?.id; db.loggedIn = false; persist(); authCbs.forEach((f) => f(null))
  },
  async calendarStatus() { return { available: false, demo: true } },
  async calendarConnect() { throw new Error('У демоверсії Google Календар не підключається.') },
  async calendarDisconnect() {}, async calendarSyncAll() {},
  async reset() { const me = db.me; db = { ...seed(), me, loggedIn: true }; persist() },
  async clearMine() { const ids = db.entries.filter((e) => e.user_id === db.me).map((e) => e.show_id); db.entries = db.entries.filter((e) => e.user_id !== db.me); db.shows = db.shows.filter((s) => !ids.includes(s.id) || db.entries.some((e) => e.show_id === s.id)); persist() },
}

/* ═════════════════════════ SUPABASE ═════════════════════════ */
const must = ({ data, error }) => { if (error) throw error; return data }
async function signedMap(paths) {
  const list = [...new Set(paths.filter((x) => x && !x.startsWith('preset:')))]; if (!list.length) return {}
  const { data } = await sb.storage.from(BUCKET).createSignedUrls(list, 60 * 60 * 6)
  return Object.fromEntries((data || []).map((d) => [d.path, d.signedUrl]))
}
async function upload(blob, folder) {
  const me = (await sb.auth.getUser()).data.user.id
  const path = `${me}/${folder}/${uid()}.jpg`
  const { error } = await sb.storage.from(BUCKET).upload(path, blob, { contentType: 'image/jpeg' }); if (error) throw error
  return path
}
async function withAvatars(profiles) {
  const urls = await signedMap(profiles.map((p) => p?.avatar_path))
  return profiles.map((p) => p && { ...p, username: p.username || '', avatar_url: p.avatar_path ? (p.avatar_path.startsWith('preset:') ? p.avatar_path : urls[p.avatar_path]) : '' })
}
const PROFILE_COLS = 'id, username, display_name, city, bio, avatar_path, privacy'
async function itemsFromEntries(entries) {
  if (!entries.length) return []
  const showIds = [...new Set(entries.map((e) => e.show_id))]
  const [shows, all, photos] = await Promise.all([
    sb.from('shows').select('*').in('id', showIds).then(must),
    sb.from('entries').select(`*, profile:profiles!entries_user_id_fkey(${PROFILE_COLS})`).in('show_id', showIds).neq('invite_state', 'declined').then(must),
    sb.from('photos').select('*').in('show_id', showIds).then(must),
  ])
  const profs = await withAvatars(all.map((e) => e.profile))
  all.forEach((e, i) => (e.profile = profs[i]))
  const urls = await signedMap([...shows.map((s) => s.poster_path), ...photos.map((p) => p.path)])
  const byId = Object.fromEntries(shows.map((s) => [s.id, { ...s, starts_at: s.starts_at || '', poster_url: s.poster_path ? urls[s.poster_path] : s.poster_url || '' }]))
  return entries.filter((e) => byId[e.show_id]).map((e) => ({
    ...byId[e.show_id],
    entry: { ...e, price: e.price ?? '', rating: e.rating == null ? null : +e.rating },
    people: all.filter((x) => x.show_id === e.show_id && x.user_id !== e.user_id).map((x) => ({ profile: x.profile, entry: x })),
    photos: photos.filter((p) => p.show_id === e.show_id).map((p) => ({ ...p, url: urls[p.path] })),
  }))
}
const meId = async () => (await sb.auth.getUser()).data.user?.id

// Google Календар (Edge Function google-calendar). Синхронізація йде у фоні й не заважає збереженню.
let calConnected = false
const calCall = async (body) => {
  const { data, error } = await sb.functions.invoke('google-calendar', { body })
  if (error) {
    // функція відповіла помилкою: беремо її пояснення з тіла відповіді
    let msg = ''
    try { const r = error.context; const t = r && (await r.text()); try { msg = JSON.parse(t).error || JSON.parse(t).message || t } catch { msg = t } } catch {}
    throw new Error(msg || error.message || 'Google Календар не відповідає.')
  }
  if (!data || data.error) throw new Error(data?.error || 'Google Календар не відповідає.')
  return data
}
const calSync = (body) => { if (calConnected) calCall({ action: 'sync', ...body }).catch((e) => console.warn('Календар:', e.message)) }

const remote = {
  async session() { return must(await sb.auth.getSession()).session },
  onAuth(cb) { const { data } = sb.auth.onAuthStateChange((_e, s) => cb(s)); return () => data.subscription.unsubscribe() },
  async signInGoogle() { must(await sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + location.pathname } })) },
  async signInEmail(email) { must(await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: location.origin + location.pathname } })) },
  async signOut() { await sb.auth.signOut() },
  async myProfile() { const id = await meId(); const p = must(await sb.from('profiles').select(PROFILE_COLS).eq('id', id).single()); return (await withAvatars([p]))[0] },
  async saveProfile(patch, avatarFile) {
    const id = await meId(); const row = { ...patch }
    if (typeof avatarFile === 'string') row.avatar_path = avatarFile // «preset:av-3.jpg» — персонаж зі сцени
    else if (avatarFile) row.avatar_path = await upload((await compressImage(avatarFile, 500)).blob, 'avatars')
    if (avatarFile === null) row.avatar_path = null
    const { error } = await sb.from('profiles').update(row).eq('id', id)
    if (error) throw new Error(error.code === '23505' ? 'Цей нік уже зайнятий.' : error.message)
  },
  async usernameFree(u) { const id = await meId(); const r = must(await sb.from('profiles').select('id').eq('username', u)); return !r.some((x) => x.id !== id) },
  async searchProfiles(q) {
    q = q.trim().replace(/^@/, ''); if (!q) return []
    const id = await meId()
    const r = must(await sb.from('profiles').select(PROFILE_COLS).or(`username.ilike.%${q.replace(/[%,()]/g, '')}%,display_name.ilike.%${q.replace(/[%,()]/g, '')}%`).neq('id', id).not('username', 'is', null).limit(10))
    return withAvatars(r)
  },
  async profileByUsername(u) { const r = must(await sb.from('profiles').select(PROFILE_COLS).eq('username', u).maybeSingle()); return r ? (await withAvatars([r]))[0] : null },
  async theatres() { return must(await sb.from('theatres').select('*').order('name')) },
  async saveTheatre(t) {
    const row = { name: t.name, city: t.city || '', address: t.address || null, website: t.website || null, lat: t.lat ?? null, lng: t.lng ?? null, ...(t.afisha_url ? { afisha_url: t.afisha_url } : {}) }
    if (t.id) { must(await sb.from('theatres').update(row).eq('id', t.id)); return t.id }
    return must(await sb.from('theatres').insert(row).select('id').single()).id
  },
  async diary(userId) {
    userId = userId || await meId()
    const p = must(await sb.from('profiles').select('id').eq('id', userId).maybeSingle()); if (!p) return null
    const entries = must(await sb.from('entries').select('*').eq('user_id', userId).in('invite_state', ['owner', 'accepted']))
    if (!entries.length && userId !== await meId()) {
      const { data: ok } = await sb.rpc('can_view_diary', { owner: userId }); if (!ok) return null
    }
    return itemsFromEntries(entries)
  },
  async invitations() {
    const entries = must(await sb.from('entries').select('*').eq('user_id', await meId()).eq('invite_state', 'pending'))
    const items = await itemsFromEntries(entries)
    const inv = await withAvatars(must(await sb.from('profiles').select(PROFILE_COLS).in('id', [...new Set(entries.map((e) => e.invited_by))])))
    return items.map((it) => ({ ...it, inviter: inv.find((p) => p.id === it.entry.invited_by) }))
  },
  async respondInvite(entryId, accept) { must(await sb.from('entries').update({ invite_state: accept ? 'accepted' : 'declined' }).eq('id', entryId)); calSync({ entry_ids: [entryId] }) },
  async updateEntry(entryId, patch) {
    must(await sb.from('entries').update(pick(patch, ENTRY_PATCH.filter((k) => k in patch))).eq('id', entryId).eq('user_id', await meId()))
    calSync({ entry_ids: [entryId] })
  },
  async saveShow({ show, entry, inviteIds = [], uninviteIds = [], posterFile, newPhotos = [], removedPhotoIds = [] }) {
    const me = await meId()
    const row = pick(show, SHOW_FIELDS); row.starts_at = show.starts_at || null
    if (posterFile) { row.poster_path = await upload((await compressImage(posterFile, 1100)).blob, 'posters'); row.poster_url = null }
    else if (show.poster_url && !show.poster_url.includes('/storage/v1/object/sign/')) { row.poster_url = show.poster_url; row.poster_path = null }
    else if (!show.poster_url) { row.poster_url = null; row.poster_path = null }
    else delete row.poster_url
    let id = show.id
    // назву, дату, театр і склад змінює лише автор вистави (так само перевіряє база)
    if (id && show.created_by && show.created_by !== me) { /* лише власний запис і фото */ }
    else if (id) must(await sb.from('shows').update(row).eq('id', id))
    else id = must(await sb.from('shows').insert({ ...row, created_by: me }).select('id').single()).id
    const e = pick(entry, ENTRY_FIELDS); e.status = entry.status || 'planned'; e.price = entry.price === '' || entry.price == null ? null : Number(entry.price)
    if (entry.id) must(await sb.from('entries').update(e).eq('id', entry.id))
    else must(await sb.from('entries').insert({ ...e, show_id: id, user_id: me, invite_state: 'owner' }))
    if (inviteIds.length) {
      const rows = inviteIds.map((u) => ({ show_id: id, user_id: u, status: e.status, invite_state: 'pending', invited_by: me }))
      must(await sb.from('entries').upsert(rows, { onConflict: 'show_id,user_id', ignoreDuplicates: true }))
    }
    // на виставу, що вже була, база одразу ставить «accepted» (0003_companions_auto.sql), на майбутню — запрошення
    if (uninviteIds.length) must(await sb.from('entries').delete().eq('show_id', id).in('user_id', uninviteIds).eq('invited_by', me).in('invite_state', ['pending', 'accepted']))
    if (removedPhotoIds.length) must(await sb.from('photos').delete().in('id', removedPhotoIds))
    for (const p of newPhotos) {
      const path = await upload((await compressImage(p.file, 1200)).blob, `shows/${id}`)
      must(await sb.from('photos').insert({ show_id: id, kind: p.kind, path }))
    }
    calSync({ show_ids: [id] })
    return id
  },
  async addCompanions(showId, userIds) {
    const me = await meId()
    const mine = must(await sb.from('entries').select('status').eq('show_id', showId).eq('user_id', me).single())
    // на виставу, що вже була, база одразу ставить «accepted» (0003_companions_auto.sql)
    const rows = userIds.map((u) => ({ show_id: showId, user_id: u, status: mine.status, invite_state: 'pending', invited_by: me }))
    must(await sb.from('entries').upsert(rows, { onConflict: 'show_id,user_id', ignoreDuplicates: true }))
    calSync({ show_ids: [showId] })
  },
  async removeFromDiary(showId) {
    const me = await meId()
    const mine = must(await sb.from('entries').select('id').eq('show_id', showId).eq('user_id', me))
    must(await sb.from('entries').delete().eq('show_id', showId).eq('user_id', me))
    calSync({ entry_ids: mine.map((x) => x.id) })
    const left = must(await sb.from('entries').select('id').eq('show_id', showId).neq('invite_state', 'pending'))
    if (!left.length) await sb.from('shows').delete().eq('id', showId)
  },
  async friends() {
    const me = await meId()
    const rows = must(await sb.from('friendships').select('*'))
    const other = (f) => (f.requester === me ? f.addressee : f.requester)
    const profs = await withAvatars(rows.length ? must(await sb.from('profiles').select(PROFILE_COLS).in('id', rows.map(other))) : [])
    const P_ = (id) => profs.find((p) => p.id === id)
    return {
      friends: rows.filter((f) => f.accepted).map((f) => P_(other(f))).filter(Boolean),
      incoming: rows.filter((f) => !f.accepted && f.addressee === me).map((f) => P_(f.requester)).filter(Boolean),
      outgoing: rows.filter((f) => !f.accepted && f.requester === me).map((f) => P_(f.addressee)).filter(Boolean),
    }
  },
  async requestFriend(id) { must(await sb.from('friendships').insert({ requester: await meId(), addressee: id })) },
  async acceptFriend(id) { must(await sb.from('friendships').update({ accepted: true }).eq('requester', id).eq('addressee', await meId())) },
  async removeFriend(id) { const me = await meId(); must(await sb.from('friendships').delete().or(`and(requester.eq.${me},addressee.eq.${id}),and(requester.eq.${id},addressee.eq.${me})`)) },
  async friendsFeed() {
    const { friends } = await remote.friends(); if (!friends.length) return []
    const entries = must(await sb.from('entries').select('*').in('user_id', friends.map((f) => f.id)).in('invite_state', ['owner', 'accepted']).order('created_at', { ascending: false }).limit(30))
    const items = await itemsFromEntries(entries)
    return items.map((it) => ({ ...it, owner: friends.find((f) => f.id === it.entry.user_id) })).sort((a, b) => new Date(b.starts_at || 0) - new Date(a.starts_at || 0)).slice(0, 12)
  },
  async friendsWishes() {
    const { friends } = await remote.friends(); if (!friends.length) return []
    const entries = must(await sb.from('entries').select('*').in('user_id', friends.map((f) => f.id)).eq('status', 'wish').in('invite_state', ['owner', 'accepted']).limit(200))
    const items = await itemsFromEntries(entries)
    return items.map((it) => ({ ...it, owner: friends.find((f) => f.id === it.entry.user_id) }))
  },
  async catalog(q = '', lim = 40) {
    const [{ data, error }, rep] = await Promise.all([sb.rpc('catalog', { q: q.trim(), lim }), remote.repertoire(q, lim)])
    if (error) console.warn('Афіша недоступна (запустіть 0007_catalog.sql)', error.message)
    const list = (data || []).map((x) => ({ ...x, dates: x.dates || [] }))
    // репертуар театрів доповнює те, що додали люди: склад і дати беремо звідти, якщо їх бракує
    const key = (x) => x.title.trim().toLowerCase() + '|' + (x.theatre_id || '')
    const m = new Map(list.map((x) => [key(x), x]))
    for (const r of rep) {
      const x = m.get(key(r))
      if (x) { x.actors = x.actors?.length ? x.actors : r.actors; x.director ||= r.director; x.duration ||= r.duration; x.description ||= r.description; x.poster_url ||= r.poster_url; x.dates = [...new Set([...x.dates, ...r.dates])].sort(); x.next_at = x.dates[0] || x.next_at }
      else m.set(key(r), r)
    }
    return [...m.values()].sort((a, b) => (!a.next_at) - (!b.next_at) || (a.next_at || '').localeCompare(b.next_at || '') || (b.people || 0) - (a.people || 0)).slice(0, lim)
  },
  // репертуар із сайтів театрів (таблиця repertoire, 0008_repertoire.sql)
  async repertoire(q = '', lim = 40) {
    let r = sb.from('repertoire').select('*').limit(Math.min(lim, 100))
    if (q.trim()) r = r.ilike('title', `%${q.trim()}%`)
    const { data, error } = await r
    if (error) return []
    const now = new Date().toISOString()
    return (data || []).map((x) => { const dates = (x.dates || []).filter((d) => d > now).sort(); return { ...x, dates, next_at: dates[0] || null, people: 0, from_theatre: true } })
  },
  async polishReview(text, title) {
    const { data, error } = await sb.functions.invoke('polish-review', { body: { text, title } })
    if (error || !data || data.error) throw new Error(data?.error || 'Не вдалося відредагувати відгук.')
    return data
  },
  async parseUrl(url) {
    const { data, error } = await sb.functions.invoke('parse-poster', { body: { url } })
    if (error || !data || data.error) throw new Error(data?.error || 'Не вдалося прочитати сторінку театру.')
    return data
  },
  async exportData() {
    const [profile, diary, friends] = await Promise.all([remote.myProfile(), remote.diary(), remote.friends()])
    return { profile, diary, friends }
  },
  async deleteAccount() {
    const me = await meId()
    if (calConnected) await calCall({ action: 'disconnect' }).catch(() => {})
    // 1) файли користувача у сховищі: {me}/avatars, {me}/posters, {me}/shows/{id}
    const paths = []
    const walk = async (prefix) => {
      const { data } = await sb.storage.from(BUCKET).list(prefix, { limit: 1000 })
      for (const f of data || []) { const full = `${prefix}/${f.name}`; if (f.id) paths.push(full); else await walk(full) }
    }
    await walk(me)
    for (let i = 0; i < paths.length; i += 100) await sb.storage.from(BUCKET).remove(paths.slice(i, i + 100))
    // 2) акаунт і всі записи
    const { error } = await sb.rpc('delete_my_account'); if (error) throw error
    await sb.auth.signOut()
  },
  async calendarStatus() {
    try { const d = await calCall({ action: 'status' }); calConnected = !!d.connected; return d } catch { calConnected = false; return { available: false } }
  },
  async calendarConnect() { const d = await calCall({ action: 'start', return_to: location.origin + location.pathname }); location.href = d.url },
  async calendarDisconnect() { await calCall({ action: 'disconnect' }); calConnected = false },
  async calendarSyncAll() { return calCall({ action: 'sync_all' }) },
  async reset() {}, async clearMine() {},
}

export const api = MODE === 'supabase' ? remote : demo

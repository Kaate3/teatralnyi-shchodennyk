export const STATUSES = [
  { id: 'seen', label: 'Переглянуто', short: 'Бачили' },
  { id: 'planned', label: 'Заплановано', short: 'Ідемо' },
  { id: 'wish', label: 'Хочу піти', short: 'Вішліст' },
]
export const statusLabel = (s) => STATUSES.find((x) => x.id === s)?.label || s

export const GENRES = [
  'драма', 'комедія', 'трагедія', 'мюзикл', 'опера', 'балет', 'сучасний танець',
  'моновистава', 'дитяча', 'імерсивна', 'класика', 'сучасна драматургія',
]

export const PHOTO_KINDS = [
  { id: 'ticket', label: 'Квиток' },
  { id: 'programme', label: 'Програмка' },
  { id: 'look', label: 'Наш образ' },
]

// Довідник театрів Києва для старту. Координати й адреси — орієнтовні,
// поля з null варто уточнити в довіднику «Театри».
export const SEED_THEATRES = [
  { id: 'th-franko', name: 'Театр ім. Івана Франка', city: 'Київ', address: 'пл. Івана Франка, 3', website: 'https://ft.org.ua', lat: 50.4452, lng: 30.5287 },
  { id: 'th-lesya', name: 'Театр ім. Лесі Українки', city: 'Київ', address: 'вул. Богдана Хмельницького, 5', website: '', lat: 50.4461, lng: 30.5178 },
  { id: 'th-molodyi', name: 'Молодий театр', city: 'Київ', address: 'вул. Прорізна, 17', website: '', lat: 50.4479, lng: 30.5133 },
  { id: 'th-livyi', name: 'Театр на лівому березі Дніпра', city: 'Київ', address: 'Броварський просп., 25', website: 'https://tobl.kiev.ua', lat: 50.4536, lng: 30.5968 },
  { id: 'th-zoloti', name: 'Театр «Золоті ворота»', city: 'Київ', address: '', website: '', lat: null, lng: null },
  { id: 'th-podil', name: 'Театр на Подолі', city: 'Київ', address: 'Андріївський узвіз, 20А', website: 'https://theatreonpodol.com', lat: 50.4601, lng: 30.5165 },
  { id: 'th-opera', name: 'Національна опера України', city: 'Київ', address: 'вул. Володимирська, 50', website: 'https://opera.com.ua', lat: 50.4465, lng: 30.5126 },
  { id: 'th-opereta', name: 'Київський театр оперети', city: 'Київ', address: 'вул. Велика Васильківська, 53/3', website: '', lat: 50.4316, lng: 30.5167 },
  { id: 'th-dykyi', name: 'Дикий театр', city: 'Київ', address: 'різні майданчики', website: '', lat: null, lng: null },
  { id: 'th-postplay', name: 'PostPlay', city: 'Київ', address: '', website: '', lat: null, lng: null },
]

// Контакт для питань про дані (показується на сторінці конфіденційності). Вкажіть свій email.
export const CONTACT_EMAIL = ''

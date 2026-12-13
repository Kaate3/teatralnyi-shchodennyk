import React, { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { api, MODE } from './lib/store.js'
import { useHash, go, needsRating } from './lib/util.js'
import Home from './pages/Home.jsx'
import Shows from './pages/Shows.jsx'
import ShowPage from './pages/ShowPage.jsx'
import ShowForm from './pages/ShowForm.jsx'
import Theatres from './pages/Theatres.jsx'
import Afisha from './pages/Afisha.jsx'
import { StarGarland } from './components/FairyStage.jsx'
import Cabinet from './pages/Cabinet.jsx'
import Friends from './pages/Friends.jsx'
import Profile from './pages/Profile.jsx'
import Recap from './pages/Recap.jsx'
import Login from './pages/Login.jsx'
import Welcome from './pages/Welcome.jsx'
import Privacy from './pages/Privacy.jsx'
import Curtain from './components/Curtain.jsx'
import { Avatar } from './components/ShowBits.jsx'

const Ctx = createContext(null)
export const useData = () => useContext(Ctx)

const Icon = ({ d }) => <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>
const NAV = [
  { h: 'home', label: 'Головна', icon: <Icon d={<><path d="M4 11 12 4l8 7" /><path d="M6 10v9h12v-9" /><path d="M10 19v-5h4v5" /></>} /> },
  { h: 'shows', label: 'Вистави', icon: <Icon d={<><path d="M4 5h16v14H4z" /><path d="M4 9h16M9 5v14" /></>} /> },
  { h: 'add', label: 'Додати', icon: <Icon d={<><circle cx="12" cy="12" r="9" /><path d="M12 8v8M8 12h8" /></>} />, accent: true },
  { h: 'friends', label: 'Друзі', icon: <Icon d={<><circle cx="9" cy="9" r="3" /><circle cx="16.5" cy="10" r="2.5" /><path d="M3 19c1-3.5 3.5-5 6-5s5 1.5 6 5M14.5 15c2.5-.4 4.7.8 5.5 4" /></>} /> },
  { h: 'cabinet', label: 'Кабінет', icon: <Icon d={<><ellipse cx="12" cy="9" rx="4" ry="5" /><path d="M5 21c1-4 4-6 7-6s6 2 7 6" /></>} /> },
]

export default function App() {
  const [session, setSession] = useState(undefined)
  const [data, setData] = useState(null)
  const [err, setErr] = useState('')
  const [curtain, setCurtain] = useState(() => { try { return !sessionStorage.getItem('teatr-curtain') } catch { return true } })
  const hash = useHash()
  const curtainDone = useCallback(() => { setCurtain(false); try { sessionStorage.setItem('teatr-curtain', '1') } catch {} }, [])

  useEffect(() => { api.session().then(setSession).catch(() => setSession(null)); return api.onAuth((s) => { setSession(s); setData(null) }) }, [])

  const reload = useCallback(async () => {
    try {
      const [me, items, theatres, invitations, friends, calendar] = await Promise.all([api.myProfile(), api.diary(), api.theatres(), api.invitations(), api.friends(), api.calendarStatus()])
      setData({ me, items: items || [], theatres, invitations, friends, calendar }); setErr('')
    } catch (e) { setErr(e.message || String(e)) }
  }, [])
  useEffect(() => { if (session) reload() }, [session, reload])

  if (session === undefined) return <Splash />
  if (!session) return hash === 'privacy' ? <Privacy back="#" /> : <Login />
  if (err) return <Splash text={`Не вдалося завантажити дані: ${err}`} />
  if (!data) return <Splash />
  if (!data.me?.username) return <Welcome me={data.me} onDone={reload} />

  const thMap = Object.fromEntries(data.theatres.map((t) => [t.id, t]))
  const ctx = { ...data, thMap, reload }

  let page
  if (hash === 'shows' || hash.startsWith('view-')) page = <Shows view={hash.startsWith('view-') ? hash.slice(5) : 'wall'} />
  else if (hash.startsWith('show-')) page = <ShowPage id={hash.slice(5)} />
  else if (hash === 'add') page = <ShowForm key="new" />
  else if (hash.startsWith('edit-')) page = <ShowForm key={hash} id={hash.slice(5)} />
  else if (hash === 'theatres') page = <Theatres />
  else if (hash === 'afisha') page = <Afisha />
  else if (hash === 'cabinet') page = <Cabinet />
  else if (hash === 'friends') page = <Friends />
  else if (hash === 'privacy') page = <Privacy back="#cabinet" />
  else if (hash.startsWith('u-')) page = <Profile key={hash} username={hash.slice(2)} />
  else if (hash.startsWith('recap')) page = <Recap year={+hash.slice(6) || new Date().getFullYear()} />
  else page = <Home />
  const active = hash.startsWith('view-') || hash.startsWith('show-') || hash === 'theatres' || hash === 'afisha' ? 'shows' : hash.startsWith('edit-') ? 'add' : hash.startsWith('u-') ? 'friends' : hash.startsWith('recap') ? 'home' : hash
  const badge = data.invitations.length + data.friends.incoming.length
  const toRate = data.items.filter((i) => needsRating(i)).length

  if (hash.startsWith('recap')) return <Ctx.Provider value={ctx}>{page}</Ctx.Provider>
  return (
    <Ctx.Provider value={ctx}>
      {curtain && <Curtain onDone={curtainDone} />}
      <header className="sticky top-0 z-40 px-3 pt-2" style={{ paddingTop: 'max(8px, env(safe-area-inset-top))' }}>
        <div className="glass max-w-6xl mx-auto h-14 pl-5 pr-2 rounded-full flex items-center justify-between gap-3 text-velvet">
          <a href="#home" className="flex items-baseline gap-2">
            <span className="font-script text-[30px] leading-none">Teatro</span>
            <span className="ui-label hidden min-[380px]:inline !text-[11px]">театральний щоденник</span>
          </a>
          <nav className="hidden md:flex gap-1" aria-label="Розділи">
            {NAV.map((n) => <a key={n.h} href={'#' + n.h} className={`nav-pill ${active === n.h ? 'on' : ''}`}>{n.label}{n.h === 'cabinet' && badge > 0 && <Dot n={badge} />}{n.h === 'home' && toRate > 0 && <Dot n={toRate} />}</a>)}
          </nav>
          <a href="#cabinet" className="md:hidden relative" aria-label="Мій кабінет"><Avatar p={data.me} size={40} />{badge > 0 && <Dot n={badge} />}</a>
        </div>
      </header>
      {MODE === 'demo' && <DemoBar />}
      <main key={hash.startsWith('view-') ? 'shows' : hash} className="pb-6 page-in">{!(hash === 'home' || hash === '') && <StarGarland seed={hash.length + 3} />}{page}</main>
      <footer className="text-center pb-32 md:pb-10 pt-6 text-ink/60"><div className="font-script text-[32px] text-velvet">Finita la commedia</div><span className="ui-hint">до наступної вистави</span><div className="mt-2"><a href="#privacy" className="ui-link">Конфіденційність</a></div></footer>
      <nav className="md:hidden fixed inset-x-3 z-40 glass rounded-[28px] grid grid-cols-5 px-1" style={{ bottom: 'max(10px, env(safe-area-inset-bottom))' }} aria-label="Розділи">
        {NAV.map((n) => (
          <a key={n.h} href={'#' + n.h} className={`relative flex flex-col items-center justify-center h-[62px] tab-item ${active === n.h ? 'text-velvet' : 'text-ink/55'}`}>
            {n.accent
              ? <span className="w-12 h-12 -mt-1 rounded-full text-paper-light grid place-items-center shadow-[0_10px_20px_-8px_rgba(23,64,61,.8)]" style={{ background: 'linear-gradient(180deg,#e88fa0,#b8506a)', boxShadow: '0 10px 20px -8px rgba(184,80,106,.8), inset 0 0 0 2px rgba(255,243,196,.6)' }}>{n.icon}</span>
              : <span className={`relative grid place-items-center w-11 h-8 rounded-full transition-colors ${active === n.h ? 'bg-velvet/10' : ''}`}>{n.icon}{n.h === 'cabinet' && badge > 0 && <Dot n={badge} />}{n.h === 'home' && toRate > 0 && <Dot n={toRate} />}</span>}
            {!n.accent && <span className="mt-0.5">{n.label}</span>}
          </a>
        ))}
      </nav>
    </Ctx.Provider>
  )
}

const Dot = ({ n }) => <span className="absolute -top-1 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-terra text-paper-light text-[10.5px] font-ui font-bold leading-[18px] text-center not-italic shadow">{n}</span>

function DemoBar() {
  const { reload, me } = useData()
  return (
    <div className="ui-hint text-center px-4 pt-2">
      Демоверсія з вигаданими користувачами. Ви увійшли як @{me.username}.{' '}
      <button className="underline text-velvet" onClick={async () => { await api.reset(); await reload(); go('home') }}>Скинути приклади</button>
    </div>
  )
}

function Splash({ text = 'Завіса піднімається…' }) {
  return <div className="min-h-[70vh] grid place-items-center px-6 text-center"><p className="font-script text-velvet text-[34px]">{text}</p></div>
}

import React, { useEffect, useState } from 'react'
import { api, MODE } from '../lib/store.js'
import { Fragment, Lace, WaxSeal } from '../components/Ornaments.jsx'
import { Avatar } from '../components/ShowBits.jsx'
import { art } from '../lib/util.js'

const GoogleG = () => (
  <svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" /><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" /><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" /><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" /></svg>
)

export default function Login() {
  const [email, setEmail] = useState('')
  const [state, setState] = useState('idle')
  const [err, setErr] = useState('')
  const [accounts, setAccounts] = useState([])
  useEffect(() => { if (MODE === 'demo') api.demoAccounts().then(setAccounts) }, [])
  const submit = async (e) => {
    e.preventDefault(); setState('sending'); setErr('')
    try { await api.signInEmail(email.trim()); setState('sent') } catch (x) { setErr(x.message); setState('idle') }
  }
  const google = async () => { setErr(''); try { await api.signInGoogle() } catch (x) { setErr(x.message) } }
  return (
    <main className="min-h-screen">
      <div className="relative h-[46vh] min-h-[300px] overflow-hidden">
        <img src={art('hero.jpg')} alt="" className="absolute inset-0 w-full h-full object-cover" style={{ objectPosition: '50% 40%' }} />
        <div className="absolute inset-0" style={{ background: 'linear-gradient(rgba(30,27,22,.15), rgba(30,27,22,.45))' }} />
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4 text-[#f6eedb]">
          <div className="font-script text-[40px] leading-none">Ласкаво просимо до</div>
          <h1 className="font-display uppercase text-[clamp(40px,11vw,78px)] leading-[.92] mt-1 [text-shadow:0_2px_18px_rgba(0,0,0,.35)]">Театрального<br />щоденника</h1>
        </div>
        <div className="absolute inset-x-0 bottom-[-2px]"><Lace /></div>
      </div>

      <section className="px-5 -mt-2 pb-16 max-w-md mx-auto text-center relative">
        <Fragment src="roses.jpg" torn seed={5} className="absolute -right-6 -top-4 w-28 h-36 rotate-[8deg] hidden min-[420px]:block" />
        <div className="font-script text-terra text-[36px] leading-none mt-6" style={{ transform: 'rotate(-3deg)' }}>Вхід до</div>
        <h2 className="font-old uppercase text-[40px] leading-none">своєї ложі</h2>
        <p className="italic text-ink/70 mt-3">Записуйте вистави, які бачили й хочете побачити, позначайте компаньйонів і дивіться підсумки року.</p>

        {state === 'sent' ? (
          <div className="mt-8 flex flex-col items-center gap-4"><WaxSeal text="✉" size={70} /><p className="text-lg italic">Лист із посиланням для входу вже летить на <b className="not-italic">{email}</b>. Відкрийте його на цьому пристрої.</p></div>
        ) : (
          <div className="mt-7 space-y-3 text-left">
            <button onClick={google} className="btn w-full bg-[#fbf9f2] border border-ink/25 text-ink !normal-case"><GoogleG /> Увійти через Google</button>
            <div className="flex items-center gap-3 text-ink/50 italic text-[15px]"><span className="flex-1 h-px bg-ink/20" />або поштою<span className="flex-1 h-px bg-ink/20" /></div>
            <form onSubmit={submit} className="flex flex-col gap-2">
              <input type="email" required autoComplete="email" className="field" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" aria-label="Пошта" />
              <button className="btn btn-ghost" disabled={state === 'sending'}>{state === 'sending' ? 'Надсилаю…' : 'Надіслати посилання для входу'}</button>
            </form>
            {err && <p className="text-terra text-center">{err}</p>}
          </div>
        )}

        <p className="mt-6 text-[15px] italic text-ink/60">Паролів немає, пошту не бачать інші користувачі. <a href="#privacy" className="underline">Як ми бережемо дані</a></p>
        {MODE === 'demo' && (
          <div className="mt-10">
            <p className="smallcaps text-[15px] text-sage-deep">демоверсія: увійти як</p>
            <div className="mt-3 flex justify-center gap-5 flex-wrap">
              {accounts.map((p) => (
                <button key={p.id} onClick={() => api.demoLogin(p.id)} className="flex flex-col items-center gap-1">
                  <Avatar p={p} size={64} /><span className="font-script text-[26px] leading-none text-velvet">{p.display_name}</span><span className="text-[14px] text-ink/60">@{p.username}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </section>
    </main>
  )
}

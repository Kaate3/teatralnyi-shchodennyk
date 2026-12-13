import React, { useState } from 'react'
import { api, validUsername } from '../lib/store.js'
import { Lace } from '../components/Ornaments.jsx'
import FairyStage from '../components/FairyStage.jsx'
import { PRIVACY } from './Cabinet.jsx'
import { art } from '../lib/util.js'
import AvatarPicker from '../components/AvatarPicker.jsx'

const suggest = (name = '') => {
  const map = { а: 'a', б: 'b', в: 'v', г: 'h', ґ: 'g', д: 'd', е: 'e', є: 'ie', ж: 'zh', з: 'z', и: 'y', і: 'i', ї: 'i', й: 'i', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'kh', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'shch', ь: '', ю: 'iu', я: 'ia', 'ʼ': '', "'": '' }
  return name.toLowerCase().split('').map((c) => map[c] ?? c).join('').replace(/[^a-z0-9_.]/g, '').slice(0, 20)
}

/* Перший вхід: обрати нік, імʼя та приватність */
export default function Welcome({ me, onDone }) {
  const [f, setF] = useState({ display_name: me?.display_name || '', username: suggest(me?.display_name), city: me?.city || '', privacy: 'public' })
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const [look, setLook] = useState('preset:av-1.jpg') // персонаж сцени або File із власним фото
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target ? e.target.value : e }))
  const submit = async (e) => {
    e.preventDefault(); setErr('')
    const u = f.username.trim().toLowerCase()
    if (!validUsername(u)) { setErr('Нік: від 3 до 24 символів — латинські літери, цифри, крапка або підкреслення.'); return }
    if (!f.display_name.trim()) { setErr('Вкажіть імʼя.'); return }
    setBusy(true)
    try { if (!(await api.usernameFree(u))) throw new Error('Цей нік уже зайнятий — спробуйте інший.'); await api.saveProfile({ ...f, username: u, display_name: f.display_name.trim() }, look); await onDone() } catch (x) { setErr(x.message); setBusy(false) }
  }
  return (
    <main className="min-h-screen">
      <div className="relative h-[46vh] min-h-[300px] overflow-hidden">
        <FairyStage className="absolute inset-0 w-full h-full" img="forest.jpg" pos="50% 35%" />
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-[#fff4e2] px-4 pt-8">
          <div className="font-script text-rose text-[42px] leading-none" style={{ transform: 'rotate(-4deg)' }}>Ваша перша</div>
          <h1 className="font-display text-[clamp(44px,12vw,80px)] leading-[.95] fairy-title">програмка</h1>
        </div>
        <div className="absolute inset-x-0 bottom-[-2px]"><Lace /></div>
      </div>
      <form onSubmit={submit} className="max-w-md mx-auto px-5 py-8 space-y-4">
        <p className="italic text-center text-ink/75">Оберіть нік: за ним вас знайдуть друзі й зможуть позначити компаньйоном на виставі.</p>
        <label className="block"><span className="smallcaps text-[15px] text-sage-deep">Імʼя</span><input className="field mt-1" value={f.display_name} onChange={(e) => setF((x) => ({ ...x, display_name: e.target.value, username: x.username || suggest(e.target.value) }))} /></label>
        <label className="block"><span className="smallcaps text-[15px] text-sage-deep">Нік</span><div className="flex items-center gap-1 mt-1"><span className="text-[20px] text-ink/60">@</span><input className="field" value={f.username} onChange={(e) => set('username')(e.target.value.toLowerCase())} autoCapitalize="off" autoCorrect="off" placeholder="katya" /></div></label>
        <label className="block"><span className="smallcaps text-[15px] text-sage-deep">Місто (необовʼязково)</span><input className="field mt-1" value={f.city} onChange={set('city')} /></label>
        <div>
          <span className="smallcaps text-[15px] text-sage-deep">Ваш образ</span>
          <p className="ui-hint mb-3">Оберіть персонажа сцени або своє фото. Змінити можна будь-коли в кабінеті.</p>
          <AvatarPicker p={{ avatar_url: typeof look === 'string' ? look : look ? 'photo' : '' }} onPick={setLook} />
          {look && typeof look !== 'string' && <p className="ui-hint text-center mt-2">✓ Фото обрано: {look.name}</p>}
        </div>
        <fieldset>
          <legend className="smallcaps text-[15px] text-sage-deep">Хто бачить мій щоденник</legend>
          <div className="mt-1 space-y-1.5">{PRIVACY.map(([v, l, d]) => <label key={v} className={`flex gap-3 items-start p-2.5 border cursor-pointer ${f.privacy === v ? 'border-terra bg-[rgba(242,160,180,.14)] rounded-xl' : 'border-gold/40 rounded-xl'}`}><input type="radio" name="pv" className="mt-1.5 accent-[#17403D] w-4 h-4" checked={f.privacy === v} onChange={() => set('privacy')(v)} /><span><b className="font-semibold">{l}</b><span className="block text-[15px] italic text-ink/70">{d}</span></span></label>)}</div>
        </fieldset>
        {err && <p className="text-terra text-center">{err}</p>}
        <button className="btn btn-primary w-full" disabled={busy}>{busy ? 'Зберігаю…' : 'Підняти завісу'}</button>
      </form>
    </main>
  )
}

import React, { useRef, useState } from 'react'
import { art } from '../lib/util.js'
import { PRESETS, PRESET_NAMES, avatarSrc, isPhoto } from './ShowBits.jsx'

/* Вибір образу: один із персонажів сцени або власне фото.
   value — поточний профіль; onPick(preset | File | null) */
export default function AvatarPicker({ p, onPick, busy = false }) {
  const file = useRef(null)
  const cur = p?.avatar_url || ''
  return (
    <div>
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        {PRESETS.map((f, i) => {
          const on = cur === 'preset:' + f
          return (
            <button key={f} type="button" disabled={busy} onClick={() => onPick('preset:' + f)} className={`av-opt ${on ? 'on' : ''}`} aria-pressed={on}>
              <img src={art(f)} alt="" />
              <span>{PRESET_NAMES[i]}</span>
            </button>
          )
        })}
      </div>
      <div className="flex gap-2 mt-4 flex-wrap justify-center">
        <button type="button" className="btn btn-ghost" disabled={busy} onClick={() => file.current?.click()}>{isPhoto(p) ? 'Інше власне фото' : 'Завантажити своє фото'}</button>
        {cur && <button type="button" className="btn btn-ghost" disabled={busy} onClick={() => onPick(null)}>Скинути</button>}
        <input ref={file} type="file" accept="image/*" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) onPick(f); e.target.value = '' }} />
      </div>
    </div>
  )
}

/* Кругла кнопка-аватар, що відкриває вибір образу у вікні */
export function AvatarEdit({ p, onSave, size = 140 }) {
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const pick = async (v) => { setBusy(true); try { await onSave(v); setOpen(false) } finally { setBusy(false) } }
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="av-edit" style={{ width: size, height: size }} aria-label="Змінити образ">
        <img src={avatarSrc(p)} alt="" />
        <span>змінити</span>
      </button>
      {open && (
        <div className="fixed inset-0 z-[70] bg-black/70 backdrop-blur-sm grid place-items-center p-4" role="dialog" aria-label="Оберіть образ" onClick={() => setOpen(false)}>
          <div className="sheet w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
            <div className="eyebrow">Ваш образ</div>
            <h2 className="ed-title text-[34px] mt-1">Хто ви <i>сьогодні?</i></h2>
            <p className="ui-hint mt-1 mb-5">Оберіть персонажа нашої сцени або завантажте своє фото.</p>
            <AvatarPicker p={p} onPick={pick} busy={busy} />
            <button className="ui-link block mx-auto mt-5" onClick={() => setOpen(false)}>Закрити</button>
          </div>
        </div>
      )}
    </>
  )
}

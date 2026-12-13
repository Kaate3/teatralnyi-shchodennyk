import React, { useEffect, useRef, useState } from 'react'
import { api } from '../lib/store.js'

const SR = typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition)

/* Під полем відгуку: «Надиктувати» (розпізнавання мови в браузері, українською)
   і «Причесати» (Claude прибирає слова-паразити й розставляє розділові знаки). */
export default function VoiceReview({ value, onChange, title, onQuote }) {
  const [rec, setRec] = useState(false)
  const [interim, setInterim] = useState('')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  const [undo, setUndo] = useState(null)
  const r = useRef(null), base = useRef('')
  useEffect(() => () => r.current?.abort(), [])

  const start = () => {
    if (!SR) { setMsg('Цей браузер не вміє розпізнавати мову. Спробуйте Chrome, Edge або Safari.'); return }
    const x = new SR(); x.lang = 'uk-UA'; x.continuous = true; x.interimResults = true
    base.current = value ? value.replace(/\s*$/, ' ') : ''
    x.onresult = (e) => {
      let fin = '', mid = ''
      for (let i = e.resultIndex; i < e.results.length; i++) (e.results[i].isFinal ? (fin += e.results[i][0].transcript) : (mid += e.results[i][0].transcript))
      if (fin) { base.current += fin.trim() + ' '; onChange(base.current) }
      setInterim(mid)
    }
    x.onerror = (e) => { setMsg(e.error === 'not-allowed' ? 'Дозвольте доступ до мікрофона в налаштуваннях браузера.' : 'Мікрофон замовк. Спробуйте ще раз.'); setRec(false) }
    x.onend = () => { setRec(false); setInterim('') }
    r.current = x; x.start(); setRec(true); setMsg('')
  }
  const stop = () => r.current?.stop()

  const polish = async () => {
    setBusy(true); setMsg('')
    try {
      const res = await api.polishReview(value, title)
      setUndo(value); onChange(res.review)
      if (res.quote && onQuote) onQuote(res.quote)
      setMsg(res.demo ? 'У демоверсії — проста чистка. На сайті текст редагує Claude.' : 'Готово. Перевірте, чи все звучить по-вашому.')
    } catch (e) { setMsg(e.message) }
    setBusy(false)
  }

  return (
    <div className="voice-row">
      {rec && <div className="voice-live" aria-live="polite"><i /><i /><i /><span>{interim || 'Слухаю…'}</span></div>}
      <div className="flex flex-wrap gap-2">
        <button type="button" className={`btn btn-ghost !min-h-[38px] !px-3 ${rec ? 'voice-on' : ''}`} onClick={rec ? stop : start} aria-pressed={rec}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="9" y="3" width="6" height="12" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></svg>
          <span className="ml-1.5">{rec ? 'Зупинити' : 'Надиктувати'}</span>
        </button>
        {(value || '').trim().length > 10 && !rec && <button type="button" className="btn btn-ghost !min-h-[38px] !px-3" disabled={busy} onClick={polish}>{busy ? 'Редагую…' : '✦ Причесати'}</button>}
        {undo != null && !busy && <button type="button" className="btn btn-ghost !min-h-[38px] !px-3" onClick={() => { onChange(undo); setUndo(null); setMsg('') }}>Повернути як було</button>}
      </div>
      {msg && <p className="text-[13px] italic text-[#efe6d8]/60 mt-2">{msg}</p>}
    </div>
  )
}

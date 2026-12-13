import React, { useCallback, useEffect, useMemo, useState } from 'react'
import Envelope from './Envelope.jsx'
import FairyStage from './FairyStage.jsx'
import { ROMAN_YEAR } from '../lib/util.js'

/*
  Вступ (раз за сеанс):
  1) темна зала, прожектор, золотий пил; у світлі — конверт-запрошення;
  2) печатка ламається, клапан відкидається, запрошення виїжджає;
  3) оксамитова завіса плавно розходиться в боки, збираючись у складки,
     ламбрекен піднімається — і за нею вже сам щоденник.
*/

export default function Curtain({ onDone }) {
  const [phase, setPhase] = useState('enter') // enter → open → part → done
  const reduce = useMemo(() => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches, [])
  const year = new Date().getFullYear()

  useEffect(() => { if (reduce) { const t = setTimeout(onDone, 300); return () => clearTimeout(t) } }, [reduce, onDone])
  useEffect(() => {
    if (reduce) return
    const next = { enter: ['open', 1500], open: ['part', 1700], part: ['done', 2100] }[phase]
    if (!next) { onDone(); return }
    const t = setTimeout(() => setPhase(next[0]), next[1])
    return () => clearTimeout(t)
  }, [phase, reduce, onDone])

  const advance = useCallback(() => setPhase((p) => (p === 'enter' ? 'open' : p === 'open' ? 'part' : p)), [])

  const dust = useMemo(() => Array.from({ length: 26 }, (_, i) => {
    let s = (i + 3) * 7919; const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280)
    return { left: 30 + r() * 40, top: 18 + r() * 60, size: 1.5 + r() * 2.5, delay: r() * 4, dur: 4 + r() * 4 }
  }), [])

  if (reduce) return <div className="stage-intro" style={{ background: '#0b2b2c', transition: 'opacity .3s', opacity: 0 }} />

  return (
    <div className={`stage-intro phase-${phase} ${phase === 'done' ? 'phase-part' : ''}`} onClick={advance} role="presentation">
      {/* за завісою — казкова сцена із зірками на нитках */}
      <div className="intro-stage-bg"><FairyStage className="absolute inset-0 w-full h-full" pos="50% 40%" shade="soft" /></div>
      {/* дві половини завіси: розходяться в боки й збираються в складки */}
      <div className="drape drape-l"><div className="velvet absolute inset-0" /><div className="drape-sheen" /><div className="drape-gather" /></div>
      <div className="drape drape-r"><div className="velvet absolute inset-0" /><div className="drape-sheen" /><div className="drape-gather" /></div>

      {/* ламбрекен */}
      <div className="pelmet">
        <svg viewBox="0 0 400 60" preserveAspectRatio="none" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="pm-v" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#b75d6e" /><stop offset=".6" stopColor="#f3bcc3" /><stop offset="1" stopColor="#e39aa7" /></linearGradient>
            <linearGradient id="pm-g" x1="0" x2="1"><stop offset="0" stopColor="#b5781a" /><stop offset=".3" stopColor="#fff3c4" /><stop offset=".55" stopColor="#e0b04a" /><stop offset=".8" stopColor="#fff0c0" /><stop offset="1" stopColor="#b5781a" /></linearGradient>
          </defs>
          <path d="M0 0 H400 V30 Q375 58 350 30 Q325 58 300 30 Q275 58 250 30 Q225 58 200 30 Q175 58 150 30 Q125 58 100 30 Q75 58 50 30 Q25 58 0 30Z" fill="url(#pm-v)" />
          <path d="M0 30 Q25 58 50 30 Q75 58 100 30 Q125 58 150 30 Q175 58 200 30 Q225 58 250 30 Q275 58 300 30 Q325 58 350 30 Q375 58 400 30" fill="none" stroke="url(#pm-g)" strokeWidth="2.4" />
          <path d="M0 7 H400" stroke="url(#pm-g)" strokeWidth="1.6" />
          {[50, 100, 150, 200, 250, 300, 350].map((x) => <g key={x}><circle cx={x} cy="30" r="3.4" fill="url(#pm-g)" /><path d={`M${x - 1.6} 33 L${x - 3} 44 H${x + 3} L${x + 1.6} 33Z`} fill="url(#pm-g)" /></g>)}
        </svg>
      </div>

      {/* світло й пил */}
      <div className="spot" />
      <div className="dust">{dust.map((d, i) => <i key={i} style={{ left: d.left + '%', top: d.top + '%', width: d.size, height: d.size, animationDelay: d.delay + 's', animationDuration: d.dur + 's' }} />)}</div>

      {/* запрошення */}
      <div className="intro-center">
        <div className="intro-kicker font-script">Сьогодні у програмі</div>
        <div className="intro-env">
          <Envelope state={phase === 'enter' ? 'closed' : 'open'} seal="T">
            <div className="invite-card">
              <div className="invite-frame" />
              <div className="smallcaps invite-small">запрошення до ложі</div>
              <div className="font-display uppercase invite-title foil">Театральний<br />щоденник</div>
              <div className="invite-orn">❦</div>
              <div className="smallcaps invite-small">сезон {ROMAN_YEAR(year)}</div>
            </div>
          </Envelope>
        </div>
        <button type="button" className="intro-cta smallcaps" onClick={(e) => { e.stopPropagation(); advance() }}>
          {phase === 'enter' ? 'зламати печатку' : 'підняти завісу'}
        </button>
      </div>
    </div>
  )
}

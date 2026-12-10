import React, { useCallback, useEffect, useMemo, useState } from 'react'
import Envelope from './Envelope.jsx'
import { ROMAN_YEAR } from '../lib/util.js'

/*
  Вступ (раз за сеанс):
  1) темна зала, прожектор, золотий пил; у світлі — конверт-запрошення;
  2) печатка ламається, клапан відкидається, запрошення виїжджає;
  3) оксамитова завіса розходиться «італійськими» драпуваннями вгору й у боки,
     ламбрекен піднімається — і за нею вже сам щоденник.
*/

const N = 28
// Точки краю лівої половини завіси (у % від екрана). Закрита: правий край і низ;
// піднята: дуга від верхнього внутрішнього кута до зовнішнього боку (як підвʼязана тасьмою).
function edge(open) {
  const W = 52, pts = []
  for (let i = 0; i <= N; i++) {
    const t = i / N
    if (!open) {
      const L = 100 + W, s = t * L
      pts.push(s <= 100 ? [W, s] : [W - (s - 100), 100])
    } else {
      const p0 = [W, 0], p1 = [W * 0.2, 30], p2 = [0, 64]
      const u = 1 - t
      pts.push([u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]])
    }
  }
  return pts
}
const poly = (pts, mirror) => `polygon(${mirror ? '100%' : '0%'} 0%, ${pts.map(([x, y]) => `${(mirror ? 100 - x : x).toFixed(2)}% ${y.toFixed(2)}%`).join(', ')})`

export default function Curtain({ onDone }) {
  const [phase, setPhase] = useState('enter') // enter → open → part → done
  const reduce = useMemo(() => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches, [])
  const year = new Date().getFullYear()

  const clips = useMemo(() => ({
    lc: poly(edge(false), false), lo: poly(edge(true), false),
    rc: poly(edge(false), true), ro: poly(edge(true), true),
  }), [])

  useEffect(() => { if (reduce) { const t = setTimeout(onDone, 300); return () => clearTimeout(t) } }, [reduce, onDone])
  useEffect(() => {
    if (reduce) return
    const next = { enter: ['open', 2000], open: ['part', 1900], part: ['done', 2600] }[phase]
    if (!next) { onDone(); return }
    const t = setTimeout(() => setPhase(next[0]), next[1])
    return () => clearTimeout(t)
  }, [phase, reduce, onDone])

  const advance = useCallback(() => setPhase((p) => (p === 'enter' ? 'open' : p === 'open' ? 'part' : p)), [])
  const parted = phase === 'part' || phase === 'done'

  const dust = useMemo(() => Array.from({ length: 26 }, (_, i) => {
    let s = (i + 3) * 7919; const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280)
    return { left: 30 + r() * 40, top: 18 + r() * 60, size: 1.5 + r() * 2.5, delay: r() * 4, dur: 4 + r() * 4 }
  }), [])

  if (reduce) return <div className="stage-intro" style={{ background: '#2a070d', transition: 'opacity .3s', opacity: 0 }} />

  return (
    <div className={`stage-intro phase-${phase}`} onClick={advance} role="presentation">
      {/* дві половини завіси */}
      {[['l', clips.lc, clips.lo], ['r', clips.rc, clips.ro]].map(([side, c, o]) => (
        <div key={side} className={`drape drape-${side}`} style={{ clipPath: parted ? o : c, WebkitClipPath: parted ? o : c }}>
          <div className="velvet absolute inset-0" />
          <div className="drape-sheen" />
          <div className="drape-gather" />
        </div>
      ))}
      {/* підвʼязки з китицями */}
      <Tassel className="tassel tassel-l" />
      <Tassel className="tassel tassel-r" />

      {/* ламбрекен */}
      <div className="pelmet">
        <svg viewBox="0 0 400 60" preserveAspectRatio="none" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="pm-v" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#2c070d" /><stop offset=".6" stopColor="#6b1c28" /><stop offset="1" stopColor="#8c2a37" /></linearGradient>
            <linearGradient id="pm-g" x1="0" x2="1"><stop offset="0" stopColor="#8d6a37" /><stop offset=".3" stopColor="#f3e3bd" /><stop offset=".55" stopColor="#a9834a" /><stop offset=".8" stopColor="#ead7a8" /><stop offset="1" stopColor="#8d6a37" /></linearGradient>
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

function Tassel({ className }) {
  return (
    <svg viewBox="0 0 40 120" className={className} aria-hidden="true">
      <defs><linearGradient id="ts-g" x1="0" x2="1"><stop offset="0" stopColor="#7a5a2c" /><stop offset=".45" stopColor="#f0dcae" /><stop offset="1" stopColor="#8d6a37" /></linearGradient></defs>
      <path d="M20 0 C 14 20, 26 34, 20 54" stroke="url(#ts-g)" strokeWidth="3" fill="none" />
      <circle cx="20" cy="60" r="7" fill="url(#ts-g)" />
      <path d="M14 66 Q20 62 26 66 L30 106 Q20 112 10 106Z" fill="url(#ts-g)" />
      {[13, 16, 19, 22, 25, 28].map((x) => <path key={x} d={`M${x} 70 L${x + (x - 20) * 0.15} 106`} stroke="#6b4e24" strokeWidth=".6" opacity=".55" />)}
      <path d="M11 72 H29" stroke="#6b4e24" strokeWidth="1" opacity=".5" />
    </svg>
  )
}

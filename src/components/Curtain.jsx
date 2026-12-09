import React, { useEffect, useState } from 'react'
import { WaxSeal } from './Ornaments.jsx'

/* Оксамитова завіса, що піднімається при вході (раз за сеанс) */
export default function Curtain({ onDone }) {
  const [up, setUp] = useState(false)
  useEffect(() => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    const t = setTimeout(() => setUp(true), reduce ? 50 : 1500)
    return () => clearTimeout(t)
  }, [])
  useEffect(() => { if (up) { const t = setTimeout(onDone, 2000); return () => clearTimeout(t) } }, [up, onDone])
  return (
    <div className={`curtain ${up ? 'up' : ''}`} onClick={() => setUp(true)} role="presentation">
      <div className="velvet absolute inset-0" />
      {/* ламбрекен */}
      <div className="absolute inset-x-0 top-0 h-[13vh] min-h-[84px]" style={{ background: 'radial-gradient(70% 130% at 50% -30%, #6e1c29 0 46%, #a03443 53%, #5a1420 58%, transparent 61%) 0 0 / 25% 100% repeat-x, linear-gradient(#5a1420, #3a0b12)' }} />
      <div className="fringe absolute inset-x-0 top-[13vh]" style={{ marginTop: -2 }} />
      <div className="fringe absolute inset-x-0 bottom-0" style={{ transform: 'scaleY(-1)' }} />
      <div className="curtain-fade absolute inset-0 grid place-items-center px-6 text-center">
        <div>
          <div className="font-script text-[#e6cf9f] text-[40px] leading-none">Сьогодні у програмі</div>
          <div className="font-display uppercase text-[#f4ead2] text-[clamp(40px,11vw,76px)] leading-[.95] mt-2">Театральний<br />щоденник</div>
          <div className="flex justify-center mt-6"><WaxSeal text="T" size={86} /></div>
          <button type="button" className="mt-6 smallcaps text-[#e6cf9f] text-[17px] tracking-[.18em] border-b border-[#e6cf9f]/60 pb-1" onClick={(e) => { e.stopPropagation(); setUp(true) }}>підняти завісу</button>
        </div>
      </div>
    </div>
  )
}

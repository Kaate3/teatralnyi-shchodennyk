import React from 'react'

/* Знак «Театрального щоденника»: арка сцени, у ній місяць-серп і зірка, під нею — рампа.
   Тонка лінія, щоб читався і в шапці, і на іконці застосунку. */
export function LogoMark({ size = 32, color = '#efe6d8', accent = '#e8b4b8', className = '' }) {
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} className={className} aria-hidden="true">
      <path d="M10 42 V20 A14 14 0 0 1 38 20 V42" fill="none" stroke={color} strokeWidth="1.6" />
      <path d="M14 42 V21 A10 10 0 0 1 34 21 V42" fill="none" stroke={color} strokeWidth=".8" opacity=".55" />
      <path d="M27.5 16.2 A7 7 0 1 0 27.5 29.8 A5.4 5.4 0 1 1 27.5 16.2 Z" fill={accent} />
      <path d="M30.5 25.5 l.75 1.7 1.75.25 -1.3 1.15 .35 1.8 -1.55 -.9 -1.55 .9 .35 -1.8 -1.3 -1.15 1.75 -.25z" fill={color} />
      <path d="M6 42 H42" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

export default function Logo({ compact = false, className = '' }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark size={compact ? 30 : 34} />
      <span className="font-display text-[19px] sm:text-[21px] leading-none tracking-[-.01em] text-[#efe6d8] whitespace-nowrap">Театральний <i className="text-[#e8b4b8]">щоденник</i></span>
    </span>
  )
}

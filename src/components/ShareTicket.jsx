import React, { useEffect, useState } from 'react'
import { fmtTime, MONTHS, WEEKDAYS, art } from '../lib/util.js'
import { fmtRating } from './Ornaments.jsx'

/* «Зберегти квиток картинкою»: сторіз 1080×1920 для Instagram, малюється на canvas */
export const W = 1080, H = 1920
export const VELVET = '#17403D', DEEP = '#071d1d', GOLD = '#d9bd84', CREAM = '#f6efdc', TERRA = '#D0607A', INK = '#1e1b16'
const hash = (s) => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) } return h >>> 0 }

export const FONTS = ['400 80px Forum', '400 60px "Marck Script"', '600 30px "Cormorant SC"', 'italic 500 34px "Cormorant Garamond"', '400 30px "Old Standard TT"', '700 30px "Old Standard TT"', '400 120px Oranienbaum', '600 28px Manrope']

export function loadImg(src) {
  return new Promise((res) => {
    if (!src) return res(null)
    const im = new Image()
    if (!src.startsWith('data:')) im.crossOrigin = 'anonymous'
    im.onload = () => res(im); im.onerror = () => res(null)
    im.src = src
  })
}

export function spaced(ctx, v) { if ('letterSpacing' in ctx) ctx.letterSpacing = v }

export function wrap(ctx, text, maxW, maxLines) {
  const words = String(text).split(/\s+/); const lines = []; let cur = ''
  for (const w of words) {
    const t = cur ? cur + ' ' + w : w
    if (ctx.measureText(t).width <= maxW || !cur) cur = t
    else { lines.push(cur); cur = w }
  }
  if (cur) lines.push(cur)
  if (lines.length > maxLines) { lines.length = maxLines; lines[maxLines - 1] += '…' }
  return lines
}

export function fitTitle(ctx, text, maxW, sizes) {
  for (const sz of sizes) {
    ctx.font = `400 ${sz}px Forum, Oranienbaum, serif`
    const lines = wrap(ctx, text.toUpperCase(), maxW, 99)
    if (lines.length <= 3 && lines.every((l) => ctx.measureText(l).width <= maxW)) return { sz, lines }
  }
  const sz = sizes[sizes.length - 1]; ctx.font = `400 ${sz}px Forum, Oranienbaum, serif`
  return { sz, lines: wrap(ctx, text.toUpperCase(), maxW, 3) }
}

function starPath(ctx, r) {
  ctx.beginPath()
  for (let k = 0; k < 10; k++) { const rr = k % 2 ? r * .45 : r; const a = -Math.PI / 2 + k * Math.PI / 5; ctx[k ? 'lineTo' : 'moveTo'](Math.cos(a) * rr, Math.sin(a) * rr) }
  ctx.closePath()
}
export function star(ctx, x, y, r, fill) {
  ctx.save(); ctx.translate(x, y); ctx.lineJoin = 'round'
  starPath(ctx, r); ctx.fillStyle = 'rgba(242,201,76,.12)'; ctx.fill(); ctx.strokeStyle = 'rgba(242,201,76,.6)'; ctx.lineWidth = 3; ctx.stroke()
  if (fill > 0) {
    ctx.save(); ctx.beginPath(); ctx.rect(-r, -r, 2 * r * fill, 2 * r); ctx.clip()
    const g = ctx.createLinearGradient(-r, -r, r, r); g.addColorStop(0, '#fff3c4'); g.addColorStop(.45, '#f2c94c'); g.addColorStop(1, '#c98a1e')
    ctx.shadowColor = 'rgba(255,214,110,.8)'; ctx.shadowBlur = 24
    starPath(ctx, r); ctx.fillStyle = g; ctx.fill(); ctx.restore()
  }
  ctx.restore()
}

function background(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0b2b2c'); g.addColorStop(.5, '#134240'); g.addColorStop(1, DEEP)
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H)
  // складки смарагдового оксамиту
  for (let x = -60; x < W + 60; x += 90) {
    const f = ctx.createLinearGradient(x, 0, x + 90, 0)
    f.addColorStop(0, 'rgba(0,0,0,.25)'); f.addColorStop(.5, 'rgba(159,224,210,.08)'); f.addColorStop(1, 'rgba(0,0,0,.25)')
    ctx.fillStyle = f; ctx.fillRect(x, 0, 90, H)
  }
  const r = ctx.createRadialGradient(W / 2, H * .42, 60, W / 2, H * .42, H * .62)
  r.addColorStop(0, 'rgba(255,226,170,.28)'); r.addColorStop(1, 'rgba(0,0,0,.4)')
  ctx.fillStyle = r; ctx.fillRect(0, 0, W, H)
  // зірки на нитках
  let sd = 5; const rnd = () => ((sd = (sd * 9301 + 49297) % 233280) / 233280)
  for (let i = 0; i < 14; i++) {
    const x = 70 + i * 72 + rnd() * 30, len = 160 + rnd() * 260
    ctx.strokeStyle = 'rgba(233,207,142,.45)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, len); ctx.stroke()
    star(ctx, x, len + 14, 12 + rnd() * 12, 1)
  }
  for (let i = 0; i < 70; i++) { ctx.fillStyle = `rgba(255,241,201,${.2 + rnd() * .6})`; ctx.beginPath(); ctx.arc(rnd() * W, 120 + rnd() * (H - 300), 1 + rnd() * 2.5, 0, Math.PI * 2); ctx.fill() }
  // рожевий атласний ламбрекен
  const v = ctx.createLinearGradient(0, 0, 0, 150); v.addColorStop(0, '#c46f7d'); v.addColorStop(.6, '#f7cfd2'); v.addColorStop(1, '#d47f8d')
  ctx.fillStyle = v; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W, 0); ctx.lineTo(W, 40)
  for (let x = W; x > 0; x -= 135) ctx.quadraticCurveTo(x - 67, 170, x - 135, 40)
  ctx.closePath(); ctx.fill()
  ctx.strokeStyle = GOLD; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(W, 40)
  for (let x = W; x > 0; x -= 135) ctx.quadraticCurveTo(x - 67, 170, x - 135, 40)
  ctx.stroke()
  for (let x = W - 67; x > 0; x -= 135) star(ctx, x, 112, 14, 1)
  ctx.fillStyle = GOLD; ctx.fillRect(0, 0, W, 10)
  // рамка
  ctx.strokeStyle = 'rgba(217,189,132,.5)'; ctx.lineWidth = 2; ctx.strokeRect(36, 170, W - 72, H - 206)
}

export function poster(ctx, im, x, y, w, h) {
  ctx.save()
  ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 24
  ctx.fillStyle = GOLD; ctx.fillRect(x - 18, y - 18, w + 36, h + 36)
  ctx.restore()
  ctx.strokeStyle = '#8a6a37'; ctx.lineWidth = 3; ctx.strokeRect(x - 9, y - 9, w + 18, h + 18)
  // cover
  const s = Math.max(w / im.width, h / im.height); const sw = w / s, sh = h / s
  ctx.drawImage(im, (im.width - sw) / 2, (im.height - sh) / 2, sw, sh, x, y, w, h)
}

function ticket({ show, theatre, used }) {
  const TW = 940, TH = 560, SX = 680 // лінія відриву
  const c = document.createElement('canvas'); c.width = TW; c.height = TH
  const t = c.getContext('2d')
  const dt = show.starts_at ? new Date(show.starts_at) : null
  const e = show.entry || {}
  const h = hash(show.id)
  // основа
  t.fillStyle = CREAM; t.fillRect(0, 0, SX, TH)
  const st = t.createLinearGradient(SX, 0, TW, TH); st.addColorStop(0, '#23615b'); st.addColorStop(1, '#0d2f2d')
  t.fillStyle = st; t.fillRect(SX, 0, TW - SX, TH)
  // гільйош
  t.save(); t.translate(SX - 120, TH / 2); t.strokeStyle = 'rgba(23,64,61,.09)'; t.lineWidth = 1
  for (let a = 0; a < 180; a += 5) { t.save(); t.rotate(a * Math.PI / 180); t.beginPath(); t.ellipse(0, 0, 250, 92, 0, 0, Math.PI * 2); t.stroke(); if (a % 10) { t.beginPath(); t.ellipse(0, 0, 140, 54, 0, 0, Math.PI * 2); t.stroke() } t.restore() }
  t.restore()
  // рамки
  t.strokeStyle = 'rgba(201,162,74,.9)'; t.lineWidth = 3; t.strokeRect(22, 22, SX - 44, TH - 44)
  t.lineWidth = 1; t.strokeRect(30, 30, SX - 60, TH - 60)
  t.strokeStyle = 'rgba(232,206,150,.55)'; t.strokeRect(SX + 26, 22, TW - SX - 48, TH - 44)
  // текст основної частини
  const L = 60, R = SX - 60
  t.fillStyle = VELVET; t.textBaseline = 'alphabetic'
  t.font = '600 28px "Cormorant SC", serif'; spaced(t, '4px')
  t.fillText(wrap(t, (theatre || 'Театр').toUpperCase(), R - L, 1)[0], L, 82)
  spaced(t, '0px')
  t.fillStyle = 'rgba(23,64,61,.35)'; t.fillRect(L, 98, R - L, 1.5)
  t.fillStyle = TERRA; t.font = '400 50px "Marck Script", cursive'; t.fillText('Вхідний квиток', L, 160)
  const { sz, lines } = fitTitle(t, show.title || '', R - L, [76, 66, 58, 50, 44])
  t.fillStyle = VELVET
  let y = 160 + sz * .95
  lines.forEach((l) => { t.fillText(l, L, y); y += sz * .98 })
  if (show.playwright) { t.fillStyle = 'rgba(43,34,53,.7)'; t.font = 'italic 500 30px "Cormorant Garamond", serif'; t.fillText(wrap(t, show.playwright, R - L, 1)[0], L, y + 4) }
  // сітка
  const gy = TH - 150, cols = [['Дата', dt ? `${dt.getDate()} ${MONTHS[dt.getMonth()]}` : '—', 2.1], ['Початок', dt ? fmtTime(show.starts_at) : '—', 1.1], ['Ряд', e.seat_row || '—', .8], ['Місце', e.seat_number || '—', .9]]
  t.fillStyle = 'rgba(23,64,61,.4)'; t.fillRect(L, gy, R - L, 1.5); t.fillRect(L, gy + 88, R - L, 1.5)
  const tot = cols.reduce((a, c) => a + c[2], 0); let cx = L
  cols.forEach(([k, v, w], i) => {
    const cw = (R - L) * w / tot
    if (i) { t.fillStyle = 'rgba(23,64,61,.3)'; t.fillRect(cx, gy + 10, 1.5, 68) }
    t.fillStyle = 'rgba(43,34,53,.6)'; t.font = '600 20px "Cormorant SC", serif'; spaced(t, '2px'); t.fillText(k.toUpperCase(), cx + (i ? 14 : 0), gy + 30); spaced(t, '0px')
    t.fillStyle = VELVET; t.font = '700 32px "Old Standard TT", serif'; t.fillText(wrap(t, String(v), cw - 18, 1)[0], cx + (i ? 14 : 0), gy + 72)
    cx += cw
  })
  t.fillStyle = 'rgba(43,34,53,.7)'; t.font = 'italic 500 24px "Cormorant Garamond", serif'
  t.fillText(show.stage || 'Глядацька зала', L, TH - 38)
  if (e.price) { t.textAlign = 'right'; t.fillStyle = VELVET; t.font = '700 26px "Old Standard TT", serif'; t.fillText(`${e.price} грн`, R, TH - 38); t.textAlign = 'left' }
  // серія
  t.save(); t.translate(SX - 38, TH / 2); t.rotate(-Math.PI / 2); t.textAlign = 'center'; t.fillStyle = '#B8506A'; t.font = '400 20px "Old Standard TT", serif'; spaced(t, '4px')
  t.fillText(`ТЩ № ${String(h % 1000000).padStart(6, '0')}`, 0, 0); t.restore(); spaced(t, '0px')
  // контроль
  const mx = SX + (TW - SX) / 2
  t.textAlign = 'center'; t.fillStyle = '#e9d3a1'
  t.font = '600 22px "Cormorant SC", serif'; spaced(t, '7px'); t.fillText('КОНТРОЛЬ', mx + 3, 82); spaced(t, '0px')
  if (dt) {
    t.font = '400 30px "Old Standard TT", serif'; spaced(t, '3px'); t.fillText(MONTHS[dt.getMonth()].toUpperCase(), mx, 160); spaced(t, '0px')
    t.font = '400 130px Oranienbaum, serif'; t.fillText(String(dt.getDate()), mx, 285)
    t.font = 'italic 500 26px "Cormorant Garamond", serif'; t.fillText(WEEKDAYS[dt.getDay()], mx, 325)
  }
  t.font = '600 22px "Cormorant SC", serif'; spaced(t, '2px')
  t.fillText(`РЯД ${e.seat_row || '—'} · МІСЦЕ ${e.seat_number || '—'}`, mx, 385); spaced(t, '0px')
  // штрихкод
  let s = h || 1; const rnd = () => ((s = (Math.imul(s, 1103515245) + 12345) >>> 0) / 4294967296)
  let bx = mx - 95; while (bx < mx + 95) { const w = rnd() < .55 ? 2 : rnd() < .7 ? 4 : 6; t.fillRect(bx, 420, w, 64); bx += w + (rnd() < .6 ? 3 : 5) }
  t.font = '400 16px "Old Standard TT", serif'; spaced(t, '4px'); t.fillText(String(h).slice(0, 10), mx, 510); spaced(t, '0px'); t.textAlign = 'left'
  // штамп «Погашено»
  if (used) {
    t.save(); t.translate(480, 285); t.rotate(-.24); t.globalAlpha = .78; t.strokeStyle = '#B8506A'; t.fillStyle = '#B8506A'
    t.lineWidth = 5; t.beginPath(); t.arc(0, 0, 92, 0, Math.PI * 2); t.stroke(); t.lineWidth = 2; t.beginPath(); t.arc(0, 0, 80, 0, Math.PI * 2); t.stroke()
    t.textAlign = 'center'; t.font = '700 30px "Old Standard TT", serif'; spaced(t, '3px'); t.fillText('ПОГАШЕНО', 0, 10)
    t.font = '600 16px "Cormorant SC", serif'; t.fillText(dt ? `${dt.getDate()}.${String(dt.getMonth() + 1).padStart(2, '0')}.${dt.getFullYear()}` : '', 0, 42); t.restore(); spaced(t, '0px')
  }
  // перфорація і вирізи
  t.globalCompositeOperation = 'destination-out'
  for (let py = 46; py < TH - 40; py += 22) { t.beginPath(); t.arc(SX, py, 4, 0, Math.PI * 2); t.fill() }
  t.beginPath(); t.arc(SX, 0, 30, 0, Math.PI * 2); t.fill(); t.beginPath(); t.arc(SX, TH, 30, 0, Math.PI * 2); t.fill()
  t.beginPath(); t.arc(0, TH / 2, 26, 0, Math.PI * 2); t.fill(); t.beginPath(); t.arc(TW, TH / 2, 26, 0, Math.PI * 2); t.fill()
  return c
}

/* Фото-сцена як тло сторіз: накривається оксамитовим затемненням, щоб текст читався */
export async function photoBackdrop(ctx, img = 'stage.jpg', dim = .55) {
  const im = await loadImg(art(img))
  if (!im) return
  const s = Math.max(W / im.width, H / im.height); const sw = W / s, sh = H / s
  ctx.drawImage(im, (im.width - sw) / 2, (im.height - sh) / 2, sw, sh, 0, 0, W, H)
  const g = ctx.createLinearGradient(0, 0, 0, H)
  g.addColorStop(0, `rgba(6,20,20,${dim * .7})`); g.addColorStop(.45, `rgba(6,20,20,${dim})`); g.addColorStop(1, `rgba(6,20,20,${Math.min(.95, dim + .3)})`)
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H)
}

export async function drawStory({ show, theatre, user }) {
  await Promise.all(FONTS.map((f) => document.fonts.load(f, 'АаБбЯя0').catch(() => {})))
  const c = document.createElement('canvas'); c.width = W; c.height = H
  const ctx = c.getContext('2d')
  background(ctx)
  await photoBackdrop(ctx, 'stage.jpg', .6)
  const e = show.entry || {}
  const used = e.status === 'seen'
  ctx.textAlign = 'center'; ctx.fillStyle = GOLD
  ctx.font = '400 74px "Marck Script", cursive'; ctx.fillText('Театральний щоденник', W / 2, 268)
  ctx.font = '600 26px "Cormorant SC", serif'; spaced(ctx, '8px')
  ctx.fillText(used ? 'МІЙ ВЕЧІР У ТЕАТРІ' : 'ЙДУ В ТЕАТР', W / 2 + 4, 318); spaced(ctx, '0px')
  const im = await loadImg(show.poster_url)
  let ty
  if (im) {
    const pw = 440, ph = 620
    poster(ctx, im, (W - pw) / 2, 380, pw, ph)
    ty = 1080
  } else {
    // без постера — великий вензель
    ctx.fillStyle = 'rgba(217,189,132,.85)'; ctx.font = '400 330px Oranienbaum, serif'; ctx.fillText((show.title || '?')[0].toUpperCase(), W / 2, 760)
    ctx.strokeStyle = 'rgba(217,189,132,.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(W / 2, 650, 230, 0, Math.PI * 2); ctx.stroke()
    ty = 960
  }
  const tk = ticket({ show, theatre, used })
  ctx.save(); ctx.translate(W / 2, ty + tk.height / 2); ctx.rotate(-.025); ctx.scale(.93, .93)
  ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 20
  ctx.drawImage(tk, -tk.width / 2, -tk.height / 2); ctx.restore()
  let y = ty + tk.height + 90
  if (used && e.rating) {
    const n = e.rating / 2
    for (let i = 0; i < 5; i++) star(ctx, W / 2 - 200 + i * 100, y - 20, 40, Math.max(0, Math.min(1, n - i)))
    ctx.fillStyle = GOLD; ctx.font = '400 40px Forum, serif'; ctx.fillText(`${fmtRating(e.rating)} / 10`, W / 2, y + 60)
    y += 120
  }
  if (e.quote) {
    ctx.fillStyle = 'rgba(246,239,220,.92)'; ctx.font = 'italic 500 40px "Cormorant Garamond", serif'
    wrap(ctx, `«${e.quote}»`, W - 220, 2).forEach((l) => { ctx.fillText(l, W / 2, y); y += 48 })
  }
  ctx.fillStyle = 'rgba(217,189,132,.85)'; ctx.font = '600 26px Manrope, sans-serif'
  if (user?.username) ctx.fillText(`@${user.username}`, W / 2, H - 96)
  return c
}

/* Кнопка «поділитися картинкою»: draw() малює canvas 1080×1920, далі Instagram або завантаження */
export function ShareImage({ draw, name, title, label = 'Поділитися', busyLabel = 'Малюю…', className = 'btn btn-ghost', alt = 'Картинка для сторіз', children }) {
  const [state, setState] = useState(null) // null | 'busy' | {url, blob} | {error}
  useEffect(() => () => { if (state?.url) URL.revokeObjectURL(state.url) }, [state])
  const make = async (e) => {
    e?.stopPropagation(); setState('busy')
    try {
      const c = await draw()
      const blob = await new Promise((r) => c.toBlob(r, 'image/png'))
      if (!blob) throw new Error('blob')
      setState({ blob, url: URL.createObjectURL(blob) })
    } catch { setState({ error: 'Не вдалося намалювати картинку. Спробуйте ще раз.' }) }
  }
  const file = state?.blob && new File([state.blob], name, { type: 'image/png' })
  const canShare = !!(file && navigator.canShare?.({ files: [file] }))
  const share = async () => { try { await navigator.share({ files: [file], title }) } catch {} }
  return (
    <>
      <button type="button" className={className} onClick={make} disabled={state === 'busy'}>{state === 'busy' ? busyLabel : (children || label)}</button>
      {state?.error && <p className="ui-hint text-terra mt-2">{state.error}</p>}
      {state?.url && (
        <div className="fixed inset-0 z-[80] bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center p-4 gap-4" role="dialog" aria-label={alt} onClick={(e) => { e.stopPropagation(); setState(null) }} onPointerDown={(e) => e.stopPropagation()}>
          <img src={state.url} alt={alt} className="max-h-[72vh] w-auto rounded-xl shadow-2xl" onClick={(e) => e.stopPropagation()} />
          <div className="flex gap-2 flex-wrap justify-center" onClick={(e) => e.stopPropagation()}>
            {canShare && <button className="btn btn-primary" onClick={share}>Поділитися в Instagram</button>}
            <a className={`btn ${canShare ? 'btn-ghost' : 'btn-primary'}`} href={state.url} download={name}>Завантажити</a>
            <button className="btn btn-ghost" onClick={() => setState(null)}>Закрити</button>
          </div>
          <p className="ui-hint !text-[#f6e9d6]/80 text-center max-w-xs">Формат 9:16 для сторіз. На телефоні «Поділитися» відкриває Instagram одразу; також можна натиснути й потримати картинку, щоб зберегти.</p>
        </div>
      )}
    </>
  )
}

export function ShareTicket({ show, theatre, user, className = '' }) {
  const name = `kvytok-${(show.title || 'teatr').toLowerCase().replace(/[^a-zа-яіїєґ0-9]+/gi, '-').slice(0, 40)}.png`
  return <ShareImage draw={() => drawStory({ show, theatre, user })} name={name} title={show.title} label="Зберегти квиток картинкою" busyLabel="Малюю квиток…" className={`btn btn-ghost ${className}`} alt={`Квиток на «${show.title}» для сторіз`} />
}

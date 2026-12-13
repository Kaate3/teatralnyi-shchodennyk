import React from 'react'
import { createRoot } from 'react-dom/client'
import 'leaflet/dist/leaflet.css'
import './index.css'
import App from './App.jsx'

// вершковий папір з дрібними золотими й рожевими зірочками
const sparkles = (() => {
  let s = 7; const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280)
  const star = (x, y, k, c, o) => `<path transform='translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${k.toFixed(2)})' d='M0 -6 C.6 -1.4 1.4 -.6 6 0 C1.4 .6 .6 1.4 0 6 C-.6 1.4 -1.4 .6 -6 0 C-1.4 -.6 -.6 -1.4 0 -6Z' fill='${c}' opacity='${o.toFixed(2)}'/>`
  let out = ''
  for (let i = 0; i < 26; i++) out += star(r() * 420, r() * 420, .5 + r() * .9, r() < .55 ? '%23C9A24A' : '%23E79AA7', .25 + r() * .35)
  for (let i = 0; i < 40; i++) out += `<circle cx='${(r() * 420).toFixed(1)}' cy='${(r() * 420).toFixed(1)}' r='${(.5 + r() * .9).toFixed(2)}' fill='%23C9A24A' opacity='${(.15 + r() * .25).toFixed(2)}'/>`
  return `url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='420' height='420'>${out}</svg>")`
})()
document.documentElement.style.setProperty('--paper-img', sparkles)
// Застосунок на телефон: сервіс-воркер і запам'ятати пропозицію встановлення (Android/Chrome)
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); window.__installPrompt = e; window.dispatchEvent(new Event('td-install')) })
window.addEventListener('appinstalled', () => { window.__installPrompt = null; window.dispatchEvent(new Event('td-install')) })
if (import.meta.env.PROD && 'serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}))
}

createRoot(document.getElementById('root')).render(<App />)

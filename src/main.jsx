import React from 'react'
import { createRoot } from 'react-dom/client'
import 'leaflet/dist/leaflet.css'
import './index.css'
import App from './App.jsx'
import { art } from './lib/util.js'

document.documentElement.style.setProperty('--paper-img', `url("${art('paper.jpg')}")`)
// Застосунок на телефон: сервіс-воркер і запам'ятати пропозицію встановлення (Android/Chrome)
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); window.__installPrompt = e; window.dispatchEvent(new Event('td-install')) })
window.addEventListener('appinstalled', () => { window.__installPrompt = null; window.dispatchEvent(new Event('td-install')) })
if (import.meta.env.PROD && 'serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}))
}

createRoot(document.getElementById('root')).render(<App />)

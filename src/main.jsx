import React from 'react'
import { createRoot } from 'react-dom/client'
import 'leaflet/dist/leaflet.css'
import './index.css'
import App from './App.jsx'
import { art } from './lib/util.js'

document.documentElement.style.setProperty('--paper-img', `url("${art('paper.jpg')}")`)
createRoot(document.getElementById('root')).render(<App />)

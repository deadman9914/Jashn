import React from 'react'
import { createRoot } from 'react-dom/client'
import './styles.css'
import './invite.css'
import './lib/install' // starts listening for the browser's "install this app" offer straight away
import App from './App.jsx'

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}))
}

createRoot(document.getElementById('root')).render(<React.StrictMode><App /></React.StrictMode>)

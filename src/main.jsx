import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

const isNpkViewer = new URLSearchParams(window.location.search).get('view') === 'npk'

// Remove registrations and cached shell data left by the former PWA build.
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.getRegistrations()
    .then(registrations => Promise.all(registrations.map(registration => registration.unregister())))
    .catch(error => console.error('Could not remove old service workers:', error))
}

if ('caches' in window) {
  caches.keys()
    .then(names => Promise.all(
      names.filter(name => name.startsWith('wochenplan-shell-')).map(name => caches.delete(name))
    ))
    .catch(error => console.error('Could not remove old app caches:', error))
}


if (!isNpkViewer) {
  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}

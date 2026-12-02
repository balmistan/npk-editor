import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

const isNpkViewer = new URLSearchParams(window.location.search).get('view') === 'npk'

if ('serviceWorker' in navigator) {\n  window.addEventListener('load', () => {\n    navigator.serviceWorker.register('./sw.js').catch(error => {\n      console.error('Service worker registration failed:', error)\n    })\n  })\n}\n\nif (!isNpkViewer) {
  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}

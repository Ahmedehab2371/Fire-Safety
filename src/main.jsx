import React, { useState, useEffect } from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import { AuthProvider } from './context/AuthContext'
import SplashScreen from './components/SplashScreen'
import './styles.css'

function Root() {
  const [splashDone, setSplashDone] = useState(false)
  const [appReady, setAppReady] = useState(false)

  // Signal splash to fade once app signals readiness
  useEffect(() => {
    if (appReady && window.__splashReady) {
      window.__splashReady()
    }
  }, [appReady])

  // Minimal readiness: wait for DOMContentLoaded + short tick
  // so Firebase auth starts without artificial delays
  useEffect(() => {
    const signal = () => setAppReady(true)
    if (document.readyState === 'complete') {
      // Already loaded — just give Firebase one event-loop tick
      setTimeout(signal, 400)
    } else {
      window.addEventListener('load', () => setTimeout(signal, 400), { once: true })
    }
  }, [])

  return (
    <>
      {!splashDone && <SplashScreen onDone={() => setSplashDone(true)} />}
      <AuthProvider>
        <App />
      </AuthProvider>
    </>
  )
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Root />
  </React.StrictMode>
)

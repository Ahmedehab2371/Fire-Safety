import React, { useState } from 'react'
import { useAuth } from '../context/AuthContext'

export default function InspectorLogin() {
  const { doLogin } = useAuth()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [err,     setErr]       = useState(false)
  const [loading, setLoading]   = useState(false)

  async function handleLogin() {
    setErr(false)
    if (!username || !password) { setErr(true); return }
    setLoading(true)
    try {
      await doLogin(username.trim().toLowerCase(), password)
      setUsername(''); setPassword('')
    } catch {
      setErr(true)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="screen active">
      <div className="login-wrap">
        <div className="login-card">
          <div className="login-header">
            <div className="login-badge">🔐 Secure Access</div>
            <div className="login-title">Inspector Login</div>
            <div className="login-sub">DP World Fire Safety — Authorized Inspectors Only</div>
          </div>
          {err && <div className="err-msg" style={{display:'block'}}>Incorrect username or password.</div>}
          <div className="fg">
            <label>Username</label>
            <input type="text" placeholder="your.username" autoComplete="username"
              value={username} onChange={e => setUsername(e.target.value)}
              onKeyDown={e => e.key==='Enter' && handleLogin()} />
          </div>
          <div className="fg">
            <label>Password</label>
            <input type="password" placeholder="Enter your password" autoComplete="current-password"
              value={password} onChange={e => setPassword(e.target.value)}
              onKeyDown={e => e.key==='Enter' && handleLogin()} />
          </div>
          <button className="btn btn-gold" onClick={handleLogin} disabled={loading}>
            {loading ? <><span className="spinner"></span> Verifying...</> : 'Login →'}
          </button>
        </div>
      </div>
    </div>
  )
}

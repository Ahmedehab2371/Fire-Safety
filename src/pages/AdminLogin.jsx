import React, { useState } from 'react'
import { useAuth } from '../context/AuthContext'

export default function AdminLogin() {
  const { doAdminLogin } = useAuth()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [err, setErr]           = useState(false)

  function handleLogin() {
    setErr(false)
    const ok = doAdminLogin(username.trim(), password)
    if (!ok) { setErr(true) } else { setUsername(''); setPassword('') }
  }

  return (
    <div className="screen active">
      <div className="login-wrap">
        <div className="login-card">
          <div className="login-header">
            <div className="login-badge" style={{background:'#7f1d1d'}}>🛡️ Admin Access</div>
            <div className="login-title" style={{color:'#7f1d1d'}}>Admin Login</div>
            <div className="login-sub">DP World Fire Safety — Management Only</div>
          </div>
          {err && <div className="err-msg" style={{display:'block'}}>Incorrect username or password.</div>}
          <div className="fg">
            <label>Username</label>
            <input type="text" placeholder="admin" autoComplete="username"
              value={username} onChange={e => setUsername(e.target.value)}
              onKeyDown={e => e.key==='Enter' && handleLogin()} />
          </div>
          <div className="fg">
            <label>Password</label>
            <input type="password" placeholder="Enter admin password"
              value={password} onChange={e => setPassword(e.target.value)}
              onKeyDown={e => e.key==='Enter' && handleLogin()} />
          </div>
          <button className="btn btn-red" onClick={handleLogin}>Admin Login →</button>
        </div>
      </div>
    </div>
  )
}

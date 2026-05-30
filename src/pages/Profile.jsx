import React, { useState } from 'react'
import { useAuth } from '../context/AuthContext'

export default function Profile() {
  const { db, currentUser, showToast } = useAuth()
  const [curPw, setCurPw] = useState('')
  const [newPw, setNewPw] = useState('')
  const [cfPw,  setCfPw]  = useState('')
  const [alert, setAlert] = useState({ type: '', msg: '' })

  const initials = currentUser?.name
    ? currentUser.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0,2)
    : '??'

  async function changePassword() {
    setAlert({ type:'', msg:'' })
    if (!curPw||!newPw||!cfPw) { setAlert({type:'err',msg:'Please fill in all fields.'}); return }
    if (newPw.length<6)        { setAlert({type:'err',msg:'New password must be at least 6 characters.'}); return }
    if (newPw!==cfPw)          { setAlert({type:'err',msg:'Passwords do not match.'}); return }
    try {
      const snap = await db.ref('users/'+currentUser.key).once('value')
      const u = snap.val()
      if (!u || u.password!==curPw) { setAlert({type:'err',msg:'Current password is incorrect.'}); return }
      await db.ref('users/'+currentUser.key).update({password: newPw})
      setCurPw(''); setNewPw(''); setCfPw('')
      setAlert({type:'ok',msg:'✅ Password updated successfully!'})
    } catch(e) { setAlert({type:'err',msg:'Error: '+e.message}) }
  }

  return (
    <div className="screen active">
      <div className="page">
        <div className="card" style={{textAlign:'center',padding:28}}>
          <div className="avatar">{initials}</div>
          <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:22,fontWeight:800,color:'var(--dp)'}}>{currentUser?.name}</div>
          <div style={{fontSize:11,color:'var(--gray)',marginTop:3}}>@{currentUser?.name?.toLowerCase().replace(/\s+/g,'.')}</div>
          <div style={{marginTop:12}}><span className="badge b-success">● Active Inspector</span></div>
        </div>
        <div className="card">
          <div className="card-title">🔒 Change Password</div>
          {alert.type==='ok'  && <div className="alert alert-s" style={{display:'block'}}>{alert.msg}</div>}
          {alert.type==='err' && <div className="alert alert-d" style={{display:'block'}}>{alert.msg}</div>}
          <div className="fg"><label>Current Password</label><input type="password" placeholder="Enter current password" value={curPw} onChange={e=>setCurPw(e.target.value)}/></div>
          <div className="fg"><label>New Password</label><input type="password" placeholder="Min 6 characters" value={newPw} onChange={e=>setNewPw(e.target.value)}/></div>
          <div className="fg"><label>Confirm New Password</label><input type="password" placeholder="Re-enter new password" value={cfPw} onChange={e=>setCfPw(e.target.value)}/></div>
          <button className="btn btn-primary" onClick={changePassword}>Update Password</button>
        </div>
      </div>
    </div>
  )
}

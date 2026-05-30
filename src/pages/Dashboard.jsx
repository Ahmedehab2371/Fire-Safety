import React, { useState, useEffect, useCallback } from 'react'
import { useAuth } from '../context/AuthContext'

const INSP_ITEMS = ['Physical Condition','Safety Pin','Handle','Hose','Gauge Pressure','Easy Access','Proper Installation']
const LOCATIONS  = ['Warehouse A','Warehouse B','Warehouse C','Admin Building 1st Floor','Admin Building 2nd Floor','Main Gate','Container Yard Caravan','Exit Gate']
const EXT_TYPES  = ['CO2','Dry Powder','Foam','Wet Chemical']

export default function Dashboard() {
  const { currentUser, db, MONTH_NAMES } = useAuth()
  const [tab, setTab] = useState('add')

  const [monthCount, setMonthCount] = useState(0)
  const [monthLabel, setMonthLabel] = useState('')
  const [daysLeft,   setDaysLeft]   = useState(0)
  const [barPct,     setBarPct]     = useState(0)
  const [myTotal,    setMyTotal]    = useState(0)
  const [myApproved, setMyApproved] = useState(0)
  const [myRejected, setMyRejected] = useState(0)

  const loadStats = useCallback(async () => {
    if (!db || !currentUser) return
    const now  = new Date()
    const yr   = now.getFullYear()
    const mo   = now.getMonth()
    setMonthLabel(MONTH_NAMES[mo] + ' ' + yr)
    setDaysLeft(Math.ceil((new Date(yr, mo+1, 1) - now) / 86400000))
    try {
      const [curSnap, histSnap] = await Promise.all([
        db.ref('extinguishers').once('value'),
        db.ref('history').once('value'),
      ])
      let count=0, all=0, appr=0, rej=0
      const check = r => {
        if (!r||!r.savedAt||r.inspector!==currentUser.name) return
        all++
        if (r.status==='Approved') appr++
        if (r.status==='Rejected') rej++
        const d=new Date(r.savedAt)
        if (d.getFullYear()===yr && d.getMonth()===mo) count++
      }
      curSnap.forEach(c  => check(c.val()))
      histSnap.forEach(c => check(c.val()))
      setMonthCount(count); setBarPct(Math.min(count/30*100,100))
      setMyTotal(all); setMyApproved(appr); setMyRejected(rej)
    } catch {}
  }, [db, currentUser, MONTH_NAMES])

  useEffect(() => { loadStats() }, [loadStats])

  return (
    <div className="screen active">
      {/* Welcome band */}
      <div style={{background:'var(--dp)',padding:'16px 16px 32px',marginBottom:-18}}>
        <div style={{maxWidth:600,margin:'0 auto'}}>
          <div style={{fontSize:10,fontWeight:700,letterSpacing:'.12em',textTransform:'uppercase',color:'rgba(255,255,255,.45)',marginBottom:4}}>Inspector Portal</div>
          <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:22,fontWeight:800,color:'#fff',lineHeight:1.1}}>
            Welcome back, {currentUser?.name}
          </div>
        </div>
      </div>

      <div className="page" style={{position:'relative'}}>
        {/* Month card */}
        {(monthCount>0||myTotal>0) && (
          <div className="month-card">
            <div className="month-card-top">
              <div>
                <div className="month-card-label">My Inspections This Month</div>
                <div className="month-card-count">{monthCount}<span> insp.</span></div>
              </div>
              <div className="month-card-badge">{monthLabel}</div>
            </div>
            <div className="month-card-bar-bg">
              <div className="month-card-bar-fill" style={{width:barPct+'%'}}></div>
            </div>
            <div className="month-card-meta">
              <span>Total: {myTotal} | ✅ {myApproved} | ❌ {myRejected}</span>
              <span>{daysLeft} day{daysLeft!==1?'s':''} left</span>
            </div>
          </div>
        )}

        <div className="tabs">
          <button className={`tab${tab==='add'  ? ' active':''}`} onClick={() => setTab('add')}>➕ Add Inspection</button>
          <button className={`tab${tab==='hist' ? ' active':''}`} onClick={() => setTab('hist')}>📋 History</button>
        </div>

        {tab==='add'  && <AddPanel loadStats={loadStats} />}
        {tab==='hist' && <HistoryPanel />}
      </div>
    </div>
  )
}

function AddPanel({ loadStats }) {
  const { db, currentUser, showToast, fmtDate } = useAuth()
  const [num,      setNum]      = useState('')
  const [type,     setType]     = useState('')
  const [loc,      setLoc]      = useState('')
  const [cap,      setCap]      = useState('')
  const [serial,   setSerial]   = useState('')
  const [date,     setDate]     = useState(() => new Date().toISOString().slice(0,10))
  const [status,   setStatus]   = useState('')
  const [repSerial,setRepSerial]= useState('')
  const [checked,  setChecked]  = useState([])
  const [saving,   setSaving]   = useState(false)
  const [alert,    setAlert]    = useState({type:'',msg:''})
  const [dupMsg,   setDupMsg]   = useState('')

  const toggleItem = item => setChecked(p => p.includes(item)?p.filter(i=>i!==item):[...p,item])

  function clearForm() {
    setNum(''); setType(''); setLoc(''); setCap(''); setSerial('')
    setDate(new Date().toISOString().slice(0,10))
    setStatus(''); setRepSerial(''); setChecked([])
    setAlert({type:'',msg:''}); setDupMsg('')
  }

  async function save() {
    if (!db||!currentUser) { showToast('Not authenticated'); return }
    if (!num||!type||!loc||!cap||!serial||!date||!status) {
      setAlert({type:'err',msg:'⚠️ Please fill in all required fields.'}); return
    }
    if (status==='Rejected'&&!repSerial) {
      setAlert({type:'err',msg:'⚠️ Please enter the replacement serial number.'}); return
    }
    setSaving(true); setAlert({type:'',msg:''}); setDupMsg('')
    try {
      const snap = await db.ref('extinguishers/'+num.toUpperCase()).once('value')
      const existing = snap.val()
      if (existing?.savedAt) {
        const s = new Date(existing.savedAt), n = new Date()
        if (s.getFullYear()===n.getFullYear() && s.getMonth()===n.getMonth()) {
          setDupMsg(`🚫 Submission Rejected — Extinguisher ${num.toUpperCase()} was already inspected this month by ${existing.inspector} on ${fmtDate(existing.date)}.`)
          setSaving(false); return
        }
      }
      const rec = {num:num.toUpperCase(),type,loc,cap,serial,date,expiry:'',inspector:currentUser.name,status,inspItems:checked,savedAt:new Date().toISOString()}
      if (status==='Rejected') rec.replacementSerial = repSerial
      const tasks = []
      if (existing) tasks.push(db.ref('history').push({...existing,histStatus:existing.status==='Rejected'?'Replaced':'Archived'}))
      tasks.push(db.ref('extinguishers/'+num.toUpperCase()).set(rec))
      await Promise.all(tasks)
      clearForm(); setAlert({type:'ok',msg:'✅ Inspection saved successfully!'}); showToast('✅ Saved!'); loadStats()
    } catch(e) { setAlert({type:'err',msg:'⚠️ Error: '+e.message}) }
    finally    { setSaving(false) }
  }

  return (
    <div>
      {alert.type==='ok'  && <div className="alert alert-s" style={{display:'block'}}>{alert.msg}</div>}
      {alert.type==='err' && <div className="alert alert-d" style={{display:'block'}}>{alert.msg}</div>}
      {dupMsg && <div style={{display:'block',padding:'14px 16px',borderRadius:6,fontSize:13,background:'var(--red-bg)',color:'#7f0f0f',border:'1.5px solid var(--red)',borderLeft:'4px solid var(--red)',lineHeight:1.6,marginBottom:12}}>{dupMsg}</div>}

      <div className="card">
        <div className="card-title">🧯 Extinguisher Details</div>
        <div className="grid2">
          <div className="fg"><label>Ext. Number *</label><input type="text" placeholder="EXT-001" value={num} onChange={e=>setNum(e.target.value.toUpperCase())} /></div>
          <div className="fg">
            <label>Type *</label>
            <select value={type} onChange={e=>setType(e.target.value)}>
              <option value="">— Select —</option>
              {EXT_TYPES.map(t=><option key={t}>{t}</option>)}
            </select>
          </div>
          <div className="fg" style={{gridColumn:'1/-1'}}>
            <label>Location *</label>
            <select value={loc} onChange={e=>setLoc(e.target.value)}>
              <option value="">— Select Location —</option>
              {LOCATIONS.map(l=><option key={l}>{l}</option>)}
            </select>
          </div>
          <div className="fg"><label>Capacity *</label><input type="text" placeholder="6kg / 9L" value={cap} onChange={e=>setCap(e.target.value)} /></div>
          <div className="fg"><label>Serial Number *</label><input type="text" placeholder="SN-2024-0045" value={serial} onChange={e=>setSerial(e.target.value)} /></div>
          <div className="fg"><label>Inspection Date *</label><input type="date" value={date} onChange={e=>setDate(e.target.value)} /></div>
        </div>
        <div className="fg"><label>Inspector Name</label><input type="text" value={currentUser?.name||''} readOnly /></div>
      </div>

      <div className="card">
        <div className="card-title">✅ Inspection Items</div>
        <div className="checklist">
          {INSP_ITEMS.map(item => (
            <label key={item} className={`chk-item${checked.includes(item)?' checked':''}`} onClick={()=>toggleItem(item)}>
              <input type="checkbox" checked={checked.includes(item)} onChange={()=>{}} />
              <span className="chk-item-label">{item}</span>
              <span className="chk-tick">✓</span>
            </label>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="card-title">📋 Inspection Status *</div>
        <div className="status-toggle">
          <div className={`status-opt${status==='Approved'?' sel-approved':''}`} onClick={()=>setStatus('Approved')}>✅ Approved</div>
          <div className={`status-opt${status==='Rejected'?' sel-rejected':''}`} onClick={()=>setStatus('Rejected')}>❌ Rejected</div>
        </div>
        {status==='Rejected' && (
          <div style={{marginTop:14}}>
            <div className="fg" style={{marginBottom:0}}>
              <label>Replacement Serial Number *</label>
              <input type="text" placeholder="Serial number of replacement unit" value={repSerial} onChange={e=>setRepSerial(e.target.value)} />
            </div>
            <div style={{fontSize:10,color:'var(--gray)',marginTop:5}}>Required when status is Rejected</div>
          </div>
        )}
      </div>

      <div style={{display:'flex',gap:9,marginTop:4}}>
        <button className="btn btn-ghost btn-sm" onClick={clearForm}>Clear</button>
        <button className="btn btn-primary" style={{flex:1}} onClick={save} disabled={saving}>
          {saving ? <><span className="spinner"></span> Saving...</> : '💾 Save Inspection'}
        </button>
      </div>
    </div>
  )
}

function HistoryPanel() {
  const { db, currentUser, fmtDate, showToast } = useAuth()
  const [rows,     setRows]     = useState(null)
  const [query,    setQuery]    = useState('')
  const [selected, setSelected] = useState([])

  const load = useCallback(async () => {
    if (!db) return
    setRows(null)
    try {
      const [cur, hist] = await Promise.all([db.ref('extinguishers').once('value'), db.ref('history').once('value')])
      let all = []
      cur.forEach(c  => { const r=c.val(); if(r) all.push({...r,_key:r.num,_node:'extinguishers',_rowStatus:'Current'}) })
      hist.forEach(c => { const r=c.val(); if(r) all.push({...r,_key:c.key,_node:'history',_rowStatus:r.histStatus||'Archived'}) })
      all.sort((a,b) => new Date(b.savedAt)-new Date(a.savedAt))
      setRows(all)
    } catch { setRows([]) }
  }, [db])

  useEffect(() => { load() }, [load])

  const filtered = rows ? rows.filter(r => !query || (r.num&&r.num.includes(query.toUpperCase()))) : []

  function toggleRow(key, node, inspector) {
    if (inspector!==currentUser?.name) { showToast('⛔ You can only delete your own records'); return }
    setSelected(p => p.find(s=>s.key===key&&s.node===node) ? p.filter(s=>!(s.key===key&&s.node===node)) : [...p,{key,node}])
  }

  async function del() {
    if (!selected.length) return
    if (!window.confirm(`Delete ${selected.length} record(s)?`)) return
    try {
      await Promise.all(selected.map(r=>db.ref(r.node+'/'+r.key).remove()))
      setSelected([]); showToast('🗑️ Deleted'); load()
    } catch(e) { showToast('Error: '+e.message) }
  }

  const stBadge = r => r.status==='Approved'?<span className="badge b-success">✅ Approved</span>:r.status==='Rejected'?<span className="badge b-danger">❌ Rejected</span>:<span className="badge b-gray">—</span>
  const rowBadge = r => r._rowStatus==='Current'?<span className="badge b-success">Current</span>:r._rowStatus==='Replaced'?<span className="badge b-replaced">Replaced</span>:<span className="badge b-gray">Archived</span>

  return (
    <div>
      <div className="page-hd"><h2>📋 Inspection History</h2><p>You can only delete your own records</p></div>
      <div className="card" style={{padding:12,marginBottom:12}}>
        <input type="text" placeholder="🔍 Filter by extinguisher number..." style={{margin:0}} value={query} onChange={e=>setQuery(e.target.value)} />
      </div>
      {selected.length>0 && (
        <div style={{display:'flex',alignItems:'center',gap:10,background:'var(--red-bg)',border:'1px solid var(--red-border)',borderRadius:5,padding:'10px 14px',marginBottom:12}}>
          <span style={{fontSize:12,fontWeight:700,color:'var(--red)',flex:1}}>{selected.length} selected</span>
          <button className="btn btn-danger btn-sm" onClick={del}>🗑️ Delete</button>
          <button className="btn btn-ghost btn-sm" onClick={()=>setSelected([])}>Cancel</button>
        </div>
      )}
      {rows===null && <div className="card" style={{textAlign:'center',padding:28}}><div className="spin-dark"></div></div>}
      {rows!==null && filtered.length===0 && <div className="card empty"><div className="ico">📋</div><p>No records found</p></div>}
      {rows!==null && filtered.length>0 && (
        <div className="tbl-wrap">
          <table>
            <thead><tr><th style={{width:36}}></th><th>Ext. No.</th><th>Type</th><th>Location</th><th>Date</th><th>Inspector</th><th>Status</th><th>Record</th></tr></thead>
            <tbody>
              {filtered.map((r,i) => (
                <tr key={i}>
                  <td style={{textAlign:'center'}}>
                    <input type="checkbox" checked={!!selected.find(s=>s.key===r._key&&s.node===r._node)} disabled={r.inspector!==currentUser?.name} onChange={()=>toggleRow(r._key,r._node,r.inspector)} />
                  </td>
                  <td><strong style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:14,color:'var(--dp)'}}>{r.num||'-'}</strong></td>
                  <td><span className="badge b-info">{r.type||'-'}</span></td>
                  <td style={{fontSize:11}}>{r.loc||'-'}</td>
                  <td style={{whiteSpace:'nowrap',fontSize:11}}>{fmtDate(r.date)}</td>
                  <td style={{fontSize:11}}>{r.inspector||'-'}</td>
                  <td>{stBadge(r)}</td>
                  <td>{rowBadge(r)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

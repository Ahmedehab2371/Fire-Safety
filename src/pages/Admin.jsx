import React, { useState, useEffect, useCallback } from 'react'
import * as XLSX from 'xlsx'
import { useAuth } from '../context/AuthContext'

const MONTH_NAMES_LOCAL = ['January','February','March','April','May','June','July','August','September','October','November','December']
const ALL_ITEMS = ['Physical Condition','Safety Pin','Handle','Hose','Gauge Pressure','Easy Access','Proper Installation']

function getMonthOptions() {
  const now = new Date()
  return Array.from({length:12}, (_,i) => {
    const d = new Date(now.getFullYear(), now.getMonth()-i, 1)
    const key = d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0')
    const lbl = MONTH_NAMES_LOCAL[d.getMonth()] + ' ' + d.getFullYear()
    return { key, lbl }
  })
}

export default function Admin() {
  const { doAdminLogout, db, fmtDate, showToast, getMonthKey, setAdminPassword, adminPassword } = useAuth()
  const [tab, setTab]             = useState('reports')
  const [totalRecs, setTotalRecs] = useState('—')
  const [approved, setApproved]   = useState('—')
  const [rejected, setRejected]   = useState('—')

  const loadStats = useCallback(async () => {
    if (!db) return
    try {
      const [cur, hist] = await Promise.all([db.ref('extinguishers').once('value'), db.ref('history').once('value')])
      let all = []
      cur.forEach(c  => { const r=c.val(); if(r) all.push(r) })
      hist.forEach(c => { const r=c.val(); if(r) all.push(r) })
      setTotalRecs(all.length)
      setApproved(all.filter(r => r.status==='Approved').length)
      setRejected(all.filter(r => r.status==='Rejected').length)
    } catch {}
  }, [db])

  useEffect(() => { loadStats() }, [loadStats])

  return (
    <div className="screen active" id="s-admin">
      <div className="admin-hdr-band">
        <div style={{maxWidth:600,margin:'0 auto'}}>
          <div style={{fontSize:10,fontWeight:700,letterSpacing:'.12em',textTransform:'uppercase',color:'rgba(255,255,255,.4)',marginBottom:4}}>Management Portal</div>
          <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:22,fontWeight:800,color:'#fff',lineHeight:1.1}}>Admin Control Panel</div>
        </div>
      </div>

      <div className="page" style={{position:'relative'}}>
        {totalRecs !== '—' && (
          <div className="admin-stat-row">
            <div className="admin-stat"><div className="admin-stat-val">{totalRecs}</div><div className="admin-stat-lbl">Total Records</div></div>
            <div className="admin-stat red"><div className="admin-stat-val">{rejected}</div><div className="admin-stat-lbl">Rejected</div></div>
            <div className="admin-stat green"><div className="admin-stat-val">{approved}</div><div className="admin-stat-lbl">Approved</div></div>
          </div>
        )}

        <div className="tabs">
          <button className={`tab${tab==='reports'  ? ' active':''}`} onClick={() => setTab('reports')}>📊 Reports</button>
          <button className={`tab${tab==='counters' ? ' active':''}`} onClick={() => setTab('counters')}>🔢 Counters</button>
          <button className={`tab${tab==='users'    ? ' active':''}`} onClick={() => setTab('users')}>👥 Inspectors</button>
          <button className={`tab${tab==='settings' ? ' active':''}`} onClick={() => setTab('settings')}>⚙️ Settings</button>
        </div>

        {tab === 'reports'  && <ReportsPanel fmtDate={fmtDate} showToast={showToast} getMonthKey={getMonthKey} loadStats={loadStats} />}
        {tab === 'counters' && <CountersPanel />}
        {tab === 'users'    && <UsersPanel showToast={showToast} />}
        {tab === 'settings' && <SettingsPanel adminPassword={adminPassword} setAdminPassword={setAdminPassword} showToast={showToast} />}
      </div>
    </div>
  )
}

// ── REPORTS PANEL ─────────────────────────────────────────────────────────────
function ReportsPanel({ fmtDate, showToast, getMonthKey, loadStats }) {
  const { db } = useAuth()
  const months = getMonthOptions()
  const [monthKey, setMonthKey] = useState(months[0].key)
  const [query,    setQuery]    = useState('')
  const [rows,     setRows]     = useState(null)
  const [selected, setSelected] = useState([])

  const loadReport = useCallback(async (mk, q) => {
    if (!db) return
    setRows(null)
    try {
      const [cur, hist] = await Promise.all([db.ref('extinguishers').once('value'), db.ref('history').once('value')])
      let all = []
      cur.forEach(c  => { const r=c.val(); if(r) all.push({...r, _key:r.num, _node:'extinguishers', _rowStatus:'Current'}) })
      hist.forEach(c => { const r=c.val(); if(r) all.push({...r, _key:c.key, _node:'history', _rowStatus:r.histStatus||'Archived'}) })
      all = all.filter(r => r.savedAt && getMonthKey(r.savedAt) === mk)
      if (q) all = all.filter(r => (r.num&&r.num.toUpperCase().includes(q)) || (r.inspector&&r.inspector.toUpperCase().includes(q)))
      all.sort((a,b) => new Date(b.savedAt) - new Date(a.savedAt))
      setRows(all)
    } catch(e) { setRows([]) }
  }, [db, getMonthKey])

  useEffect(() => { loadReport(monthKey, query.toUpperCase()) }, [monthKey, query, loadReport])

  function toggleRow(key, node) {
    setSelected(prev =>
      prev.find(s => s.key===key && s.node===node)
        ? prev.filter(s => !(s.key===key && s.node===node))
        : [...prev, {key, node}]
    )
  }

  async function deleteSelected() {
    if (!selected.length) return
    if (!window.confirm(`Delete ${selected.length} record(s)?`)) return
    try {
      await Promise.all(selected.map(r => db.ref(r.node+'/'+r.key).remove()))
      setSelected([]); showToast('🗑️ Deleted'); loadReport(monthKey, query.toUpperCase()); loadStats()
    } catch(e) { showToast('Error: '+e.message) }
  }

  function exportExcel() {
    if (!rows || !rows.length) { showToast('No data to export'); return }
    const monthLabel = months.find(m => m.key === monthKey)?.lbl || monthKey
    const headers = ['Ext. Number','Serial','Type','Location','Capacity','Inspection Date','Expiry Date','Inspector','Status','Record','Items OK','Failed Items','Replacement Serial']
    const data = rows.map(r => {
      const ok = r.inspItems ? r.inspItems.join(', ') : '—'
      const failed = r.inspItems ? ALL_ITEMS.filter(i => !r.inspItems.includes(i)).join(', ') || 'None' : '—'
      return [r.num||'—',r.serial||'—',r.type||'—',r.loc||'—',r.cap||'—',r.date||'—',r.expiry||'—',r.inspector||'—',r.status||'—',r._rowStatus||'—',ok,failed,r.replacementSerial||'—']
    })
    const ws = XLSX.utils.aoa_to_sheet([headers, ...data])
    ws['!cols'] = [{wch:12},{wch:16},{wch:14},{wch:22},{wch:10},{wch:14},{wch:14},{wch:18},{wch:10},{wch:10},{wch:40},{wch:40},{wch:18}]
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, monthLabel)
    const summary = [['DP World — Fire Safety Inspection Report'],['Month:',monthLabel],['Total Records:',rows.length],['Approved:',rows.filter(r=>r.status==='Approved').length],['Rejected:',rows.filter(r=>r.status==='Rejected').length],['Generated:',new Date().toLocaleString('en-GB')]]
    const ws2 = XLSX.utils.aoa_to_sheet(summary)
    XLSX.utils.book_append_sheet(wb, ws2, 'Summary')
    XLSX.writeFile(wb, `DP-World-Fire-Safety-${monthLabel.replace(' ','-')}.xlsx`)
    showToast('✅ Excel downloaded!')
  }

  function exportPDF() {
    if (!rows || !rows.length) { showToast('No data to export'); return }
    const monthLabel = months.find(m => m.key === monthKey)?.lbl || monthKey
    const appr = rows.filter(r=>r.status==='Approved').length
    const rej  = rows.filter(r=>r.status==='Rejected').length
    const tableRows = rows.map((r,i) => {
      const stColor = r.status==='Approved'?'#0d8f52':r.status==='Rejected'?'#c8202f':'#666'
      return `<tr style="background:${i%2===0?'#fff':'#f7f7fd'}">
        <td>${r.num||'—'}</td><td style="font-family:monospace;font-size:10px">${r.serial||'—'}</td>
        <td>${r.type||'—'}</td><td>${r.loc||'—'}</td><td>${r.inspector||'—'}</td>
        <td>${r.date||'—'}</td><td>${r.expiry||'—'}</td>
        <td style="color:${stColor};font-weight:700">${r.status||'—'}</td>
        <td style="font-size:9px">${r.status==='Rejected'?(ALL_ITEMS.filter(i=>!r.inspItems?.includes(i)).join(', ')||'—'):(r.inspItems?.length||0)+'/7 OK'}</td>
      </tr>`
    }).join('')
    const html = `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>DP World Fire Safety — ${monthLabel}</title>
    <style>*{box-sizing:border-box;margin:0;padding:0}body{font-family:'Helvetica Neue',Arial,sans-serif;font-size:11px;color:#1a1a2e;background:#fff}.cover{background:#3e3c90;color:white;padding:28px 32px 22px}.cover-logo{font-size:28px;font-weight:900;letter-spacing:-1px;margin-bottom:4px}.cover-sub{font-size:10px;opacity:.5;letter-spacing:.12em;text-transform:uppercase;margin-bottom:18px}.cover-title{font-size:20px;font-weight:800}.cover-month{font-size:12px;opacity:.6;margin-top:3px}.stats-bar{display:flex;gap:0;border-bottom:3px solid #3e3c90}.stat-box{flex:1;padding:12px 16px;border-right:1px solid #eee}.stat-val{font-size:24px;font-weight:900;color:#3e3c90;line-height:1}.stat-lbl{font-size:9px;color:#888;text-transform:uppercase;letter-spacing:.08em;margin-top:2px}.stat-box.red .stat-val{color:#c8202f}.stat-box.green .stat-val{color:#0d8f52}table{width:100%;border-collapse:collapse}th{background:#3e3c90;color:white;padding:8px 10px;text-align:left;font-size:9px;font-weight:700;letter-spacing:.07em;text-transform:uppercase}td{padding:7px 10px;border-bottom:1px solid #eef;vertical-align:middle;font-size:10px}.footer{padding:14px 32px;background:#f7f7fd;border-top:1px solid #e0dff5;display:flex;justify-content:space-between;font-size:9px;color:#999}</style>
    </head><body>
    <div class="cover"><div class="cover-logo">DP WORLD</div><div class="cover-sub">Logistic Park · Fire Safety Division</div><div class="cover-title">🔥 Fire Extinguisher Inspection Report</div><div class="cover-month">${monthLabel}</div></div>
    <div class="stats-bar"><div class="stat-box"><div class="stat-val">${rows.length}</div><div class="stat-lbl">Total Records</div></div><div class="stat-box green"><div class="stat-val">${appr}</div><div class="stat-lbl">Approved</div></div><div class="stat-box red"><div class="stat-val">${rej}</div><div class="stat-lbl">Rejected</div></div><div class="stat-box"><div class="stat-val">${rows.length?Math.round(appr/rows.length*100):0}%</div><div class="stat-lbl">Pass Rate</div></div></div>
    <table><thead><tr><th>Ext. No.</th><th>Serial</th><th>Type</th><th>Location</th><th>Inspector</th><th>Insp. Date</th><th>Expiry</th><th>Status</th><th>Issues / Items</th></tr></thead><tbody>${tableRows}</tbody></table>
    <div class="footer"><span>DP World Logistic Park — Confidential</span><span>Generated: ${new Date().toLocaleString('en-GB')}</span></div>
    </body></html>`
    const win = window.open('','_blank')
    win.document.write(html); win.document.close()
    setTimeout(() => { win.focus(); win.print() }, 600)
    showToast('✅ PDF ready — use Print → Save as PDF')
  }

  const statusBadge = r => {
    if (r.status==='Approved') return <span className="badge b-success">✅ Approved</span>
    if (r.status==='Rejected') return <span className="badge b-danger">❌ Rejected</span>
    return <span className="badge b-gray">—</span>
  }
  const rowBadge = r => {
    if (r._rowStatus==='Current')  return <span className="badge b-success">Current</span>
    if (r._rowStatus==='Replaced') return <span className="badge b-replaced">Replaced</span>
    return <span className="badge b-gray">Archived</span>
  }

  return (
    <div id="apanel-reports">
      <div className="page-hd" style={{display:'flex',alignItems:'flex-start',justifyContent:'space-between',gap:10}}>
        <div><h2>📊 Monthly Reports</h2><p>Filter inspections by month</p></div>
        <div style={{display:'flex',gap:7,flexShrink:0,marginTop:2}}>
          <button className="btn btn-ghost btn-sm" onClick={exportExcel}>📄 Excel</button>
          <button className="btn btn-primary btn-sm" onClick={exportPDF}>📋 PDF</button>
        </div>
      </div>

      <div className="card" style={{padding:14,marginBottom:14}}>
        <div className="month-filter">
          <select value={monthKey} onChange={e => setMonthKey(e.target.value)} style={{margin:0}}>
            {months.map(m => <option key={m.key} value={m.key}>{m.lbl}</option>)}
          </select>
        </div>
        <input type="text" placeholder="🔍 Filter by extinguisher / inspector..." style={{margin:0}} value={query} onChange={e => setQuery(e.target.value)} />
      </div>

      {selected.length > 0 && (
        <div style={{display:'flex',alignItems:'center',gap:10,background:'var(--red-bg)',border:'1px solid var(--red-border)',borderRadius:5,padding:'10px 14px',marginBottom:12}}>
          <span style={{fontSize:12,fontWeight:700,color:'var(--red)',flex:1}}>{selected.length} selected</span>
          <button className="btn btn-danger btn-sm" onClick={deleteSelected}>🗑️ Delete</button>
          <button className="btn btn-ghost btn-sm" onClick={() => setSelected([])}>Cancel</button>
        </div>
      )}

      {rows === null && <div className="card" style={{textAlign:'center',padding:28}}><div className="spin-dark"></div></div>}
      {rows !== null && rows.length === 0 && <div className="card empty"><div className="ico">📊</div><p>No records for this month</p></div>}
      {rows !== null && rows.length > 0 && (
        <div className="tbl-wrap">
          <table>
            <thead>
              <tr>
                <th style={{width:36,textAlign:'center'}}></th>
                <th>Ext. No.</th><th>Type</th><th>Location</th>
                <th>Date</th><th>Inspector</th><th>Status</th><th>Record</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r,i) => (
                <tr key={i}>
                  <td style={{textAlign:'center'}}>
                    <input
                      type="checkbox"
                      className="admin-chk"
                      checked={!!selected.find(s => s.key===r._key && s.node===r._node)}
                      onChange={() => toggleRow(r._key, r._node)}
                    />
                  </td>
                  <td><strong style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:14,color:'var(--dp)'}}>{r.num||'-'}</strong></td>
                  <td><span className="badge b-info">{r.type||'-'}</span></td>
                  <td style={{fontSize:11}}>{r.loc||'-'}</td>
                  <td style={{whiteSpace:'nowrap',fontSize:11}}>{fmtDate(r.date)}</td>
                  <td style={{fontSize:11}}>{r.inspector||'-'}</td>
                  <td>{statusBadge(r)}</td>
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

// ── COUNTERS PANEL ────────────────────────────────────────────────────────────
function CountersPanel() {
  const { db } = useAuth()
  const months = getMonthOptions()
  const [monthKey, setMonthKey] = useState(months[0].key)
  const [data, setData]         = useState(null)

  useEffect(() => {
    if (!db) return
    setData(null)
    const [yr, mo] = monthKey.split('-').map(Number)
    const monthLabel = MONTH_NAMES_LOCAL[mo-1] + ' ' + yr

    Promise.all([
      db.ref('users').once('value'),
      db.ref('extinguishers').once('value'),
      db.ref('history').once('value')
    ]).then(([usersSnap, curSnap, histSnap]) => {
      const allRecs = []
      curSnap.forEach(c  => { const r=c.val(); if(r) allRecs.push(r) })
      histSnap.forEach(c => { const r=c.val(); if(r) allRecs.push(r) })

      const monthCounts = {}, totalCounts = {}
      allRecs.forEach(r => {
        if (!r.inspector || !r.savedAt) return
        totalCounts[r.inspector] = (totalCounts[r.inspector]||0) + 1
        const d = new Date(r.savedAt)
        if (d.getFullYear()===yr && d.getMonth()+1===mo)
          monthCounts[r.inspector] = (monthCounts[r.inspector]||0) + 1
      })

      const inspectors = []
      usersSnap.forEach(c => {
        const u = c.val(); if(!u) return
        const name = u.name || u.username || '?'
        inspectors.push({ name, username: u.username||'', month: monthCounts[name]||0, total: totalCounts[name]||0 })
      })
      inspectors.sort((a,b) => b.month - a.month || b.total - a.total)
      setData({ inspectors, monthLabel })
    })
  }, [db, monthKey])

  if (!data) return <div className="card" style={{textAlign:'center',padding:28}}><div className="spin-dark"></div></div>

  const { inspectors, monthLabel } = data
  const maxMonth = Math.max(...inspectors.map(i => i.month), 1)
  const totalMonth = inspectors.reduce((s,i) => s+i.month, 0)
  const totalAll   = inspectors.reduce((s,i) => s+i.total, 0)

  return (
    <div id="apanel-counters">
      <div className="page-hd" style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:16,flexWrap:'wrap'}}>
        <div style={{minWidth:0}}>
          <h2 style={{margin:0,whiteSpace:'nowrap'}}>🔢 Inspector Counters</h2>
          <p style={{margin:'4px 0 0',fontSize:12,color:'var(--gray)',lineHeight:1.4,whiteSpace:'nowrap'}}>Extinguishers inspected per inspector</p>
        </div>
        <div style={{display:'flex',alignItems:'center',gap:8,flexShrink:0}}>
          <label style={{fontSize:11,fontWeight:600,color:'var(--gray)',letterSpacing:'.06em',textTransform:'uppercase',whiteSpace:'nowrap'}}>Month</label>
          <select value={monthKey} onChange={e => setMonthKey(e.target.value)} style={{fontSize:12,padding:'7px 12px',border:'1px solid var(--border)',borderRadius:8,background:'var(--white)',color:'var(--text)',cursor:'pointer',fontWeight:600,minWidth:140}}>
            {months.map(m => <option key={m.key} value={m.key}>{m.lbl}</option>)}
          </select>
        </div>
      </div>

      <div className="card" style={{background:'linear-gradient(135deg,var(--dp-dark),var(--dp))',color:'white',marginBottom:16,padding:'16px 20px',borderRadius:10}}>
        <div style={{fontSize:10,fontWeight:700,letterSpacing:'.12em',textTransform:'uppercase',opacity:.55,marginBottom:8}}>📊 Summary — {monthLabel}</div>
        <div style={{display:'flex',gap:20}}>
          <div><div style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:32,fontWeight:800,lineHeight:1}}>{totalMonth}</div><div style={{fontSize:10,opacity:.6,marginTop:2}}>This Month</div></div>
          <div style={{width:1,background:'rgba(255,255,255,.15)'}}></div>
          <div><div style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:32,fontWeight:800,lineHeight:1}}>{totalAll}</div><div style={{fontSize:10,opacity:.6,marginTop:2}}>All Time</div></div>
          <div style={{width:1,background:'rgba(255,255,255,.15)'}}></div>
          <div><div style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:32,fontWeight:800,lineHeight:1}}>{inspectors.length}</div><div style={{fontSize:10,opacity:.6,marginTop:2}}>Inspectors</div></div>
        </div>
      </div>

      {inspectors.length === 0
        ? <div className="card empty"><div className="ico">👥</div><p>No inspectors found</p></div>
        : <div className="insp-counter-grid">
            {inspectors.map((ins, idx) => {
              const initials = ins.name.split(' ').map(w=>w[0]).join('').toUpperCase().slice(0,2)
              const barPct   = Math.round((ins.month/maxMonth)*100)
              const rank     = idx+1
              const rankEmoji = rank===1?'🥇':rank===2?'🥈':rank===3?'🥉':`#${rank}`
              return (
                <div key={idx} className="insp-counter-card">
                  <div style={{width:28,textAlign:'center',fontSize:13,fontWeight:800,color:'var(--gray)',flexShrink:0}}>{rankEmoji}</div>
                  <div className="insp-counter-avatar">{initials}</div>
                  <div className="insp-counter-info">
                    <div className="insp-counter-name">{ins.name}</div>
                    <div className="insp-counter-user">@{ins.username}</div>
                    <div className="insp-counter-stats">
                      <div className="insp-counter-stat month">
                        <div className="insp-counter-stat-val">{ins.month}</div>
                        <div className="insp-counter-stat-lbl">{monthLabel.split(' ')[0]}</div>
                      </div>
                      <div className="insp-counter-stat total">
                        <div className="insp-counter-stat-val">{ins.total}</div>
                        <div className="insp-counter-stat-lbl">Total</div>
                      </div>
                    </div>
                    <div className="insp-counter-bar-wrap">
                      <div className="insp-counter-bar-bg"><div className="insp-counter-bar-fill" style={{width:barPct+'%'}}></div></div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
      }
    </div>
  )
}

// ── USERS PANEL ──────────────────────────────────────────────────────────────
function UsersPanel({ showToast }) {
  const { db } = useAuth()
  const [users, setUsers]     = useState(null)
  const [name,  setName]      = useState('')
  const [uname, setUname]     = useState('')
  const [pass,  setPass]      = useState('')
  const [alert, setAlert]     = useState({ type: '', msg: '' })

  const loadUsers = useCallback(async () => {
    if (!db) return
    setUsers(null)
    const snap = await db.ref('users').once('value')
    const list = []
    snap.forEach(c => { const u=c.val(); if(u) list.push({...u, key: c.key}) })
    setUsers(list)
  }, [db])

  useEffect(() => { loadUsers() }, [loadUsers])

  async function addInspector() {
    setAlert({ type:'', msg:'' })
    if (!name || !uname || !pass) { setAlert({type:'err',msg:'⚠️ Please fill in all fields.'}); return }
    if (pass.length < 6) { setAlert({type:'err',msg:'⚠️ Password must be at least 6 characters.'}); return }
    try {
      const snap = await db.ref('users').orderByChild('username').equalTo(uname).once('value')
      if (snap.exists()) { setAlert({type:'err',msg:'⚠️ Username already exists. Choose a different one.'}); return }
      await db.ref('users').push({ name, username: uname, password: pass })
      setName(''); setUname(''); setPass('')
      setAlert({type:'ok', msg:`✅ Inspector "${name}" added successfully!`})
      loadUsers()
    } catch(e) { setAlert({type:'err',msg:'⚠️ '+e.message}) }
  }

  async function removeInspector(key, inspName) {
    if (!window.confirm(`Remove inspector "${inspName}"? This removes their access but keeps their inspection records.`)) return
    try {
      await db.ref('users/'+key).remove()
      showToast('✅ '+inspName+' removed')
      loadUsers()
    } catch(e) { showToast('Error: '+e.message) }
  }

  return (
    <div id="apanel-users">
      <div className="page-hd"><h2>👥 Manage Inspectors</h2><p>Add or remove inspector accounts</p></div>
      {alert.type==='ok'  && <div className="alert alert-s" style={{display:'block'}}>{alert.msg}</div>}
      {alert.type==='err' && <div className="alert alert-d" style={{display:'block'}}>{alert.msg}</div>}

      <div className="card">
        <div className="card-title">➕ Add New Inspector</div>
        <div className="fg"><label>Display Name</label><input type="text" placeholder="Ahmed Ehab" value={name} onChange={e => setName(e.target.value)} /></div>
        <div className="fg"><label>Username (used to login)</label><input type="text" placeholder="ahmed.ehab" value={uname} onChange={e => setUname(e.target.value.toLowerCase().replace(/\s/g,''))} /></div>
        <div className="fg"><label>Password</label><input type="password" placeholder="Min 6 characters" value={pass} onChange={e => setPass(e.target.value)} /></div>
        <button className="btn btn-primary" onClick={addInspector}>➕ Add Inspector</button>
      </div>

      <div className="card">
        <div className="card-title">👥 Current Inspectors</div>
        {users === null && <div style={{textAlign:'center',padding:20}}><div className="spin-dark"></div></div>}
        {users !== null && users.length === 0 && <p style={{fontSize:12,color:'var(--gray)',textAlign:'center',padding:16}}>No inspectors found.</p>}
        {users !== null && users.map(u => (
          <div key={u.key} style={{display:'flex',alignItems:'center',gap:12,padding:'12px 0',borderBottom:'1px solid var(--border-light)'}}>
            <div style={{width:36,height:36,borderRadius:4,background:'var(--dp-xl)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:13,fontWeight:800,color:'var(--dp)',fontFamily:"'Barlow Condensed',sans-serif",flexShrink:0}}>
              {u.name ? u.name.split(' ').map(w=>w[0]).join('').toUpperCase().slice(0,2) : '??'}
            </div>
            <div style={{flex:1,minWidth:0}}>
              <div style={{fontSize:13,fontWeight:700,color:'var(--text)'}}>{u.name||'—'}</div>
              <div style={{fontSize:10,color:'var(--gray)',marginTop:1}}>@{u.username||'—'}</div>
            </div>
            <button className="btn btn-danger btn-sm" onClick={() => removeInspector(u.key, u.name||u.username)}>Remove</button>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── SETTINGS PANEL ────────────────────────────────────────────────────────────
function SettingsPanel({ adminPassword: currentAdminPw, setAdminPassword, showToast }) {
  const { db } = useAuth()
  const [curPw, setCurPw] = useState('')
  const [newPw, setNewPw] = useState('')
  const [cfPw,  setCfPw]  = useState('')
  const [alert, setAlert] = useState({ type: '', msg: '' })

  async function changeAdminPassword() {
    setAlert({ type:'', msg:'' })
    if (!curPw||!newPw||!cfPw) { setAlert({type:'err',msg:'Please fill in all fields.'}); return }
    if (curPw !== currentAdminPw) { setAlert({type:'err',msg:'Current password is incorrect.'}); return }
    if (newPw.length < 6) { setAlert({type:'err',msg:'New password must be at least 6 characters.'}); return }
    if (newPw !== cfPw) { setAlert({type:'err',msg:'Passwords do not match.'}); return }
    try {
      await db.ref('adminConfig/password').set(newPw)
      setAdminPassword(newPw)
      setCurPw(''); setNewPw(''); setCfPw('')
      setAlert({type:'ok',msg:'✅ Admin password updated successfully!'})
      showToast('✅ Admin password updated')
    } catch(e) { setAlert({type:'err',msg:'Error: '+e.message}) }
  }

  return (
    <div id="apanel-settings">
      <div className="page-hd"><h2>⚙️ Admin Settings</h2><p>Change your admin password</p></div>
      {alert.type==='ok'  && <div className="alert alert-s" style={{display:'block'}}>{alert.msg}</div>}
      {alert.type==='err' && <div className="alert alert-d" style={{display:'block'}}>{alert.msg}</div>}
      <div className="card">
        <div className="card-title">🔒 Change Admin Password</div>
        <div className="fg"><label>Current Password</label><input type="password" placeholder="Enter current password" value={curPw} onChange={e => setCurPw(e.target.value)} /></div>
        <div className="fg"><label>New Password</label><input type="password" placeholder="Min 6 characters" value={newPw} onChange={e => setNewPw(e.target.value)} /></div>
        <div className="fg"><label>Confirm New Password</label><input type="password" placeholder="Re-enter new password" value={cfPw} onChange={e => setCfPw(e.target.value)} /></div>
        <button className="btn btn-primary" onClick={changeAdminPassword}>🔒 Update Admin Password</button>
      </div>
    </div>
  )
}

import React, { useState } from 'react'
import { useAuth } from '../context/AuthContext'

export default function EmployeeView() {
  const { db, fmtDate, showToast } = useAuth()
  const [query, setQuery]   = useState('')
  const [result, setResult] = useState(null)
  const [error,  setError]  = useState('')

  async function empSearch() {
    const num = query.trim().toUpperCase()
    if (!num) { showToast('Please enter an extinguisher number'); return }
    setResult('loading')
    try {
      const snap = await db.ref('extinguishers/' + num).once('value')
      const rec  = snap.val()
      setResult(rec || 'empty')
    } catch(e) {
      setError(e.message); setResult('error')
    }
  }

  return (
    <div className="screen active">
      <div className="page">
        <div className="page-hd">
          <h2>🔍 Search Extinguisher</h2>
          <p>Enter the extinguisher number to view its latest inspection record</p>
        </div>
        <div className="card">
          <div className="card-title">Extinguisher Lookup</div>
          <div className="fg">
            <label>Extinguisher Number</label>
            <input
              type="text" placeholder="e.g. EXT-001"
              value={query}
              onChange={e => setQuery(e.target.value.toUpperCase())}
              onKeyDown={e => e.key === 'Enter' && empSearch()}
            />
          </div>
          <button className="btn btn-primary" onClick={empSearch}>🔍 Search Record</button>
        </div>

        {result === 'loading' && <div className="card" style={{textAlign:'center',padding:28}}><div className="spin-dark"></div></div>}
        {result === 'empty'   && <div className="card empty"><div className="ico">🔍</div><p>No record found for <strong>{query}</strong></p></div>}
        {result === 'error'   && <div className="card empty"><p>Error: {error}</p></div>}

        {result && typeof result === 'object' && (
          <div className="card" style={{padding:0,overflow:'hidden'}}>
            <div className="result-hdr">
              <div className="result-num">🧯</div>
              <div>
                <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:20,fontWeight:800}}>{result.num}</div>
                <div style={{fontSize:10,opacity:.6,textTransform:'uppercase',letterSpacing:'.08em'}}>Latest Inspection</div>
              </div>
              <div style={{marginLeft:'auto'}}>
                {result.status==='Approved' ? <span className="badge b-success">✅ Approved</span>
                : result.status==='Rejected' ? <span className="badge b-danger">❌ Rejected</span>
                : <span className="badge b-gray">—</span>}
              </div>
            </div>
            <div style={{padding:'6px 20px 14px'}}>
              <InfoRow label="🧪 Type"          value={<span className="badge b-info">{result.type}</span>} />
              <InfoRow label="📍 Location"      value={result.loc} />
              <InfoRow label="⚖️ Capacity"     value={result.cap} />
              <InfoRow label="🔖 Serial"        value={<span style={{fontSize:11,fontFamily:'monospace'}}>{result.serial}</span>} />
              {result.replacementSerial && <InfoRow label="🔄 Replacement Serial" value={<span style={{fontSize:11,fontFamily:'monospace'}}>{result.replacementSerial}</span>} />}
              <InfoRow label="📅 Date"          value={<span className="badge b-warn">{fmtDate(result.date)}</span>} />
              <InfoRow label="👤 Inspector"     value={result.inspector} />
              <InfoRow label="✅ Items Checked" value={<span style={{fontSize:11}}>{result.inspItems?.join(', ') || '—'}</span>} />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function InfoRow({ label, value }) {
  return (
    <div className="info-row">
      <span className="info-lbl">{label}</span>
      <span className="info-val">{value}</span>
    </div>
  )
}

import React from 'react'
import { useAuth } from './context/AuthContext'
import Landing        from './pages/Landing'
import EmployeeView   from './pages/EmployeeView'
import InspectorLogin from './pages/InspectorLogin'
import AdminLogin     from './pages/AdminLogin'
import Dashboard      from './pages/Dashboard'
import Profile        from './pages/Profile'
import Admin          from './pages/Admin'

export const DPWorldLogo = () => (
    <svg
        xmlns="http://www.w3.org/2000/svg"
        version="1.0"
        id="Layer_1"
        x="0"
        y="0"
        style={{
          height: '32px',        // Balanced height for a 64px navbar track
          width: '160px',        // Finely tuned width to prevent text distortion
          paddingLeft: '20px',   // Keeps your required 20px padding from the left edge
          boxSizing: 'border-box',
          overflow: 'visible'
        }}
        viewBox="35 -5 450 125"
        xmlSpace="preserve"
    >
      <g id="g58" transform="translate(-70.848 -10.701)">
        {/* Abstract Logo Gradients & Paths */}
        <linearGradient id="SVGID_1_" gradientUnits="userSpaceOnUse" x1="73.646" y1="98.501" x2="258.584" y2="51.303">
          <stop offset="0" style={{ stopColor: '#5eb77d', stopOpacity: 0.3 }} id="stop4" />
          <stop offset=".6" style={{ stopColor: '#5eb77d' }} id="stop6" />
          <stop offset=".964" style={{ stopColor: '#5eb77d', stopOpacity: 0.3627 }} id="stop8" />
          <stop offset="1" style={{ stopColor: '#5eb77d', stopOpacity: 0.3 }} id="stop10" />
        </linearGradient>
        <path d="M214.5 93.4c-16.7 6.2-35.3 6.9-52.5 2.7-14.2-3.3-27.3-10-40.8-14.8-21.5-7.7-32.3 0-46.3 16.1C80.5 83.7 92.5 68 116.5 70c15.9 1.3 30.4 5.9 42 7.5C213 85 252 54.2 251.2 21.8c2.9 16.1 4.5 54.1-36.7 71.6" id="path13" style={{ fill: 'url(#SVGID_1_)' }} />

        <linearGradient id="SVGID_2_" gradientUnits="userSpaceOnUse" x1="152.683" y1="123.507" x2="269.159" y2="83.401">
          <stop offset="0" style={{ stopColor: '#0f0f18', stopOpacity: 0.1 }} id="stop15" />
          <stop offset=".6" style={{ stopColor: '#0f0f18', stopOpacity: 0.95 }} id="stop17" />
          <stop offset="1" style={{ stopColor: '#0f0f18', stopOpacity: 0.3 }} id="stop19" />
        </linearGradient>
        <path style={{ fill: 'url(#SVGID_2_)' }} d="M204.6 135.6c-25 1.6-46.8-10.9-58.4-31 39.3 34.8 116.7 7.4 113.1-50 12.1 37.6-15.4 78.5-54.7 81" id="path22" />

        <linearGradient id="SVGID_3_" gradientUnits="userSpaceOnUse" x1="137.827" y1="44.147" x2="226.852" y2="44.147">
          <stop offset="0" style={{ stopColor: '#e72f64' }} id="stop40" />
          <stop offset=".9" style={{ stopColor: '#e72f64', stopOpacity: 0.1 }} id="stop42" />
        </linearGradient>
        <path style={{ fill: 'url(#SVGID_3_)' }} d="M158.6 77.5c-1.5-36.5 31.2-66.6 68.3-60.6-41.5-19.8-88.9 10.2-89 56.4 7.5 1.7 14.5 3.4 20.7 4.2" id="path45" />

        <g id="g56">
          <linearGradient id="SVGID_4_" gradientUnits="userSpaceOnUse" x1="173.658" y1="84.307" x2="179.726" y2="54.668">
            <stop offset="0" style={{ stopColor: '#68102f' }} id="stop47" />
            <stop offset=".15" style={{ stopColor: '#67102f', stopOpacity: 0.75 }} id="stop49" />
            <stop offset="1" style={{ stopColor: '#68102f', stopOpacity: 0 }} id="stop51" />
          </linearGradient>
          <path style={{ opacity: 0.5, fill: 'url(#SVGID_4_)' }} d="M158.6 77.5c-1.5-36.5 31.2-66.6 68.3-60.6-41.5-19.8-88.9 10.2-89 56.4 7.5 1.7 14.5 3.4 20.7 4.2" id="path54" />
        </g>

        {/* Structured Typography */}
        <text
            x="275"
            y="52"
            fill="#FFFFFF"
            style={{
              fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
              fontWeight: '800',
              letterSpacing: '1.5px'
            }}
        >
          <tspan fontSize="42px" dy="0">DP WORLD</tspan>
          <tspan x="275" dy="42" fontSize="26px" fill="#D1D3E0" style={{ fontWeight: '700', letterSpacing: '1px' }}>LOGISTIC PARK</tspan>
        </text>
      </g>
    </svg>
);


// Page meta: title, subtitle, back button target
const PAGE_META = {
  's-landing':      { title: null },
  's-employee':     { title: 'Employee View',    sub: 'Fire Extinguisher Info',     back: 's-landing' },
  's-login':        { title: 'Inspector Login',  sub: 'Authorized Personnel Only',  back: 's-landing' },
  's-admin-login':  { title: 'Admin Login',      sub: 'Management Access',          back: 's-landing' },
  's-dashboard':    { title: 'Inspector Dashboard', sub: null,                       actions: 'inspector' },
  's-profile':      { title: 'My Profile',       sub: 'Account Settings',           back: 's-dashboard' },
  's-admin':        { title: 'Admin Dashboard',  sub: 'Full Management Access',     actions: 'admin' },
}

export default function App() {
  const { screen, go, currentUser, doLogout, doAdminLogout } = useAuth()
  const meta = PAGE_META[screen] || {}

  const screens = {
    's-landing':      <Landing />,
    's-employee':     <EmployeeView />,
    's-login':        <InspectorLogin />,
    's-admin-login':  <AdminLogin />,
    's-dashboard':    <Dashboard />,
    's-profile':      <Profile />,
    's-admin':        <Admin />,
  }

  const isAdminScreen = screen === 's-admin'

  return (
    <>
      <div className="toast-slot"><Toast /></div>

      {/* ── Single top nav bar ── */}
      <nav className="dpw-nav" style={isAdminScreen ? {background:'#7f1d1d'} : {}}>
        {/* Left: logo + divider + title */}
        <div style={{display:'flex',alignItems:'center',gap:10,minWidth:0,overflow:'visible'}}>
          <a className="dpw-nav-logo" style={{cursor:'default',flexShrink:0}}>
            <DPWorldLogo />
            <div className="dpw-nav-divider"></div>
            <div className="dpw-nav-title">
              <span className="dpw-nav-title-main"></span>
              <span className="dpw-nav-title-sub"></span>
            </div>
          </a>

          {/* Page title (shown on inner pages) */}
          {meta.title && (
            <>
              <div style={{width:1,height:28,background:'rgba(255,255,255,.18)',flexShrink:0}}></div>
              <div style={{minWidth:0}}>
                <div style={{color:'#fff',fontSize:13,fontWeight:700,lineHeight:1.2,whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{meta.title}</div>
                {meta.sub && <div style={{color:'rgba(255,255,255,.45)',fontSize:10,marginTop:1}}>{meta.sub}</div>}
              </div>
            </>
          )}
        </div>

        {/* Right: badge on landing, buttons on inner pages */}
        <div style={{display:'flex',gap:7,flexShrink:0}}>
          {screen === 's-landing' && (
            <div className="dpw-nav-badge">🔥 Fire Safety System</div>
          )}
          {meta.back && (
            <button className="hdr-btn" onClick={() => go(meta.back)}>← Back</button>
          )}
          {meta.actions === 'inspector' && (
            <>
              <button className="hdr-btn" onClick={() => go('s-profile')}>👤 {currentUser?.name}</button>
              <button className="hdr-btn" onClick={doLogout}>Logout</button>
            </>
          )}
          {meta.actions === 'admin' && (
            <button className="hdr-btn" onClick={doAdminLogout}>Logout</button>
          )}
        </div>
      </nav>

      {screens[screen] || <Landing />}
    </>
  )
}

function Toast() {
  const { toast } = useAuth()
  return <div className={`toast${toast.show ? ' show' : ''}`}>{toast.msg}</div>
}

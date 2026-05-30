import React from 'react'
import { useAuth } from '../context/AuthContext'

export default function Landing() {
  const { go } = useAuth()

  return (
    <div className="screen active" id="s-landing">
      <div className="hero" style={{paddingTop:60,paddingBottom:60}}>
        <div className="hero-geo">
          <div className="hero-geo-inner"></div>
          <div className="hero-geo-2"></div>
          <div className="hero-geo-3"></div>
          <div className="hero-glow"></div>
        </div>
        <div className="hero-eyebrow">🔥 Fire Safety Management System</div>
        <h1>Fire Extinguisher<br/><span>Inspection</span></h1>
        <p className="hero-sub">Real-time tracking &amp; compliance management for DP World facilities</p>
        <div className="hero-divider"><div className="hero-divider-dot"></div></div>
      </div>

      <div className="cards-wrap">
        <div className="role-card red-card" onClick={() => go('s-admin-login')} style={{cursor:'pointer'}}>
          <div className="role-card-accent"></div>
          <div className="role-card-inner">
            <div className="role-icon-wrap rose">🛡️</div>
            <div className="role-card-body">
              <h3>Admin Access</h3>
              <p>Manage inspectors, view all reports — management only</p>
            </div>
            <div className="role-arrow">›</div>
          </div>
        </div>

        <div className="role-card gold-card" onClick={() => go('s-login')} style={{cursor:'pointer'}}>
          <div className="role-card-accent"></div>
          <div className="role-card-inner">
            <div className="role-icon-wrap amber">🔍</div>
            <div className="role-card-body">
              <h3>Inspector Access</h3>
              <p>Add inspections, manage history — authorized personnel only</p>
            </div>
            <div className="role-arrow">›</div>
          </div>
        </div>

        <div className="role-card" onClick={() => go('s-employee')} style={{cursor:'pointer'}}>
          <div className="role-card-accent"></div>
          <div className="role-card-inner">
            <div className="role-icon-wrap blue">👷</div>
            <div className="role-card-body">
              <h3>Employee Access</h3>
              <p>View extinguisher details and latest inspection status</p>
            </div>
            <div className="role-arrow">›</div>
          </div>
        </div>
      </div>

      <div className="footer-note" style={{marginTop:'auto'}}>
        © DP World Logistic Park 2026 — Fire Safety System - HSE Department
      </div>
      <div className="dpw-footer">Made By HSE Department Team — DP WORLD LOGISTIC PARK</div>
    </div>
  )
}

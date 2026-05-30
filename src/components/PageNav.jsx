import React from 'react'
import { useAuth } from '../context/AuthContext'

export default function PageNav({ title, sub, backTo, backLabel = '← Back', rightContent }) {
  const { go } = useAuth()
  return (
    <div style={{
      position:'fixed',top:0,left:0,right:0,zIndex:1000,
      display:'flex',alignItems:'center',justifyContent:'space-between',
      height:64,padding:'0 20px',
      background:'rgba(42,40,112,0.6)',
      backdropFilter:'blur(20px)',WebkitBackdropFilter:'blur(20px)',
      borderBottom:'1px solid rgba(255,255,255,0.12)',
      boxShadow:'0 4px 24px rgba(0,0,0,0.15)',
    }}>
      <div style={{display:'flex',alignItems:'center',gap:12}}>
        <DPLogo />
        <div style={{width:1,height:28,background:'rgba(255,255,255,0.2)'}}/>
        <div>
          <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:15,fontWeight:800,color:'#fff',letterSpacing:'.06em',textTransform:'uppercase',lineHeight:1}}>{title}</div>
          {sub && <div style={{fontSize:9,fontWeight:600,color:'rgba(255,255,255,0.65)',letterSpacing:'.14em',textTransform:'uppercase',marginTop:2}}>{sub}</div>}
        </div>
      </div>
      <div style={{display:'flex',gap:8,alignItems:'center'}}>
        {rightContent}
        {backTo && <button className="hdr-btn" onClick={() => go(backTo)}>{backLabel}</button>}
      </div>
    </div>
  )
}

function DPLogo() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="100 -5 580 275" style={{height:26,width:'auto'}}>
      <path d="M0 0 C34.86 -0.25 48.57 3.2 89.57 17.2 C86.7 19 40.28 14.2 -43.37 53.63 C-58.43 67.2 -110.43 196.2 -119.08 195.72 C-172.43 183.2 -172.22 132.36 C-116.43 50.2 C-85.14 21.5 -43.2 0.26 0 0 Z" fill="#DD2C5F" transform="translate(469.43,-0.2)"/>
      <path d="M0 0 C48.57 3.2 89.57 17.2 40.28 14.2 C-43.37 53.63 -109.5 178.77 -39.11 203.59 C37.53 194.28 160.57 32.2 169.87 74.81 C146.57 160.2 113.57 205.2 C71.15 245.43 -40.14 259.39 C-246.43 201.2 -315.61 216.45 -353.24 244.64 C-337.69 213.12 -283.43 178.2 C-172.43 183.2 -47.45 127.64 C0.08 17.2 0 0 Z" fill="#5DB77C" transform="translate(469.43,-0.2)"/>
      <path d="M0 0 C16.97 53.73 -15.2 148.14 -30.24 169.88 C-59.78 206.81 -148.19 238.23 C-247.86 231.23 -286.94 199.94 C-331 149 C-237 189 -172 189 C-75 151 0 0 Z" fill="#0E0E17" transform="translate(653,128)"/>
    </svg>
  )
}

import React, { useEffect, useState } from 'react'

export default function SplashScreen({ onDone }) {
  const [phase, setPhase] = useState('visible') // 'visible' | 'fading' | 'gone'

  useEffect(() => {
    // Listen for the app to signal it's ready
    const handleReady = () => {
      setPhase('fading')
      setTimeout(() => {
        setPhase('gone')
        onDone && onDone()
      }, 600)
    }

    window.__splashReady = handleReady

    // Safety fallback: max 6 seconds
    const fallback = setTimeout(handleReady, 6000)
    return () => clearTimeout(fallback)
  }, [onDone])

  if (phase === 'gone') return null

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 9999,
      background: 'linear-gradient(145deg, #1a1850 0%, #2a2870 50%, #1a1850 100%)',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      opacity: phase === 'fading' ? 0 : 1,
      transition: 'opacity 0.6s ease',
      pointerEvents: phase === 'fading' ? 'none' : 'all',
    }}>
      {/* Subtle background pattern */}
      <div style={{
        position: 'absolute', inset: 0,
        backgroundImage: 'radial-gradient(circle at 30% 20%, rgba(93,183,124,0.08) 0%, transparent 50%), radial-gradient(circle at 70% 80%, rgba(221,44,95,0.08) 0%, transparent 50%)',
        pointerEvents: 'none',
      }} />

      {/* Main content */}
      <div style={{display:'flex',flexDirection:'column',alignItems:'center',gap:0,position:'relative'}}>

        {/* Logo */}
          <div style={{
          marginBottom: 32,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          width: '100%',
          padding: '10px 0'
        }}>
          <svg
              xmlns="http://www.w3.org/2000/svg"
              id="Layer_1"
              x="0px"
              y="0px"
              style={{
                height: '120px', // Increased size for a bolder splash screen presence
                width: 'auto',
                overflow: 'visible',
                filter: 'drop-shadow(0 8px 32px rgba(93,183,124,0.22))'
              }}
              viewBox="0 0 380 230" // Optimized viewBox coordinates to prevent clipping on scaled elements
          >
            <g id="g58">
              {/* Dynamic Linear Vector Gradients */}
              <linearGradient
                  id="SVGID_1_"
                  gradientUnits="userSpaceOnUse"
                  x1="73.645798"
                  y1="98.500999"
                  x2="258.58371"
                  y2="51.303299"
              >
                <stop offset="0" style={{ stopColor: '#5EB77D', stopOpacity: 0.3 }} />
                <stop offset="0.6" style={{ stopColor: '#5EB77D' }} />
                <stop offset="0.9641" style={{ stopColor: '#5EB77D', stopOpacity: 0.3627 }} />
                <stop offset="1" style={{ stopColor: '#5EB77D', stopOpacity: 0.3 }} />
              </linearGradient>

              {/* Primary Visual Paths */}
              <path
                  d="M 214.5,93.4 C 197.8,99.6 179.2,100.3 162,96.1 147.8,92.8 134.7,86.1 121.2,81.3 99.7,73.6 88.9,81.3 74.9,97.4 80.5,83.7 92.5,68 116.5,70 c 15.9,1.3 30.4,5.9 42,7.5 54.5,7.5 93.5,-23.3 92.7,-55.7 2.9,16.1 4.5,54.1 -36.7,71.6 z"
                  id="path13"
                  style={{ fill: 'url(#SVGID_1_)' }}
              />

              <linearGradient
                  id="SVGID_00000015325242540316613450000000312388739388504509_"
                  gradientUnits="userSpaceOnUse"
                  x1="152.68311"
                  y1="123.5069"
                  x2="269.15881"
                  y2="83.401199"
              >
                <stop offset="0" style={{ stopColor: '#0F0F18', stopOpacity: 0.1 }} />
                <stop offset="0.6" style={{ stopColor: '#0F0F18', stopOpacity: 0.95 }} />
                <stop offset="1" style={{ stopColor: '#0F0F18', stopOpacity: 0.3 }} />
              </linearGradient>

              <path
                  style={{ fill: 'url(#SVGID_00000015325242540316613450000000312388739388504509_)' }}
                  d="m 204.6,135.6 c -25,1.6 -46.8,-10.9 -58.4,-31 39.3,34.8 116.7,7.4 113.1,-50 12.1,37.6 -15.4,78.5 -54.7,81 z"
                  id="path22"
              />

              {/* Corporate Branding Text Paths Block (DP WORLD) */}
              <g id="g38">
                <path d="m 56.4,174.8 c -13.1,0 -20.1,0 -20.1,0 v 39.1 c 0,0 7.2,0 20.1,0 12.9,0 20.2,-9.4 20.2,-19.5 0,-10.2 -7.1,-19.6 -20.2,-19.6 z m 0,30.3 c -6.9,0 -10.8,0 -10.8,0 v -21.7 c 0,0 3.8,0 10.8,0 7,0 10.9,5.2 10.9,10.9 -0.1,5.6 -4,10.8 -10.9,10.8 z" id="path24" style={{ fill: '#ffffff' }} />
                <path d="m 343.5,174.8 c -13.1,0 -20.1,0 -20.1,0 v 39.1 c 0,0 7.2,0 20.1,0 12.9,0 20.2,-9.4 20.2,-19.5 0,-10.2 -7.1,-19.6 -20.2,-19.6 z m 0,30.3 c -6.9,0 -10.8,0 -10.8,0 v -21.7 c 0,0 3.8,0 10.8,0 7,0 10.9,5.2 10.9,10.9 0,5.6 -4,10.8 -10.9,10.8 z" id="path26" style={{ fill: '#ffffff' }} />
                <path d="m 80.6,174.8 c 0,0 14.4,0 22.9,0 8.5,0 15,6 15,14.6 0,8.6 -6.6,14.7 -15.1,14.7 -8.5,0 -13.5,0 -13.5,0 v 9.8 h -9.3 z m 9.3,8.4 v 12.1 H 103 c 8.1,0.1 8.1,-12.2 0,-12.1 z" id="path28" style={{ fill: '#ffffff' }} />
                <path d="m 184.6,174.8 -8.1,23.9 -8.7,-23.9 c -0.1,0 -11.7,0 -11.8,0 l -8.7,23.9 -8.1,-23.9 h -9.4 l 12.3,39.1 h 9.3 l 10.6,-29.2 10.6,29.2 h 9.3 l 12.3,-39.1 z" id="path30" style={{ fill: '#ffffff' }} />
                <path d="m 240.4,174.8 h 24 c 4.2,0 8,1.2 10.8,4 5.9,5.7 4.7,17 -2.5,21 l 7.2,14.1 h -10.2 l -5.5,-11.7 h -14.6 v 11.7 h -9.3 v -39.1 z m 9.3,8.5 v 10.4 h 14.1 c 3.6,0.1 5.7,-2 5.8,-5.2 0,-3.5 -2.2,-5.2 -5.8,-5.1 z" id="path32" style={{ fill: '#ffffff' }} />
                <path d="m 284.3,174.8 h 9.3 v 30.1 h 25.9 v 8.9 h -35.2 z" id="path34" style={{ fill: '#ffffff' }} />
                <path d="m 214.9,174.3 c -12.6,0 -21.3,7.9 -21.3,20 0,12.1 8.7,20 21.3,20 12.6,0 21.3,-7.9 21.3,-20 -0.1,-12.1 -8.7,-20 -21.3,-20 z m 0,30.8 c 0,0 0,0 0,0 0,0 0,0 0,0 v 0 c -7.1,0 -12,-4.3 -12,-10.8 0,-6.5 4.9,-10.8 12,-10.8 v 0 c 0,0 0,0 0,0 0,0 0,0 0,0 7.1,0 12,4.3 12,10.8 0,6.5 -5,10.8 -12,10.8 z" id="path36" style={{ fill: '#ffffff' }} />
              </g>

              {/* Integrated Secondary Typography (LOGISTIC PARK) */}
              <text
                  x="195"
                  y="234"
                  textAnchor="middle"
                  fill="#5DB77C"
                  style={{
                    fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                    fontWeight: '700',
                    fontSize: '13px',
                    letterSpacing: '5px'
                  }}
              >
                LOGISTIC PARK
              </text>
            </g>

            {/* Upper Decorative Swoop Layer Gradients */}
            <linearGradient
                id="SVGID_00000165934167110435584950000002565868080169731713_"
                gradientUnits="userSpaceOnUse"
                x1="137.82719"
                y1="44.1465"
                x2="226.8519"
                y2="44.1465"
            >
              <stop offset="0" style={{ stopColor: '#E72F64' }} />
              <stop offset="0.9" style={{ stopColor: '#E72F64', stopOpacity: 0.1 }} />
            </linearGradient>
            <path
                style={{ fill: 'url(#SVGID_00000165934167110435584950000002565868080169731713_)' }}
                d="m 158.6,77.5 v 0 C 157.1,41 189.8,10.9 226.9,16.9 185.4,-2.9 138,27.1 137.9,73.3 c 7.5,1.7 14.5,3.4 20.7,4.2 z"
                id="path45"
            />

            <g id="g56">
              <linearGradient
                  id="SVGID_00000000907424882148723390000013523049299162079409_"
                  gradientUnits="userSpaceOnUse"
                  x1="173.65829"
                  y1="84.307198"
                  x2="179.7261"
                  y2="54.668301"
              >
                <stop offset="0" style={{ stopColor: '#68102F' }} />
                <stop offset="0.15" style={{ stopColor: '#67102F', stopOpacity: 0.75 }} />
                <stop offset="1" style={{ stopColor: '#68102F', stopOpacity: 0 }} />
              </linearGradient>
              <path
                  style={{ opacity: 0.5, fill: 'url(#SVGID_00000000907424882148723390000013523049299162079409_)' }}
                  d="m 158.6,77.5 v 0 C 157.1,41 189.8,10.9 226.9,16.9 185.4,-2.9 138,27.1 137.9,73.3 c 7.5,1.7 14.5,3.4 20.7,4.2 z"
                  id="path54"
              />
            </g>
          </svg>
        </div>

        {/* Brand name */}
        <div style={{
          fontFamily: "'Barlow Condensed', sans-serif",
          fontSize: 32, fontWeight: 800, color: '#fff',
          letterSpacing: '.1em', textTransform: 'uppercase',
          lineHeight: 1, marginBottom: 4,
        }}></div>
        <div style={{
          fontSize: 11, fontWeight: 600, color: 'rgba(93,183,124,0.9)',
          letterSpacing: '.22em', textTransform: 'uppercase', marginBottom: 40,
        }}></div>

        {/* Loading bar */}
        <div style={{width: 220, marginBottom: 0}}>
          <div style={{
            height: 10, borderRadius: 99,
            background: 'rgba(255,255,255,0.1)',
            overflow: 'hidden',
          }}>
            <div style={{
              height: '100%',
              background: 'linear-gradient(90deg, #5DB77C, #3e3c90, #DD2C5F, #5DB77C)',
              backgroundSize: '200% 100%',
              borderRadius: 99,
              animation: 'splash-bar 1.5s ease-in-out infinite',
            }} />
          </div>
        </div>
      </div>

      {/* Footer */}
      <div style={{
        position: 'absolute', bottom: 32, left: 0, right: 0,
        textAlign: 'center',
        fontSize: 10, fontWeight: 500, letterSpacing: '.2em',
        textTransform: 'uppercase',
        color: 'rgba(255,255,255,0.28)',
      }}>
        By HSE Department
      </div>

      <style>{`
        @keyframes splash-bar {
          0%   { background-position: 200% center; width: 30%; }
          50%  { background-position: 0% center;   width: 80%; }
          100% { background-position: -200% center; width: 30%; }
        }
      `}</style>
    </div>
  )
}

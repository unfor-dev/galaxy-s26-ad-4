import { useState, useEffect, Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import Scene3D from './Scene3D'
import './App.css'


// ───── Samsung official wordmark SVG (local, from worldvectorlogo) ─────
function SamsungLogo({ className }) {
  return (
    <img
      className={className}
      src="/samsung-logo.svg"
      alt="Samsung"
      draggable={false}
    />
  )
}

// ───── Galaxy AI sparkle icon — Samsung original animated GIF ─────
function AISparkle({ className }) {
  return (
    <img
      className={className}
      src="https://live-chat-static.sprinklr.com/prod-124-8805/icons/Spinnerlogo.gif"
      alt=""
      draggable={false}
    />
  )
}

export default function App() {
  const [phase, setPhase] = useState('loading')
  const [modelLoaded, setModelLoaded] = useState(false)

  useEffect(() => {
    if (!modelLoaded) return
    const t = setTimeout(() => setPhase('reveal'), 250)
    return () => clearTimeout(t)
  }, [modelLoaded])

  return (
    <div className={`banner banner-phase-${phase}`}>
      {/* Background */}
      <div className="banner-bg" />

      {/* Vignette gradients */}
      <div className="deco-top-gradient" />
      <div className="deco-bottom-gradient" />

      {/* 3D Canvas */}
      <div className="canvas-layer">
        <Canvas
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance',
            stencil: false,
            depth: true,
          }}
          camera={{ position: [0, 0, 4.2], fov: 45, near: 0.1, far: 20 }}
          dpr={[1, 2]}
          performance={{ min: 0.5 }}
        >
          <Suspense fallback={null}>
            <Scene3D
              phase={phase}
              onLoaded={() => setModelLoaded(true)}
              onCinematicEnd={() => setPhase('ui')}
            />
          </Suspense>
        </Canvas>
      </div>

      {/* ── TOP: SAMSUNG + hero copy ── */}
      <header className={`top-card ${phase === 'ui' ? 'visible' : ''}`}>
        <span className="liquid brand-liquid">
          <SamsungLogo className="brand-logo" />
        </span>

        <h1 className="liquid product-name">
          <span className="product-text">
            Galaxy S26<span className="plus-sign">+</span>
          </span>
        </h1>

        <p className="liquid ai-line">
          <span className="ai-text">Galaxy AI</span>
          <AISparkle className="ai-sparkle" />
        </p>
      </header>

      {/* ── FLOATING FEATURE CHIPS around phone ── */}
      <span className={`liquid chip chip-floating chip-200mp ${phase === 'ui' ? 'visible' : ''}`}>
        <span className="chip-value">200</span>
        <span className="chip-unit">MP</span>
      </span>
      <span className={`liquid chip chip-floating chip-battery ${phase === 'ui' ? 'visible' : ''}`}>
        <span className="chip-value">5000</span>
        <span className="chip-unit">mAh</span>
      </span>

      {/* ── BOTTOM: Cobalt Violet above, Learn more below ── */}
      <footer className={`bottom-card ${phase === 'ui' ? 'visible' : ''}`}>
        <span className="liquid color-line">
          <span className="color-swatch" />
          <span className="color-label">Cobalt Violet</span>
        </span>
        <button className="cta-link">
          Learn more
          <svg width="12" height="12" viewBox="0 0 13 13" fill="none" aria-hidden>
            <path d="M1.5 6.5h10M7.5 2.5l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </footer>

      {/* ── LOADING — minimalist ── */}
      <div className={`loading-screen ${phase !== 'loading' ? 'fade-out' : ''}`}>
        <img
          className="loader-gif"
          src="https://live-chat-static.sprinklr.com/prod-124-8805/icons/Spinnerlogo.gif"
          alt=""
        />
        <SamsungLogo className="loader-logo" />
      </div>
    </div>
  )
}

import { useCallback, useEffect, useRef, useState } from 'react'

const MAX_PULL = 64
const ACTIVATION_THRESHOLD = 36

export default function PullStringLamp({ isLit, onToggle }) {
  const [pullY, setPullY] = useState(0)
  const [pullX, setPullX] = useState(0)
  const [isDragging, setIsDragging] = useState(false)

  const dragStateRef = useRef({
    active: false,
    startX: 0,
    startY: 0,
    triggered: false,
  })

  const endDrag = useCallback(() => {
    if (!dragStateRef.current.active) return
    dragStateRef.current.active = false
    dragStateRef.current.triggered = false
    setIsDragging(false)
    setPullY(0)
    setPullX(0)
  }, [])

  useEffect(() => {
    if (!isDragging) return

    function handlePointerMove(e) {
      const state = dragStateRef.current
      if (!state.active) return

      const dy = Math.max(0, Math.min(MAX_PULL, e.clientY - state.startY))
      const dx = Math.max(-18, Math.min(18, (e.clientX - state.startX) * 0.35))

      setPullY(dy)
      setPullX(dx)

      if (dy >= ACTIVATION_THRESHOLD && !state.triggered) {
        state.triggered = true
        onToggle()
      }
    }

    window.addEventListener('pointermove', handlePointerMove)
    window.addEventListener('pointerup', endDrag)
    window.addEventListener('pointercancel', endDrag)

    return () => {
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('pointerup', endDrag)
      window.removeEventListener('pointercancel', endDrag)
    }
  }, [isDragging, endDrag, onToggle])

  function handlePointerDown(e) {
    e.preventDefault()
    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      triggered: false,
    }
    setIsDragging(true)
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onToggle()
    }
  }

  // String anchor under the lamp shade
  const anchorX = 238
  const anchorY = 176
  const restLength = 68
  const knobX = anchorX + pullX
  const knobY = anchorY + restLength + pullY
  const midX = anchorX + pullX * 0.45
  const midY = anchorY + (restLength + pullY) * 0.55

  const progress = Math.min(1, pullY / ACTIVATION_THRESHOLD)

  return (
    <div className={`lamp-stage ${isLit ? 'is-lit' : ''}`}>
      {/* Ambient radial glow behind lamp */}
      <div className="lamp-ambient-glow" aria-hidden="true" />

      {/* Floating dust particles inside the light beam */}
      <div className="dust-layer" aria-hidden="true">
        <span className="dust-particle p1" />
        <span className="dust-particle p2" />
        <span className="dust-particle p3" />
        <span className="dust-particle p4" />
        <span className="dust-particle p5" />
        <span className="dust-particle p6" />
        <span className="dust-particle p7" />
        <span className="dust-particle p8" />
      </div>

      <svg
        className="lamp-svg"
        viewBox="0 0 420 360"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Interactive desk lamp workspace"
      >
        <defs>
          <linearGradient id="beamGrad" x1="215" y1="170" x2="215" y2="335" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#fde047" stopOpacity="0.48" />
            <stop offset="45%" stopColor="#f59e0b" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
          </linearGradient>

          <radialGradient id="bulbGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fef9c3" stopOpacity="1" />
            <stop offset="45%" stopColor="#facc15" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
          </radialGradient>

          <linearGradient id="shadeGrad" x1="160" y1="90" x2="265" y2="180" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={isLit ? '#4b5563' : '#2c2f36'} />
            <stop offset="100%" stopColor={isLit ? '#1f2937' : '#181a1f'} />
          </linearGradient>

          <linearGradient id="deskGrad" x1="20" y1="318" x2="400" y2="340" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1b1c20" />
            <stop offset="50%" stopColor={isLit ? '#3a2e1c' : '#24252a'} />
            <stop offset="100%" stopColor="#18191d" />
          </linearGradient>

          <radialGradient id="deskSpot" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#facc15" stopOpacity="0.34" />
            <stop offset="60%" stopColor="#f59e0b" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
          </radialGradient>

          <filter id="softBlur" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="8" />
          </filter>
        </defs>

        {/* Cone light beam (visible when lit) */}
        <g className="lamp-beam-group">
          <polygon
            points="168,175 262,175 375,320 55,320"
            fill="url(#beamGrad)"
            filter="url(#softBlur)"
          />
          <ellipse cx="215" cy="318" rx="145" ry="18" fill="url(#deskSpot)" />
        </g>

        {/* Desk Surface */}
        <rect x="20" y="316" width="380" height="14" rx="7" fill="url(#deskGrad)" />
        <rect
          x="26"
          y="316"
          width="368"
          height="2"
          rx="1"
          fill={isLit ? 'rgba(250, 204, 21, 0.35)' : 'rgba(255, 255, 255, 0.08)'}
        />

        {/* Decorative Stacked Books on Left */}
        <g className="desk-books">
          <rect x="44" y="298" width="76" height="18" rx="3" fill={isLit ? '#78350f' : '#2a2623'} />
          <rect x="48" y="302" width="68" height="3" rx="1.5" fill={isLit ? '#f59e0b' : '#4a4540'} opacity="0.5" />
          <rect x="52" y="282" width="64" height="16" rx="3" fill={isLit ? '#1e3a5f' : '#232830'} />
          <rect x="56" y="286" width="56" height="2.5" rx="1" fill={isLit ? '#93c5fd' : '#424954'} opacity="0.45" />
          <rect x="58" y="268" width="54" height="14" rx="3" fill={isLit ? '#14532d' : '#1f2923'} />
        </g>

        {/* Small Decorative Plant on Right */}
        <g className="desk-plant">
          <path d="M332 292 L364 292 L358 316 L338 316 Z" fill={isLit ? '#92400e' : '#332924'} />
          <rect x="330" y="288" width="36" height="6" rx="3" fill={isLit ? '#b45309' : '#3d312b'} />
          <path
            d="M348 288 C346 270, 334 260, 326 264 C332 276, 342 282, 348 288 Z"
            fill={isLit ? '#22c55e' : '#23382b'}
          />
          <path
            d="M348 288 C350 266, 364 256, 372 262 C365 274, 355 282, 348 288 Z"
            fill={isLit ? '#16a34a' : '#1e3025'}
          />
          <path
            d="M348 288 C348 264, 348 250, 348 248 C354 258, 354 274, 348 288 Z"
            fill={isLit ? '#4ade80' : '#284031'}
          />
        </g>

        {/* Lamp Base & Articulated Arm */}
        <g className="lamp-structure">
          {/* Base */}
          <ellipse cx="145" cy="316" rx="44" ry="8" fill="#18191e" />
          <path d="M108 315 C108 303, 182 303, 182 315 Z" fill={isLit ? '#374151' : '#26282e'} />
          <rect x="139" y="294" width="12" height="14" rx="4" fill="#2f323a" />

          {/* Lower & Upper Arm */}
          <path
            d="M145 296 L112 204 L182 118"
            stroke="#3a3d45"
            strokeWidth="10"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M145 296 L112 204 L182 118"
            stroke={isLit ? '#6b7280' : '#4b505c'}
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.5"
          />

          {/* Joints */}
          <circle cx="112" cy="204" r="8" fill="#23252b" stroke="#f59e0b" strokeOpacity={isLit ? '0.65' : '0.2'} strokeWidth="2" />
          <circle cx="182" cy="118" r="7" fill="#23252b" stroke="#f59e0b" strokeOpacity={isLit ? '0.65' : '0.2'} strokeWidth="2" />

          {/* Lamp Shade Neck */}
          <path d="M182 118 L208 112" stroke="#3a3d45" strokeWidth="8" strokeLinecap="round" />

          {/* Bulb (under shade) */}
          <circle
            cx="215"
            cy="174"
            r={isLit ? 28 : 12}
            fill={isLit ? 'url(#bulbGlow)' : '#3f424b'}
            opacity={isLit ? 1 : 0.6}
          />
          <circle
            cx="215"
            cy="172"
            r="10"
            fill={isLit ? '#fef08a' : '#4b4f5a'}
          />

          {/* Lamp Shade */}
          <path
            d="M188 108 C194 94, 236 94, 242 108 L268 174 C244 182, 186 182, 162 174 Z"
            fill="url(#shadeGrad)"
            stroke={isLit ? 'rgba(250, 204, 21, 0.55)' : 'rgba(255, 255, 255, 0.12)'}
            strokeWidth="1.5"
          />
          {/* Inner rim highlight */}
          <ellipse
            cx="215"
            cy="174"
            rx="53"
            ry="6"
            fill={isLit ? 'rgba(253, 224, 71, 0.35)' : 'rgba(0, 0, 0, 0.45)'}
          />
        </g>

        {/* Interactive Pull String */}
        <g className={`pull-string-group ${isDragging ? 'dragging' : 'spring-return'}`}>
          {/* Subtle socket */}
          <circle cx={anchorX} cy={anchorY} r="3.5" fill="#9ca3af" />

          {/* Cord */}
          <path
            d={`M ${anchorX} ${anchorY} Q ${midX} ${midY} ${knobX} ${knobY}`}
            stroke={isLit ? '#fde047' : '#d1d5db'}
            strokeWidth="2.5"
            strokeLinecap="round"
            fill="none"
          />

          {/* Invisible larger hit target + visible pull knob */}
          <g
            className="pull-handle"
            transform={`translate(${knobX}, ${knobY})`}
            onPointerDown={handlePointerDown}
            onKeyDown={handleKeyDown}
            role="switch"
            aria-checked={isLit}
            aria-label="Pull string to toggle desk lamp"
            tabIndex={0}
          >
            <circle cx="0" cy="0" r="24" fill="transparent" />
            <circle
              cx="0"
              cy="0"
              r={isDragging ? 8.5 : 7}
              fill={isLit || progress > 0.7 ? '#facc15' : '#e5e7eb'}
              stroke="#18181b"
              strokeWidth="2"
            />
            <circle cx="0" cy="0" r="2.5" fill="#713f12" opacity="0.65" />
          </g>
        </g>
      </svg>

      <div className="lamp-hint" aria-live="polite">
        <span className={`lamp-status-dot ${isLit ? 'on' : ''}`} />
        {isLit ? 'Lamp ON — pull string down to turn off' : 'Pull the string down to turn on the lamp'}
      </div>
    </div>
  )
}

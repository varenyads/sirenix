import { useEffect, useRef } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { TechCard, TargetGlyph } from '../../components/Primitives'
import { useVisibility } from '../../lib/useVisibility'
import { CAMERA_PROFILES, formatTime } from '../engine'
import { CAMERA_SPOTS, FURNITURE, VIEW_H, VIEW_W } from '../scene'
import type { LightingMode, Point, SweepResult } from '../types'

function rectOf(id: string) {
  const item = FURNITURE.find((furniture) => furniture.id === id)
  return item?.rect ?? { x: 0, y: 0, w: 0, h: 0 }
}

function pointOnArc(origin: Point, angleDeg: number, length: number) {
  const angle = (angleDeg * Math.PI) / 180
  return {
    x: origin.x + Math.cos(angle) * length,
    y: origin.y + Math.sin(angle) * length,
  }
}

function MapObject({ children, label, x, y }: { children: React.ReactNode; label: string; x: number; y: number }) {
  return (
    <g>
      {children}
      <text
        x={x}
        y={y}
        textAnchor="middle"
        fill="#5C5C63"
        fontFamily="'Geist Mono', monospace"
        fontSize="6.5"
        letterSpacing="1.1"
      >
        {label}
      </text>
    </g>
  )
}

export function FloorPlan({
  device,
  lighting,
  rfInstalled,
  result,
  elapsed,
  onMove,
  onNudge,
  onMark,
  onNewSweep,
}: {
  device: Point
  lighting: LightingMode
  rfInstalled: boolean
  result: SweepResult | null
  elapsed: number
  onMove: (point: Point) => void
  onNudge: (dx: number, dy: number) => void
  onMark: () => void
  onNewSweep: () => void
}) {
  const svgRef = useRef<SVGSVGElement>(null)
  const draggingRef = useRef(false)
  const pendingRef = useRef<Point | null>(null)
  const rafRef = useRef<number | null>(null)
  const reduced = useReducedMotion()
  const { ref: visibilityRef, active } = useVisibility<HTMLDivElement>('80px')
  const complete = result !== null

  const bed = rectOf('bed')
  const nightstand = rectOf('nightstand')
  const desk = rectOf('desk')
  const chair = rectOf('chair')
  const wardrobe = rectOf('wardrobe')
  const tvUnit = rectOf('tv-console')
  const socket = CAMERA_SPOTS.find((spot) => spot.id === 'socket')?.position ?? { x: 52, y: 520 }
  const clock = CAMERA_SPOTS.find((spot) => spot.id === 'clock')?.position ?? { x: 746, y: 314 }
  const smoke = CAMERA_SPOTS.find((spot) => spot.id === 'smoke')?.position ?? { x: 500, y: 108 }

  const flushMove = () => {
    rafRef.current = null
    if (pendingRef.current) {
      onMove(pendingRef.current)
      pendingRef.current = null
    }
  }

  const scheduleMove = (point: Point) => {
    pendingRef.current = point
    if (rafRef.current === null) {
      rafRef.current = requestAnimationFrame(flushMove)
    }
  }

  useEffect(
    () => () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
    },
    [],
  )

  const fromPointer = (event: React.PointerEvent<SVGSVGElement>): Point => {
    const rect = event.currentTarget.getBoundingClientRect()
    return {
      x: ((event.clientX - rect.left) / rect.width) * VIEW_W,
      y: ((event.clientY - rect.top) / rect.height) * VIEW_H,
    }
  }

  const onPointerDown = (event: React.PointerEvent<SVGSVGElement>) => {
    if (complete || event.button !== 0) return
    event.preventDefault()
    event.currentTarget.focus()
    event.currentTarget.setPointerCapture(event.pointerId)
    draggingRef.current = true
    scheduleMove(fromPointer(event))
  }

  const onPointerMove = (event: React.PointerEvent<SVGSVGElement>) => {
    if (!draggingRef.current || complete) return
    scheduleMove(fromPointer(event))
  }

  const endDrag = (event: React.PointerEvent<SVGSVGElement>) => {
    draggingRef.current = false
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
  }

  const onKeyDown = (event: React.KeyboardEvent<SVGSVGElement>) => {
    if (complete) return
    const key = event.key.toLowerCase()
    const step = event.shiftKey ? 54 : 18
    let dx = 0
    let dy = 0
    if (key === 'arrowleft' || key === 'a') dx = -step
    else if (key === 'arrowright' || key === 'd') dx = step
    else if (key === 'arrowup' || key === 'w') dy = -step
    else if (key === 'arrowdown' || key === 's') dy = step
    else return
    event.preventDefault()
    onNudge(dx, dy)
  }

  const camera = result?.cameraSpot ?? null
  const halfFov = (camera?.fovDeg ?? 82) / 2
  const coneLeft = camera ? pointOnArc(camera.position, camera.facingDeg - halfFov, 330) : null
  const coneRight = camera ? pointOnArc(camera.position, camera.facingDeg + halfFov, 330) : null
  const cameraLabelX = camera ? (camera.position.x > 760 ? camera.position.x - 24 : camera.position.x + 24) : 0
  const cameraAnchor = camera && camera.position.x > 760 ? 'end' : 'start'

  return (
    <TechCard className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] px-4 py-3.5 sm:px-5">
        <div>
          <p className="micro text-faint">ROOM PLAN / DEMO 412</p>
          <h3 className="sim-card-title mt-1.5">Sweep the room</h3>
        </div>
        <div className="flex items-center gap-2">
          <span className="chip">
            <span className={`h-1 w-1 rounded-full ${lighting === 'dim' ? 'bg-white/60' : 'bg-white/20'}`} />
            LIGHT {lighting.toUpperCase()}
          </span>
          <span className="chip">
            <span className={`h-1 w-1 rounded-full ${rfInstalled ? 'bg-white/60' : 'bg-white/20'}`} />
            RF {rfInstalled ? 'ON' : 'OFF'}
          </span>
        </div>
      </div>

      <div ref={visibilityRef} className="relative bg-[#0b0b0d]">
        <div className="pointer-events-none absolute left-4 top-3 z-10 flex items-center gap-2 border border-white/[0.08] bg-[#0a0a0b]/70 px-2 py-1 backdrop-blur-sm">
          <span className="status-dot" />
          <span className="micro-sm text-muted">PLAN VIEW / 1:100</span>
        </div>
        <div className="pointer-events-none absolute right-4 top-3 z-10 hidden border border-white/[0.08] bg-[#0a0a0b]/70 px-2 py-1 backdrop-blur-sm sm:block">
          <span className="micro-sm text-faint">N ↑ / CEILING PROJECTION</span>
        </div>
        <div className="pointer-events-none absolute bottom-3 left-4 z-10 border border-white/[0.08] bg-[#0a0a0b]/75 px-2 py-1 backdrop-blur-sm">
          <span className="mono text-[9px] text-muted">
            X {String(Math.round(device.x)).padStart(4, '0')} · Y {String(Math.round(device.y)).padStart(4, '0')}
          </span>
        </div>
        <div className="pointer-events-none absolute bottom-3 right-4 z-10 hidden border border-white/[0.08] bg-[#0a0a0b]/75 px-2 py-1 backdrop-blur-sm sm:block">
          <span className="micro-sm text-faint">{complete ? 'SWEEP MARKED' : 'CAMERA UNDISCLOSED'}</span>
        </div>

        <svg
          ref={svgRef}
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          className={`floor-svg block w-full select-none ${complete ? 'is-complete' : ''} ${active ? '' : 'motion-paused'}`}
          role="application"
          tabIndex={0}
          aria-label={`Interactive hotel room floor plan. Detector at X ${Math.round(device.x)}, Y ${Math.round(device.y)}. ${
            complete ? 'Sweep complete.' : 'Move the detector with drag, arrow keys, or WASD.'
          }`}
          aria-describedby="floorplan-instructions"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onLostPointerCapture={() => {
            draggingRef.current = false
          }}
          onKeyDown={onKeyDown}
        >
          <defs>
            <pattern id="floor-grid" width="25" height="25" patternUnits="userSpaceOnUse">
              <path d="M25 0H0V25" fill="none" stroke="rgba(255,255,255,0.035)" strokeWidth="0.7" />
            </pattern>
            <pattern id="floor-grid-major" width="100" height="100" patternUnits="userSpaceOnUse">
              <path d="M100 0H0V100" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="0.8" />
            </pattern>
            <clipPath id="floor-clip">
              <rect x="30" y="40" width="940" height="620" />
            </clipPath>
            <radialGradient id="device-glow-small" cx="50%" cy="50%" r="50%">
              <stop offset="0" stopColor="#fff" stopOpacity="0.12" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </radialGradient>
          </defs>

          <rect width="1000" height="700" fill="#0B0B0D" />
          <rect x="30" y="40" width="940" height="620" fill="url(#floor-grid)" />
          <rect x="30" y="40" width="940" height="620" fill="url(#floor-grid-major)" />

          <g opacity="0.32" stroke="rgba(255,255,255,0.24)" fill="none">
            <path d="M30 18h940M30 13v10M500 13v10M970 13v10" />
            <path d="M12 40v620M7 40h10M7 350h10M7 660h10" />
          </g>
          <g fontFamily="'Geist Mono', monospace" fill="#5C5C63" fontSize="6.5" letterSpacing="1">
            <text x="500" y="12" textAnchor="middle">7.1 M</text>
            <text x="6" y="353" textAnchor="middle" transform="rotate(-90 6 353)">4.7 M</text>
          </g>

          <rect x="30" y="40" width="940" height="620" fill="none" stroke="rgba(232,232,234,0.44)" strokeWidth="1.5" />
          <rect x="19" y="29" width="962" height="642" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />

          <g fill="none" stroke="rgba(255,255,255,0.18)">
            <path d="M168 40v6M352 40v6M30 96h6M30 598h6M970 96h-6M970 598h-6" />
            <path d="M142 36h226M230 40v10" strokeDasharray="2 5" opacity="0.5" />
          </g>
          <text x="255" y="32" textAnchor="middle" fill="#5C5C63" fontFamily="'Geist Mono', monospace" fontSize="6" letterSpacing="0.9">WINDOW</text>

          <g>
            <path d="M420 660v-104" stroke="rgba(232,232,234,0.3)" strokeWidth="1" />
            <path d="M420 556a104 104 0 0 1 104 104" stroke="rgba(232,232,234,0.16)" strokeWidth="0.8" strokeDasharray="2 4" fill="none" />
            <path d="M420 660h104" stroke="#0B0B0D" strokeWidth="4" />
            <text x="475" y="684" textAnchor="middle" fill="#5C5C63" fontFamily="'Geist Mono', monospace" fontSize="6.5" letterSpacing="1">ENTRY</text>
          </g>

          <g>
            <rect x={bed.x} y={bed.y} width={bed.w} height={bed.h} fill="rgba(255,255,255,0.018)" stroke="rgba(232,232,234,0.26)" />
            <rect x={bed.x} y={bed.y} width={bed.w} height="12" fill="rgba(255,255,255,0.06)" stroke="rgba(232,232,234,0.12)" />
            <rect x={bed.x + 16} y={bed.y + 28} width={bed.w * 0.38} height="42" rx="2" fill="none" stroke="rgba(255,255,255,0.12)" />
            <rect x={bed.x + 16 + bed.w * 0.42} y={bed.y + 28} width={bed.w * 0.38} height="42" rx="2" fill="none" stroke="rgba(255,255,255,0.12)" />
            <path d={`M${bed.x + 16} ${bed.y + 88}h${bed.w - 32}M${bed.x + 16} ${bed.y + 196}h${bed.w - 32}`} stroke="rgba(255,255,255,0.08)" />
            <text x={bed.x + bed.w / 2} y={bed.y + bed.h - 16} textAnchor="middle" fill="#5C5C63" fontFamily="'Geist Mono', monospace" fontSize="6.5" letterSpacing="1.1">BED / QUEEN</text>
          </g>

          <g>
            <rect x={nightstand.x} y={nightstand.y} width={nightstand.w} height={nightstand.h} fill="rgba(255,255,255,0.018)" stroke="rgba(232,232,234,0.22)" />
            <circle cx={nightstand.x + nightstand.w / 2} cy={nightstand.y + 28} r="8" fill="none" stroke="rgba(255,255,255,0.14)" />
            <text x={nightstand.x + nightstand.w / 2} y={nightstand.y + nightstand.h - 10} textAnchor="middle" fill="#5C5C63" fontFamily="'Geist Mono', monospace" fontSize="5.5" letterSpacing="0.7">NIGHTSTAND</text>
          </g>

          <g>
            <rect x={desk.x} y={desk.y} width={desk.w} height={desk.h} fill="rgba(255,255,255,0.016)" stroke="rgba(232,232,234,0.22)" />
            <path d={`M${desk.x + 20} ${desk.y + 18}h80M${desk.x + 20} ${desk.y + 26}h54`} stroke="rgba(255,255,255,0.08)" />
            <rect x={chair.x} y={chair.y} width={chair.w} height={chair.h} rx="6" fill="none" stroke="rgba(255,255,255,0.16)" />
            <path d={`M${chair.x + 12} ${chair.y + chair.h}v12M${chair.x + chair.w - 12} ${chair.y + chair.h}v12`} stroke="rgba(255,255,255,0.1)" />
            <text x={desk.x + 48} y={desk.y + desk.h - 13} fill="#5C5C63" fontFamily="'Geist Mono', monospace" fontSize="6.5" letterSpacing="1">DESK</text>
            <g>
              <circle cx={clock.x} cy={clock.y} r="12" fill="#0B0B0D" stroke="rgba(232,232,234,0.4)" />
              <path d={`M${clock.x} ${clock.y - 6}v6l4 3`} stroke="rgba(232,232,234,0.5)" strokeWidth="0.9" fill="none" />
              <text x={clock.x} y={clock.y + 23} textAnchor="middle" fill="#5C5C63" fontFamily="'Geist Mono', monospace" fontSize="5.5" letterSpacing="0.8">CLOCK</text>
            </g>
          </g>

          <g>
            <rect x={wardrobe.x} y={wardrobe.y} width={wardrobe.w} height={wardrobe.h} fill="rgba(255,255,255,0.018)" stroke="rgba(232,232,234,0.26)" />
            <path d={`M${wardrobe.x + wardrobe.w / 2} ${wardrobe.y + 8}v${wardrobe.h - 16}`} stroke="rgba(255,255,255,0.12)" />
            <path d={`M${wardrobe.x + 18} ${wardrobe.y + 8}v${wardrobe.h - 16}M${wardrobe.x + wardrobe.w - 18} ${wardrobe.y + 8}v${wardrobe.h - 16}`} stroke="rgba(255,255,255,0.07)" />
            <path d={`M${wardrobe.x + 8} ${wardrobe.y + 146}h${wardrobe.w - 16}`} stroke="rgba(255,255,255,0.1)" strokeDasharray="2 3" />
            <circle cx={wardrobe.x + 36} cy={wardrobe.y + 126} r="2" fill="none" stroke="rgba(255,255,255,0.3)" />
            <circle cx={wardrobe.x + 56} cy={wardrobe.y + 126} r="2" fill="none" stroke="rgba(255,255,255,0.2)" />
            <text x={wardrobe.x + wardrobe.w / 2} y={wardrobe.y + wardrobe.h - 12} textAnchor="middle" fill="#5C5C63" fontFamily="'Geist Mono', monospace" fontSize="5.8" letterSpacing="0.8">WARDROBE</text>
          </g>

          <g>
            <rect x={tvUnit.x} y={tvUnit.y} width={tvUnit.w} height={tvUnit.h} fill="rgba(255,255,255,0.02)" stroke="rgba(232,232,234,0.22)" />
            <rect x={tvUnit.x + 28} y="70" width={tvUnit.w - 56} height="11" fill="rgba(255,255,255,0.035)" stroke="rgba(232,232,234,0.22)" />
            <path d={`M${tvUnit.x + 24} ${tvUnit.y + 18}h80`} stroke="rgba(255,255,255,0.09)" />
            <text x={tvUnit.x + tvUnit.w - 18} y={tvUnit.y + tvUnit.h - 11} textAnchor="end" fill="#5C5C63" fontFamily="'Geist Mono', monospace" fontSize="6.2" letterSpacing="0.9">TV / CONSOLE</text>
          </g>

          <MapObject label="SMOKE DETECTOR" x={smoke.x} y={smoke.y + 30}>
            <circle cx={smoke.x} cy={smoke.y} r="12" fill="#0B0B0D" stroke="rgba(232,232,234,0.32)" />
            <circle cx={smoke.x} cy={smoke.y} r="7" fill="none" stroke="rgba(255,255,255,0.15)" strokeDasharray="1 2" />
            <circle cx={smoke.x} cy={smoke.y} r="1.4" fill="rgba(232,232,234,0.6)" />
          </MapObject>

          <MapObject label="SOCKET" x={socket.x + 36} y={socket.y + 4}>
            <rect x={socket.x - 11} y={socket.y - 15} width="22" height="30" rx="1" fill="#0B0B0D" stroke="rgba(232,232,234,0.28)" />
            <circle cx={socket.x} cy={socket.y - 5} r="1.7" fill="none" stroke="rgba(255,255,255,0.3)" />
            <circle cx={socket.x} cy={socket.y + 5} r="1.7" fill="none" stroke="rgba(255,255,255,0.3)" />
          </MapObject>

          {camera && coneLeft && coneRight && (
            <g clipPath="url(#floor-clip)" opacity={complete ? 1 : 0}>
              <path
                d={`M${camera.position.x} ${camera.position.y} L${coneLeft.x} ${coneLeft.y} A330 330 0 0 1 ${coneRight.x} ${coneRight.y} Z`}
                fill="rgba(232,232,234,0.016)"
                stroke="rgba(232,232,234,0.15)"
                strokeWidth="0.8"
                strokeDasharray="3 5"
              />
            </g>
          )}

          {result && (
            <g>
              <line
                x1={result.cameraSpot.position.x}
                y1={result.cameraSpot.position.y}
                x2={device.x}
                y2={device.y}
                stroke="rgba(232,232,234,0.3)"
                strokeWidth="0.8"
                strokeDasharray="3 5"
              />
              <circle cx={result.cameraSpot.position.x} cy={result.cameraSpot.position.y} r="17" fill="#0B0B0D" stroke="rgba(232,232,234,0.5)" />
              <circle cx={result.cameraSpot.position.x} cy={result.cameraSpot.position.y} r="8" fill="none" stroke="rgba(232,232,234,0.4)" />
              <circle cx={result.cameraSpot.position.x} cy={result.cameraSpot.position.y} r="2.6" fill="#E8E8EA" />
              <path
                d={`M${result.cameraSpot.position.x - 23} ${result.cameraSpot.position.y}h8M${result.cameraSpot.position.x + 15} ${result.cameraSpot.position.y}h8M${result.cameraSpot.position.x} ${result.cameraSpot.position.y - 23}v8M${result.cameraSpot.position.x} ${result.cameraSpot.position.y + 15}v8`}
                stroke="rgba(232,232,234,0.55)"
                strokeWidth="0.8"
              />
              <text
                x={cameraLabelX}
                y={result.cameraSpot.position.y - 22}
                textAnchor={cameraAnchor}
                fill="#E8E8EA"
                fontFamily="'Geist Mono', monospace"
                fontSize="7.5"
                letterSpacing="1"
              >
                CAMERA / {result.cameraSpot.label.toUpperCase()}
              </text>
              <text
                x={(result.cameraSpot.position.x + device.x) / 2}
                y={(result.cameraSpot.position.y + device.y) / 2 - 7}
                textAnchor="middle"
                fill="#9A9AA0"
                fontFamily="'Geist Mono', monospace"
                fontSize="6.5"
                letterSpacing="0.5"
              >
                {result.distanceErrorM.toFixed(1)} M
              </text>
            </g>
          )}

          <g transform={`translate(${device.x} ${device.y})`} className="device-marker">
            <circle r="40" fill="url(#device-glow-small)" />
            {!complete && (
              <>
                <circle r="18" className="map-radar" fill="none" stroke="rgba(232,232,234,0.35)" strokeWidth="1" />
                <circle r="18" className="map-radar secondary" fill="none" stroke="rgba(232,232,234,0.2)" strokeWidth="0.8" />
              </>
            )}
            <circle r="15" fill="#0B0B0D" stroke="#E8E8EA" strokeWidth="1.3" />
            <circle r="8" fill="none" stroke="rgba(232,232,234,0.38)" />
            <circle r="2.3" fill="#E8E8EA" />
            <path d="M-22 0h8M14 0h8M0-22v8M0 14v8" stroke="rgba(232,232,234,0.7)" strokeWidth="1" />
            <path d="M-19-19 25 25M19-19-25 25" stroke="rgba(232,232,234,0.1)" />
            <text x="0" y="-26" textAnchor="middle" fill="#E8E8EA" fontFamily="'Geist Mono', monospace" fontSize="6.5" letterSpacing="0.9">SX-01</text>
          </g>

          <g fontFamily="'Geist Mono', monospace" fontSize="6" fill="#3E3E45" letterSpacing="0.8">
            <text x="52" y="644">SCALE 1:100 / APPROX.</text>
            <text x="948" y="644" textAnchor="end">
              {complete ? 'TRUE POSITION REVEALED' : 'DRAG OR USE WASD'}
            </text>
          </g>
        </svg>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] px-4 py-3 sm:px-5">
        <div id="floorplan-instructions" className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <span className="micro-sm text-faint">DRAG DETECTOR</span>
          <span className="flex items-center gap-1">
            <span className="kbd">W</span>
            <span className="kbd">A</span>
            <span className="kbd">S</span>
            <span className="kbd">D</span>
          </span>
          <span className="micro-sm text-faint">/ ARROWS / TOUCH</span>
          <span className="micro-sm text-faint">SHIFT = COARSE</span>
        </div>
        <button type="button" className="btn btn-primary min-h-9 px-4" onClick={onMark} disabled={complete}>
          {complete ? 'Location marked' : 'Mark location'}
          <TargetGlyph size={13} />
        </button>
      </div>

      {result && (
        <motion.div
          role="status"
          aria-live="polite"
          initial={reduced ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="border-t border-white/[0.1] bg-white/[0.025] p-4 sm:p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-ink status-dot" />
              <span className="micro text-ink">SWEEP RESULT / MARKED</span>
            </div>
            <span className="micro-sm text-faint">SEED {String(result.seed).padStart(4, '0')}</span>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-px bg-white/[0.08] sm:grid-cols-4">
            <div className="bg-[#111113] px-3 py-3">
              <span className="micro-sm text-faint">TRUE LOCATION</span>
              <p className="mt-1.5 text-[11px] text-ink">{result.cameraSpot.label}</p>
            </div>
            <div className="bg-[#111113] px-3 py-3">
              <span className="micro-sm text-faint">POSITION ERROR</span>
              <p className="mono mt-1.5 text-[13px] text-ink">{result.distanceErrorM.toFixed(1)} M</p>
            </div>
            <div className="bg-[#111113] px-3 py-3">
              <span className="micro-sm text-faint">TIME TAKEN</span>
              <p className="mono mt-1.5 text-[13px] text-ink">{formatTime(result.elapsedSeconds)}</p>
            </div>
            <div className="bg-[#111113] px-3 py-3">
              <span className="micro-sm text-faint">FUSED AT MARK</span>
              <p className="mono mt-1.5 text-[13px] text-ink">
                {result.score} <span className="text-[9px] text-faint">/ {result.state}</span>
              </p>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <p className="max-w-[48ch] text-[10px] leading-relaxed text-faint">
              {result.cameraSpot.detail}. Profile: {CAMERA_PROFILES[result.cameraType].label}. Error is the
              detector-to-camera distance at the moment you marked.
            </p>
            <button type="button" className="link-arrow" onClick={onNewSweep}>
              Re-hide camera
              <svg width="12" height="12" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                <path d="M2.5 7a4.5 4.5 0 1 0 1.2-3.1M2.5 2.5v3h3" stroke="currentColor" strokeWidth="1.1" />
              </svg>
            </button>
          </div>
          {elapsed > 0 && <span className="sr-only">Elapsed time {formatTime(elapsed)}</span>}
        </motion.div>
      )}
    </TechCard>
  )
}

import { useEffect, useRef } from 'react'
import { TechCard } from '../../components/Primitives'
import { useRafLoop } from '../../lib/useRafLoop'
import { useVisibility } from '../../lib/useVisibility'
import type { LensChannel, LightingMode } from '../types'

type Dims = { width: number; height: number }

function drawNoisePattern(context: CanvasRenderingContext2D, size = 140) {
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (!ctx) return null
  const image = ctx.createImageData(size, size)
  for (let index = 0; index < image.data.length; index += 4) {
    const value = Math.random() * 255
    image.data[index] = value
    image.data[index + 1] = value
    image.data[index + 2] = value
    image.data[index + 3] = Math.random() * 30
  }
  ctx.putImageData(image, 0, 0)
  return context.createPattern(canvas, 'repeat')
}

function drawLensCanvas(
  canvas: HTMLCanvasElement,
  dims: Dims,
  lens: LensChannel,
  elapsed: number,
  patternRef: { current: CanvasPattern | null },
  trackedRef: { current: boolean },
) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  const width = dims.width
  const height = dims.height
  if (width < 2 || height < 2) return

  const wantedWidth = Math.round(width * dpr)
  const wantedHeight = Math.round(height * dpr)
  if (canvas.width !== wantedWidth || canvas.height !== wantedHeight) {
    canvas.width = wantedWidth
    canvas.height = wantedHeight
  }
  const context = canvas.getContext('2d')
  if (!context) return
  context.setTransform(dpr, 0, 0, dpr, 0, 0)
  context.clearRect(0, 0, width, height)

  const pad = 5
  const gap = 5
  const frameWidth = (width - pad * 2 - gap * 2) / 3
  const frameHeight = height - pad * 2

  if (!patternRef.current) {
    patternRef.current = drawNoisePattern(context)
  }

  const frames = [
    { x: pad, label: 0 },
    { x: pad + frameWidth + gap, label: 1 },
    { x: pad + (frameWidth + gap) * 2, label: 2 },
  ]

  const glintX = frameWidth / 2 + lens.bearing * frameWidth * 0.27
  const glintY = frameHeight * 0.46
  const visibleGlint = lens.detected

  for (const frame of frames) {
    context.save()
    context.beginPath()
    context.rect(frame.x, pad, frameWidth, frameHeight)
    context.clip()

    context.fillStyle = frame.label === 2 ? '#070708' : '#090A0B'
    context.fillRect(frame.x, pad, frameWidth, frameHeight)

    if (frame.label === 1) {
      const glow = context.createRadialGradient(
        frame.x + glintX,
        pad + glintY,
        0,
        frame.x + glintX,
        pad + glintY,
        frameWidth * 0.75,
      )
      glow.addColorStop(0, 'rgba(255,255,255,0.065)')
      glow.addColorStop(1, 'rgba(255,255,255,0)')
      context.fillStyle = glow
      context.fillRect(frame.x, pad, frameWidth, frameHeight)
    }

    if (frame.label !== 2) {
      context.strokeStyle = 'rgba(255,255,255,0.055)'
      context.lineWidth = 1
      context.beginPath()
      context.moveTo(frame.x, pad + frameHeight * 0.67)
      context.lineTo(frame.x + frameWidth, pad + frameHeight * 0.67)
      context.stroke()
      context.strokeStyle = 'rgba(255,255,255,0.04)'
      context.beginPath()
      context.moveTo(frame.x + frameWidth * 0.18, pad + frameHeight * 0.38)
      context.lineTo(frame.x + frameWidth * 0.4, pad + frameHeight * 0.38)
      context.lineTo(frame.x + frameWidth * 0.44, pad + frameHeight * 0.67)
      context.stroke()
      context.fillStyle = 'rgba(255,255,255,0.025)'
      context.fillRect(frame.x + frameWidth * 0.56, pad + frameHeight * 0.52, frameWidth * 0.22, frameHeight * 0.15)
    }

    if (patternRef.current) {
      context.globalAlpha = frame.label === 2 ? 0.23 : 0.16
      context.fillStyle = patternRef.current
      context.fillRect(frame.x, pad, frameWidth, frameHeight)
      context.globalAlpha = 1
    }

    context.fillStyle = 'rgba(255,255,255,0.025)'
    const scanY = (elapsed * 28 + frame.label * 19) % frameHeight
    context.fillRect(frame.x, pad + scanY, frameWidth, 1)

    if (frame.label === 1 && visibleGlint) {
      const radius = 2.4 + (lens.peak / 100) * 1.8
      context.fillStyle = 'rgba(255,255,255,0.25)'
      context.beginPath()
      context.arc(frame.x + glintX, pad + glintY, radius * 3.4, 0, Math.PI * 2)
      context.fill()
      context.fillStyle = '#FFFFFF'
      context.beginPath()
      context.arc(frame.x + glintX, pad + glintY, radius, 0, Math.PI * 2)
      context.fill()
    }

    if (frame.label === 2 && visibleGlint) {
      const radius = 2.1 + (lens.peak / 100) * 1.5
      const halo = context.createRadialGradient(
        frame.x + glintX,
        pad + glintY,
        0,
        frame.x + glintX,
        pad + glintY,
        frameWidth * 0.34,
      )
      halo.addColorStop(0, 'rgba(255,255,255,0.45)')
      halo.addColorStop(0.12, 'rgba(255,255,255,0.15)')
      halo.addColorStop(1, 'rgba(255,255,255,0)')
      context.fillStyle = halo
      context.fillRect(frame.x, pad, frameWidth, frameHeight)
      context.fillStyle = '#FFFFFF'
      context.beginPath()
      context.arc(frame.x + glintX, pad + glintY, radius, 0, Math.PI * 2)
      context.fill()
      context.strokeStyle = 'rgba(255,255,255,0.55)'
      context.lineWidth = 0.8
      context.strokeRect(frame.x + glintX - 9, pad + glintY - 9, 18, 18)
      context.strokeStyle = 'rgba(255,255,255,0.2)'
      context.strokeRect(frame.x + glintX - 14, pad + glintY - 14, 28, 28)
      trackedRef.current = true
    }

    context.strokeStyle = 'rgba(255,255,255,0.11)'
    context.strokeRect(frame.x + 0.5, pad + 0.5, frameWidth - 1, frameHeight - 1)
    context.restore()
  }
}

export function LensPanel({ lens, lighting }: { lens: LensChannel; lighting: LightingMode }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const dimsRef = useRef<Dims>({ width: 0, height: 0 })
  const patternRef = useRef<CanvasPattern | null>(null)
  const trackedRef = useRef(false)
  const { ref, active } = useVisibility<HTMLDivElement>('80px')
  const lensRef = useRef(lens)
  lensRef.current = lens

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0]
      if (!entry) return
      const { width, height } = entry.contentRect
      dimsRef.current = { width, height }
    })
    observer.observe(canvas)
    return () => observer.disconnect()
  }, [])

  useRafLoop((elapsed) => {
    if (!canvasRef.current) return
    drawLensCanvas(canvasRef.current, dimsRef.current, lensRef.current, elapsed, patternRef, trackedRef)
  }, active)

  const detectionLabel = lens.detected ? 'CANDIDATE' : 'NO LOCK'

  return (
    <TechCard className="overflow-hidden">
      <div className="flex items-start justify-between gap-3 border-b border-white/[0.08] px-4 py-3.5 sm:px-5">
        <div>
          <p className="micro text-faint">CH 01 / OPTICAL</p>
          <h3 className="sim-card-title mt-1.5">Lens glint</h3>
        </div>
        <span className="flex items-center gap-2 border border-white/[0.1] px-2 py-1.5">
          <span className={`h-1.5 w-1.5 rounded-full ${lens.detected ? 'bg-ink status-dot' : 'border border-white/25'}`} />
          <span className="micro-sm text-muted">{detectionLabel}</span>
        </span>
      </div>

      <div className="p-4 sm:p-5">
        <div className="mb-2 grid grid-cols-3 gap-1.5">
          {['LED OFF', 'LED ON', 'Δ DIFFERENCE'].map((label, index) => (
            <span key={label} className={`micro-sm ${index === 2 ? 'text-ink' : 'text-faint'}`}>
              {label}
            </span>
          ))}
        </div>
        <div ref={ref} className={`canvas-frame aspect-[2.65/1] w-full ${active ? '' : 'motion-paused'}`}>
          <canvas ref={canvasRef} className="h-full w-full" aria-hidden="true" />
        </div>

        <div className="mt-3 flex items-center justify-between gap-3">
          <span className="sim-card-hint">{lens.status}</span>
          <span className="mono text-[9px] text-faint">THRESHOLD {lens.threshold}</span>
        </div>

        <dl className="mt-4 grid grid-cols-4 gap-px border-y border-white/[0.08] bg-white/[0.08]">
          {[
            ['PEAK', String(Math.round(lens.peak)).padStart(2, '0')],
            ['SIGNAL', String(Math.round(lens.signal)).padStart(2, '0')],
            ['ANGLE', `${Math.round(lens.angleDeg)}°`],
            ['NOISE', lens.noise.toFixed(1)],
          ].map(([label, value]) => (
            <div key={label} className="bg-[#111113] px-2 py-2.5">
              <dt className="micro-sm text-faint">{label}</dt>
              <dd className="mono mt-1.5 text-[11px] text-ink">{value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-3 flex flex-wrap gap-2">
          <span className={`chip ${lens.inCone ? 'text-muted' : 'text-faint'}`}>
            <span className={`h-1 w-1 rounded-full ${lens.inCone ? 'bg-white/70' : 'bg-white/20'}`} />
            CONE {lens.inCone ? 'IN' : 'OUT'}
          </span>
          <span className={`chip ${lens.hasLineOfSight ? 'text-muted' : 'text-faint'}`}>
            <span className={`h-1 w-1 rounded-full ${lens.hasLineOfSight ? 'bg-white/70' : 'bg-white/20'}`} />
            LOS {lens.hasLineOfSight ? 'CLEAR' : 'BLOCKED'}
          </span>
          <span className="chip">
            <span className={`h-1 w-1 rounded-full ${lighting === 'dim' ? 'bg-white/70' : 'bg-white/20'}`} />
            {lighting.toUpperCase()}
          </span>
        </div>

        {lighting === 'bright' && (
          <p className="mt-3 border-l border-white/20 pl-3 text-[10px] leading-relaxed text-faint">
            Bright ambient light raises the effective threshold. Dim the room for the strongest optical
            response.
          </p>
        )}
      </div>
    </TechCard>
  )
}

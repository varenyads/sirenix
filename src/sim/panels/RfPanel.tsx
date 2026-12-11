import { useEffect, useRef } from 'react'
import { TechCard } from '../../components/Primitives'
import { useRafLoop } from '../../lib/useRafLoop'
import { useVisibility } from '../../lib/useVisibility'
import type { RfChannel } from '../types'

type Dims = { width: number; height: number }

function drawSpectrum(canvas: HTMLCanvasElement, dims: Dims, rf: RfChannel, elapsed: number) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  const { width, height } = dims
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

  const left = 36
  const right = 10
  const top = 17
  const bottom = 22
  const plotW = width - left - right
  const plotH = height - top - bottom
  const dbMin = -110
  const dbMax = -35
  const xFor = (freq: number) => left + ((freq - 2.3) / 0.2) * plotW
  const yFor = (db: number) => top + ((dbMax - Math.max(dbMin, Math.min(dbMax, db))) / (dbMax - dbMin)) * plotH

  context.clearRect(0, 0, width, height)
  context.fillStyle = '#08090A'
  context.fillRect(0, 0, width, height)

  context.font = "7px 'Geist Mono', monospace"
  context.fillStyle = 'rgba(92,92,99,0.9)'
  context.strokeStyle = 'rgba(255,255,255,0.055)'
  context.lineWidth = 0.7
  context.textAlign = 'right'

  for (let db = -110; db <= -40; db += 10) {
    const y = yFor(db)
    context.beginPath()
    context.moveTo(left, y)
    context.lineTo(width - right, y)
    context.stroke()
    if (db === -110 || db === -80 || db === -50) {
      context.fillText(String(db), left - 5, y + 2.4)
    }
  }
  context.textAlign = 'center'
  for (let freq = 2.3; freq <= 2.5001; freq += 0.05) {
    const x = xFor(freq)
    context.beginPath()
    context.moveTo(x, top)
    context.lineTo(x, top + plotH)
    context.stroke()
    if (Math.abs(freq - 2.3) < 0.001 || Math.abs(freq - 2.4) < 0.001 || Math.abs(freq - 2.5) < 0.001) {
      context.fillText(freq.toFixed(2), x, height - 7)
    }
  }

  context.save()
  context.beginPath()
  context.rect(left, top, plotW, plotH)
  context.clip()

  const sampleCount = Math.max(180, Math.floor(plotW))
  const values: { x: number; y: number; db: number }[] = []
  for (let index = 0; index <= sampleCount; index += 1) {
    const ratio = index / sampleCount
    const freq = 2.3 + ratio * 0.2
    const floor =
      rf.noiseFloorDbm +
      Math.sin(index * 0.71 + elapsed * 2.6) * 1.2 +
      Math.sin(index * 0.23 - elapsed * 1.2) * 0.6
    const wifiHump =
      -74 - Math.pow((freq - 2.442) / 0.044, 2) * 34 - Math.pow((freq - 2.412) / 0.026, 2) * 12
    let db = Math.max(floor, wifiHump)
    if (rf.hasCarrier) {
      const carrier = rf.peakDbm - Math.pow((freq - rf.carrierGhz) / 0.0068, 2) * 26
      db = Math.max(db, carrier)
    }
    values.push({ x: xFor(freq), y: yFor(db), db })
  }

  const baseline = yFor(dbMin)
  const fill = context.createLinearGradient(0, top, 0, top + plotH)
  fill.addColorStop(0, 'rgba(232,232,234,0.16)')
  fill.addColorStop(1, 'rgba(232,232,234,0.015)')
  context.beginPath()
  context.moveTo(values[0]?.x ?? left, baseline)
  for (const point of values) context.lineTo(point.x, point.y)
  context.lineTo(values.at(-1)?.x ?? width - right, baseline)
  context.closePath()
  context.fillStyle = fill
  context.fill()

  context.beginPath()
  values.forEach((point, index) => {
    if (index === 0) context.moveTo(point.x, point.y)
    else context.lineTo(point.x, point.y)
  })
  context.strokeStyle = 'rgba(232,232,234,0.8)'
  context.lineWidth = 1
  context.stroke()

  const thresholdY = yFor(-85)
  context.setLineDash([2, 4])
  context.strokeStyle = 'rgba(255,255,255,0.16)'
  context.beginPath()
  context.moveTo(left, thresholdY)
  context.lineTo(width - right, thresholdY)
  context.stroke()
  context.setLineDash([])

  if (rf.hasCarrier) {
    const carrierX = xFor(rf.carrierGhz)
    context.setLineDash([2, 3])
    context.strokeStyle = 'rgba(255,255,255,0.3)'
    context.beginPath()
    context.moveTo(carrierX, top)
    context.lineTo(carrierX, top + plotH)
    context.stroke()
    context.setLineDash([])
    context.fillStyle = 'rgba(232,232,234,0.72)'
    context.font = "6.5px 'Geist Mono', monospace"
    context.textAlign = 'center'
    context.fillText('SPUR', carrierX, top + 7)
  }

  const sweepX = left + ((elapsed * 0.035) % 0.93) * plotW
  const sweep = context.createLinearGradient(sweepX - 20, 0, sweepX, 0)
  sweep.addColorStop(0, 'rgba(255,255,255,0)')
  sweep.addColorStop(1, 'rgba(255,255,255,0.06)')
  context.fillStyle = sweep
  context.fillRect(sweepX - 20, top, 20, plotH)
  context.strokeStyle = 'rgba(255,255,255,0.24)'
  context.beginPath()
  context.moveTo(sweepX, top)
  context.lineTo(sweepX, top + plotH)
  context.stroke()

  context.restore()

  context.fillStyle = 'rgba(92,92,99,0.85)'
  context.font = "7px 'Geist Mono', monospace"
  context.textAlign = 'right'
  context.fillText('dBm', left - 5, top - 4)
  context.textAlign = 'left'
  context.fillText('2.30 — 2.50 GHZ', left, height - 7)
}

export function RfPanel({ rf, onToggleRf }: { rf: RfChannel; onToggleRf: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const dimsRef = useRef<Dims>({ width: 0, height: 0 })
  const rfRef = useRef(rf)
  rfRef.current = rf
  const { ref, active } = useVisibility<HTMLDivElement>('80px')

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !rf.installed) return
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0]
      if (!entry) return
      dimsRef.current = { width: entry.contentRect.width, height: entry.contentRect.height }
    })
    observer.observe(canvas)
    return () => observer.disconnect()
  }, [rf.installed])

  useRafLoop((elapsed) => {
    if (!canvasRef.current || !rfRef.current.installed) return
    drawSpectrum(canvasRef.current, dimsRef.current, rfRef.current, elapsed)
  }, active && rf.installed)

  return (
    <TechCard className="overflow-hidden">
      <div className="flex items-start justify-between gap-3 border-b border-white/[0.08] px-4 py-3.5 sm:px-5">
        <div>
          <p className="micro text-faint">CH 03 / BROADBAND RF</p>
          <h3 className="sim-card-title mt-1.5">RF power</h3>
        </div>
        <span className="flex items-center gap-2 border border-white/[0.1] px-2 py-1.5">
          <span className={`h-1.5 w-1.5 rounded-full ${rf.installed && rf.hasCarrier ? 'bg-ink status-dot' : 'border border-white/25'}`} />
          <span className="micro-sm text-muted">{rf.installed ? (rf.hasCarrier ? 'CARRIER' : 'CLEAR') : 'OFFLINE'}</span>
        </span>
      </div>

      {rf.installed ? (
        <div className="p-4 sm:p-5">
          <div ref={ref} className={`canvas-frame aspect-[2.35/1] w-full ${active ? '' : 'motion-paused'}`}>
            <canvas ref={canvasRef} className="h-full w-full" aria-hidden="true" />
          </div>
          <div className="mt-3 grid grid-cols-3 gap-px border-y border-white/[0.08] bg-white/[0.08]">
            <div className="bg-[#111113] px-2 py-2.5">
              <span className="micro-sm text-faint">PEAK</span>
              <p className="mono mt-1.5 text-[10px] text-ink">{rf.peakDbm.toFixed(1)} dBm</p>
            </div>
            <div className="bg-[#111113] px-2 py-2.5">
              <span className="micro-sm text-faint">CARRIER</span>
              <p className="mono mt-1.5 text-[10px] text-ink">{rf.hasCarrier ? rf.carrierGhz.toFixed(3) : '—'} GHz</p>
            </div>
            <div className="bg-[#111113] px-2 py-2.5">
              <span className="micro-sm text-faint">FLOOR</span>
              <p className="mono mt-1.5 text-[10px] text-ink">{rf.noiseFloorDbm.toFixed(1)} dBm</p>
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between gap-3">
            <span className="sim-card-hint">{rf.status}</span>
            <div className="flex items-center gap-2">
              <div className="h-[2px] w-16 bg-white/[0.07]">
                <div className="h-full bg-[#AEADB1] transition-all duration-300" style={{ width: `${rf.risk}%` }} />
              </div>
              <span className="mono text-[9px] text-ink">{Math.round(rf.risk)}</span>
            </div>
          </div>
          <p className="mt-3 border-t border-white/[0.08] pt-3 text-[10px] leading-relaxed text-faint">
            RF power confirms a transmitter is nearby; it cannot identify the device. Weak or intermittent
            sources may sit below the floor.
          </p>
        </div>
      ) : (
        <div className="p-4 sm:p-5">
          <div className="relative flex min-h-[180px] flex-col justify-between overflow-hidden border border-dashed border-white/[0.12] p-4">
            <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:24px_24px] opacity-50" />
            <div className="relative">
              <span className="micro-sm text-faint">OPTIONAL UPGRADE</span>
              <p className="mt-3 text-sm text-ink">RF module not installed</p>
              <p className="mt-2 max-w-[38ch] text-xs leading-relaxed text-faint">
                The AD8317 path adds broadband power sensing. Without it, fusion uses optical and network
                evidence and re-normalises the remaining weights.
              </p>
            </div>
            <button type="button" className="btn btn-ghost relative z-10 mt-5 w-fit" onClick={onToggleRf}>
              Install RF module
              <span className="text-faint">↗</span>
            </button>
          </div>
          <p className="mt-3 text-[10px] leading-relaxed text-faint">
            Lower sensitivity to weak signals. Cannot identify the source. Approx. ₹1,500–2,500.
          </p>
        </div>
      )}
    </TechCard>
  )
}

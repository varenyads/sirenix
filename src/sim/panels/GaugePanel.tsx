import type { SimulationSnapshot } from '../types'
import { RISK_HIGH, RISK_SUSPICIOUS } from '../engine'
import { TechCard } from '../../components/Primitives'

const CX = 140
const CY = 138
const RADIUS = 100
const START_ANGLE = 150
const SWEEP = 240

function polar(angleDeg: number, radius: number) {
  const angle = (angleDeg * Math.PI) / 180
  return {
    x: CX + Math.cos(angle) * radius,
    y: CY + Math.sin(angle) * radius,
  }
}

const start = polar(START_ANGLE, RADIUS)
const end = polar(START_ANGLE + SWEEP, RADIUS)
const arcPath = `M ${start.x} ${start.y} A ${RADIUS} ${RADIUS} 0 1 1 ${end.x} ${end.y}`

const ticks = Array.from({ length: 49 }, (_, index) => {
  const angle = START_ANGLE + (index / 48) * SWEEP
  const major = index % 12 === 0
  const medium = index % 4 === 0
  const inner = polar(angle, RADIUS - (major ? 13 : medium ? 9 : 6))
  const outer = polar(angle, RADIUS + 3)
  return { inner, outer, major, key: index }
})

export function GaugePanel({
  snapshot,
  audioEnabled,
  active,
  onToggleAudio,
}: {
  snapshot: SimulationSnapshot
  audioEnabled: boolean
  active: boolean
  onToggleAudio: () => void
}) {
  const { fused } = snapshot
  const high = fused.state === 'HIGH RISK'
  const accent = high ? '#B4554F' : '#E8E8EA'
  const evidenceLabel =
    fused.evidenceChannels === 0
      ? 'NO EVIDENCE'
      : fused.evidenceChannels === 1
        ? '1 CHANNEL'
        : `${fused.evidenceChannels} CHANNELS`

  return (
    <TechCard className="overflow-hidden">
      <div className="flex items-start justify-between gap-3 border-b border-white/[0.08] px-4 py-3.5 sm:px-5">
        <div>
          <p className="micro text-faint">CH 04 / FUSED RISK</p>
          <h3 className="sim-card-title mt-1.5">Risk gauge</h3>
        </div>
        <button
          type="button"
          onClick={onToggleAudio}
          aria-pressed={audioEnabled}
          aria-label={audioEnabled ? 'Mute proximity beeper' : 'Unmute proximity beeper'}
          className={`flex h-8 items-center gap-2 border px-2.5 transition-colors ${
            audioEnabled
              ? 'border-white/30 bg-white/[0.06] text-ink'
              : 'border-white/[0.1] text-faint hover:text-ink'
          }`}
        >
          <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M2.5 6v4h2.7l3.3 2.5V3.5L5.2 6H2.5Z" stroke="currentColor" strokeWidth="1" />
            {audioEnabled ? (
              <path d="M11 5.2a4 4 0 0 1 0 5.6M12.8 3.5a6.5 6.5 0 0 1 0 9" stroke="currentColor" strokeWidth="0.9" />
            ) : (
              <path d="m11 6 3 4M14 6l-3 4" stroke="currentColor" strokeWidth="0.9" />
            )}
          </svg>
          <span className="micro-sm">{audioEnabled ? 'AUDIO ON' : 'AUDIO OFF'}</span>
        </button>
      </div>

      <div className="relative px-4 pb-2 pt-1 sm:px-5">
        <div
          className="pointer-events-none absolute inset-x-12 top-9 h-32 rounded-full blur-3xl transition-opacity duration-500"
          style={{
            background: high ? 'rgba(180,85,79,0.24)' : 'rgba(255,255,255,0.15)',
            opacity: 0.15 + (fused.score / 100) * 0.7,
          }}
          aria-hidden="true"
        />
        <svg viewBox="0 0 280 210" className="relative mx-auto w-full max-w-[330px]" role="img" aria-label={`Fused risk score ${fused.score} out of 100. ${fused.state}. ${evidenceLabel}.`}>
          <defs>
            <linearGradient id="gauge-risk-fill" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor={accent} stopOpacity="0.55" />
              <stop offset="1" stopColor={accent} stopOpacity="1" />
            </linearGradient>
          </defs>

          <path d={arcPath} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="13" strokeLinecap="round" />
          <path
            d={arcPath}
            fill="none"
            stroke="url(#gauge-risk-fill)"
            strokeWidth="13"
            strokeLinecap="round"
            pathLength="100"
            strokeDasharray="100"
            strokeDashoffset={100 - fused.score}
            style={{ transition: 'stroke-dashoffset 420ms cubic-bezier(0.22,1,0.36,1), stroke 300ms ease' }}
          />

          {ticks.map((tick) => (
            <line
              key={tick.key}
              x1={tick.inner.x}
              y1={tick.inner.y}
              x2={tick.outer.x}
              y2={tick.outer.y}
              stroke={tick.major ? 'rgba(232,232,234,0.45)' : 'rgba(232,232,234,0.14)'}
              strokeWidth={tick.major ? 1 : 0.7}
            />
          ))}

          <text x="47" y="207" textAnchor="middle" fill="#5C5C63" fontFamily="'Geist Mono', monospace" fontSize="7" letterSpacing="0.8">0</text>
          <text x="233" y="207" textAnchor="middle" fill="#5C5C63" fontFamily="'Geist Mono', monospace" fontSize="7" letterSpacing="0.8">100</text>

          <text
            x={CX}
            y={CY - 8}
            textAnchor="middle"
            fill={accent}
            fontFamily="'Geist Mono', monospace"
            fontSize="57"
            letterSpacing="-4"
            style={{ fontVariantNumeric: 'tabular-nums' }}
          >
            {String(fused.score).padStart(2, '0')}
          </text>
          <text x={CX + 42} y={CY - 17} fill="#5C5C63" fontFamily="'Geist Mono', monospace" fontSize="7" letterSpacing="0.6">/100</text>
          <text
            x={CX}
            y={CY + 18}
            textAnchor="middle"
            fill={high ? '#C66D66' : '#9A9AA0'}
            fontFamily="'Geist Mono', monospace"
            fontSize="8"
            letterSpacing="1.8"
          >
            {fused.state}
          </text>
          <text x={CX} y={CY + 36} textAnchor="middle" fill="#5C5C63" fontFamily="'Geist Mono', monospace" fontSize="6.5" letterSpacing="1">
            {evidenceLabel} / WEIGHTED
          </text>
          <path d="M102 166h76" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
        </svg>

        <div className="grid grid-cols-3 border-y border-white/[0.08] py-2.5">
          {[
            ['SAFE', '< 35'],
            ['SUSPICIOUS', '35—67'],
            ['HIGH RISK', '≥ 68'],
          ].map(([label, range], index) => {
            const threshold = index === 0 ? RISK_SUSPICIOUS : index === 1 ? RISK_HIGH : null
            void threshold
            const isCurrent =
              (index === 0 && fused.score < RISK_SUSPICIOUS) ||
              (index === 1 && fused.score >= RISK_SUSPICIOUS && fused.score < RISK_HIGH) ||
              (index === 2 && fused.score >= RISK_HIGH)
            return (
              <div key={label} className={`px-2 text-center ${index > 0 ? 'border-l border-white/[0.08]' : ''}`}>
                <p className={`micro-sm ${isCurrent ? (index === 2 ? 'text-[#C66D66]' : 'text-ink') : 'text-faint'}`}>{label}</p>
                <p className="mono mt-1 text-[8px] text-faint">{range}</p>
              </div>
            )
          })}
        </div>
      </div>

      <div className="px-4 pb-4 sm:px-5">
        <div className="mt-1 flex items-center justify-between">
          <span className="micro-sm text-faint">GETTING WARMER</span>
          <span className="mono text-[10px] text-ink">{String(Math.round(fused.warm)).padStart(2, '0')}%</span>
        </div>
        <div
          className="mt-2 flex h-[16px] gap-[2px]"
          role="meter"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(fused.warm)}
          aria-label="Proximity / getting warmer"
        >
          {Array.from({ length: 28 }, (_, index) => {
            const lit = (index / 27) * 100 <= fused.warm
            return (
              <span
                key={index}
                className={`flex-1 transition-colors duration-300 ${
                  lit ? (index > 23 ? 'bg-ink' : 'bg-[#8b8b90]') : 'bg-white/[0.07]'
                }`}
              />
            )
          })}
        </div>
        <div className="mt-1.5 flex justify-between">
          <span className="micro-sm text-faint">FAR</span>
          <span className="micro-sm text-faint">NEAR</span>
        </div>

        <div className="mt-5 border-t border-white/[0.08] pt-4">
          <div className="flex items-center justify-between">
            <span className="micro-sm text-faint">CHANNEL CONTRIBUTION</span>
            <span className="micro-sm text-faint">WEIGHT / RISK</span>
          </div>
          <div className="mt-3 space-y-3">
            {fused.channels.map((channel) => (
              <div key={channel.id}>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className={`micro-sm ${channel.available ? 'text-muted' : 'text-[#3E3E45]'}`}>{channel.label}</span>
                    {!channel.available && <span className="micro-sm text-[#3E3E45]">INACTIVE</span>}
                  </div>
                  <span className="mono text-[9px] text-faint">
                    {channel.available ? `${channel.normalizedWeight.toFixed(0)}%` : '—'} /{' '}
                    <span className="text-muted">{channel.available ? Math.round(channel.risk) : '—'}</span>
                  </span>
                </div>
                <div className="mt-1.5 h-[2px] w-full bg-white/[0.06]">
                  <div
                    className={`h-full transition-all duration-300 ${channel.available ? 'bg-[#AEADB1]' : 'bg-transparent'}`}
                    style={{ width: `${channel.available ? channel.risk : 0}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-white/[0.08] pt-3">
          <span className="micro-sm text-faint">AUDIO {audioEnabled ? 'ARMED' : 'MUTED BY DEFAULT'}</span>
          <span className={`micro-sm ${active ? 'text-muted' : 'text-faint'}`}>
            {active ? 'BEEP RATE → RISK' : 'PAUSED OFF-SCREEN'}
          </span>
        </div>
      </div>
    </TechCard>
  )
}

import type { ReactNode } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { Reveal, SectionHeading, TechCard } from '../components/Primitives'
import { useVisibility } from '../lib/useVisibility'

function MiniStage({ children }: { children: ReactNode }) {
  const { ref, active } = useVisibility<HTMLDivElement>('80px')
  return (
    <div ref={ref} className={`relative h-[196px] overflow-hidden border-b border-white/[0.08] ${active ? '' : 'motion-paused'}`}>
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.022)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.022)_1px,transparent_1px)] bg-[size:20px_20px]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(255,255,255,0.035),transparent_70%)]" />
      {children}
    </div>
  )
}

function OpticalMini() {
  const frames = [
    { x: 10, label: 'LED OFF', on: false, diff: false },
    { x: 122, label: 'LED ON', on: true, diff: false },
    { x: 234, label: 'DIFFERENCE', on: false, diff: true },
  ]

  return (
    <MiniStage>
      <svg viewBox="0 0 346 196" className="relative h-full w-full" aria-hidden="true">
        <g fontFamily="'Geist Mono', monospace" fontSize="7" letterSpacing="1.2" fill="#5C5C63">
          <text x="14" y="20">FRAME STACK / 8 BIT</text>
          <text x="332" y="20" textAnchor="end">850 NM</text>
        </g>
        <g transform="translate(16 35)">
          {frames.map((frame, index) => (
            <g key={frame.label}>
              <text x={frame.x + 48} y="9" textAnchor="middle" fontFamily="'Geist Mono', monospace" fontSize="6.5" letterSpacing="0.8" fill={frame.diff ? '#E8E8EA' : '#5C5C63'}>
                {frame.label}
              </text>
              <rect x={frame.x} y="18" width="96" height="79" rx="1" fill="#080809" stroke={frame.diff ? 'rgba(255,255,255,0.3)' : 'rgba(255,255,255,0.1)'} />
              {frame.diff ? (
                <>
                  <path d={`M${frame.x + 2} 90 H${frame.x + 94}`} stroke="rgba(255,255,255,0.06)" />
                  <circle cx={frame.x + 51} cy="58" r="18" fill="rgba(255,255,255,0.02)" />
                  <circle cx={frame.x + 51} cy="58" r="9" fill="rgba(255,255,255,0.06)" />
                  <circle cx={frame.x + 51} cy="58" r="4" fill="#F5F5F5" className="mini-blink" />
                  <circle cx={frame.x + 51} cy="58" r="11" fill="none" stroke="rgba(255,255,255,0.26)" className="mini-blink" />
                  <circle cx={frame.x + 51} cy="58" r="23" fill="none" stroke="rgba(255,255,255,0.08)" strokeDasharray="2 4" />
                </>
              ) : (
                <>
                  <path d={`M${frame.x + 2} 88 H${frame.x + 94}`} stroke="rgba(255,255,255,0.08)" />
                  <path d={`M${frame.x + 10} 78 l9 -5 6 3 12 -7 10 5 12 -3 9 6 10 -4 9 3`} stroke="rgba(255,255,255,0.1)" fill="none" />
                  <circle cx={frame.x + 51} cy="58" r="13" fill={frame.on ? '#1A1D1F' : '#0C0D0E'} stroke="rgba(255,255,255,0.24)" />
                  <circle cx={frame.x + 51} cy="58" r="6" fill={frame.on ? '#252A2D' : '#090A0B'} stroke="rgba(255,255,255,0.16)" />
                  {frame.on && (
                    <>
                      <circle cx={frame.x + 54} cy="55" r="2.2" fill="#fff" className="mini-blink" />
                      <circle cx={frame.x + 54} cy="55" r="8" fill="none" stroke="rgba(255,255,255,0.18)" className="mini-blink" />
                      <rect x={frame.x + 2} y="20" width="92" height="75" fill="rgba(255,255,255,0.025)" />
                    </>
                  )}
                  <text x={frame.x + 84} y="87" textAnchor="end" fontFamily="'Geist Mono', monospace" fontSize="5.5" fill="#3A3A40">
                    {frame.on ? 'NOISE 0.04' : 'NOISE 0.02'}
                  </text>
                </>
              )}
              {index < 2 && (
                <text x={frame.x + 106} y="62" fontFamily="'Geist Mono', monospace" fontSize="10" fill="#5C5C63">
                  {index === 0 ? '−' : '='}
                </text>
              )}
            </g>
          ))}
        </g>
        <g fontFamily="'Geist Mono', monospace" fontSize="6.5" letterSpacing="0.9" fill="#5C5C63">
          <text x="16" y="161">ON − OFF ISOLATES THE STABLE RETRO-REFLECTION</text>
          <text x="330" y="161" textAnchor="end">PEAK 068 / THR 045</text>
        </g>
        <path d="M16 174h314" stroke="rgba(255,255,255,0.1)" />
        <path d="M16 174h140" stroke="rgba(232,232,234,0.3)" />
        <circle cx="216" cy="174" r="2" fill="#E8E8EA" />
        <g className="mini-blink">
          <circle cx="318" cy="31" r="3" fill="none" stroke="#E8E8EA" strokeWidth="0.8" />
          <circle cx="318" cy="31" r="1.2" fill="#E8E8EA" />
        </g>
      </svg>
    </MiniStage>
  )
}

function WifiMini() {
  const rows = [
    { y: 48, mac: 'A4:83:E7', pps: 12, active: false },
    { y: 72, mac: 'B4:0F:3B', pps: 84, active: false },
    { y: 96, mac: '80:64:6F', pps: 288, active: true },
    { y: 120, mac: '3C:52:82', pps: 48, active: false },
    { y: 144, mac: '7C:64:56', pps: 96, active: false },
  ]

  return (
    <MiniStage>
      <svg viewBox="0 0 346 196" className="relative h-full w-full" aria-hidden="true">
        <g fontFamily="'Geist Mono', monospace" fontSize="6.8" letterSpacing="1" fill="#5C5C63">
          <text x="16" y="25">PROMISCUOUS MODE / 2.4 GHZ</text>
          <text x="330" y="25" textAnchor="end">PKTS / SEC</text>
        </g>
        <g>
          {rows.map((row) => (
            <g key={row.mac}>
              <rect x="12" y={row.y - 16} width="322" height="22" fill={row.active ? 'rgba(255,255,255,0.045)' : 'transparent'} />
              {row.active && <rect x="12" y={row.y - 16} width="2" height="22" fill="#E8E8EA" />}
              <text x="22" y={row.y} fontFamily="'Geist Mono', monospace" fontSize="7" fill={row.active ? '#E8E8EA' : '#5C5C63'}>
                {row.mac}
              </text>
              {Array.from({ length: 18 }, (_, index) => {
                const threshold = row.active ? 17 : Math.min(12, Math.round(row.pps / 16))
                return (
                  <rect
                    key={index}
                    x={90 + index * 8}
                    y={row.y - (index < threshold ? 6 : 3)}
                    width={index < threshold ? 2.5 : 1.5}
                    height={index < threshold ? 6 : 3}
                    fill={row.active ? '#E8E8EA' : index < threshold ? 'rgba(255,255,255,0.28)' : 'rgba(255,255,255,0.08)'}
                    opacity={row.active ? 1 : 0.7}
                  />
                )
              })}
              <text x="330" y={row.y} textAnchor="end" fontFamily="'Geist Mono', monospace" fontSize="7" fill={row.active ? '#E8E8EA' : '#5C5C63'}>
                {row.pps}
              </text>
            </g>
          ))}
        </g>
        <g className="wifi-scan">
          <rect x="12" y="30" width="1" height="132" fill="rgba(255,255,255,0.4)" />
          <rect x="12" y="30" width="40" height="132" fill="url(#wifi-scan-gradient)" opacity="0.12" />
        </g>
        <defs>
          <linearGradient id="wifi-scan-gradient" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#fff" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <g>
          <rect x="12" y="165" width="322" height="18" fill="rgba(0,0,0,0.25)" stroke="rgba(255,255,255,0.07)" />
          <circle cx="24" cy="174" r="2" fill="#E8E8EA" />
          <text x="33" y="177" fontFamily="'Geist Mono', monospace" fontSize="6.5" fill="#9A9AA0" letterSpacing="0.8">
            CONSTANT STREAM / CAMERA-LIKE
          </text>
          <path d="M233 174h7l3-5 4 9 4-7 4 4 4-8 4 6 5-4 4 7 4-5 5 3 5-9 4 7 5-5 4 3 5-6 4 5 5-3 4 4 4-2" stroke="#E8E8EA" strokeWidth="0.8" fill="none" opacity="0.7" />
          <text x="326" y="177" textAnchor="end" fontFamily="'Geist Mono', monospace" fontSize="6" fill="#5C5C63">ANOMALY</text>
        </g>
      </svg>
    </MiniStage>
  )
}

function RfMini() {
  return (
    <MiniStage>
      <svg viewBox="0 0 346 196" className="relative h-full w-full" aria-hidden="true">
        <g stroke="rgba(255,255,255,0.055)" strokeWidth="0.6">
          <path d="M16 42h314M16 72h314M16 102h314M16 132h314" />
          <path d="M61 28v122M111 28v122M161 28v122M211 28v122M261 28v122M311 28v122" />
        </g>
        <g fontFamily="'Geist Mono', monospace" fontSize="6.5" fill="#5C5C63">
          <text x="16" y="22">RF POWER / dBm</text>
          <text x="61" y="173" textAnchor="middle">2.30</text>
          <text x="161" y="173" textAnchor="middle">2.40</text>
          <text x="261" y="173" textAnchor="middle">2.50</text>
          <text x="330" y="173" textAnchor="end">GHZ</text>
          <text x="16" y="173">−110</text>
          <text x="16" y="36">−40</text>
        </g>
        <path
          d="M16 139 l7 -2 5 4 6 -3 5 2 6 -4 5 3 6 -2 5 3 6 -2 6 3 6 -2 5 3 6 -2 6 4 6 -2 5 2 6 -3 6 5 5 -3 7 3 5 -1 5 2 5 -3 6 2 5 -3 5 2 5 -1 6 3 3 -16 4 -5 7 -2 5 5 7 23 7 -28 8 -8 9 -12 10 -8 9 -4 11 1 11 -3 12 -2 13 22 9 17 8 6 7 -5 6 3 5 -2 5 3 5 -2 6 3 5 -2 6 3 5 -2 5 2 5 -3 5 26 4 5 4 -3 5 4 4 -2 5 3 5 -2 4 3 5 -2 5 3 4 -2 5 2v10H16Z"
          fill="rgba(255,255,255,0.035)"
          stroke="rgba(232,232,234,0.45)"
          strokeWidth="0.9"
        />
        <path d="M298 89V146" stroke="rgba(255,255,255,0.16)" strokeDasharray="2 3" />
        <text x="298" y="83" textAnchor="middle" fontFamily="'Geist Mono', monospace" fontSize="6.5" fill="#9A9AA0">CAM SPUR</text>
        <g className="mini-sweep">
          <rect x="16" y="34" width="1" height="124" fill="#E8E8EA" opacity="0.55" />
          <rect x="16" y="34" width="28" height="124" fill="url(#rf-sweep-gradient)" opacity="0.1" />
        </g>
        <defs>
          <linearGradient id="rf-sweep-gradient" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#fff" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <g>
          <rect x="16" y="181" width="314" height="1" fill="rgba(255,255,255,0.08)" />
          <rect x="16" y="181" width="228" height="1" fill="rgba(232,232,234,0.32)" />
          <circle cx="244" cy="181" r="2" fill="#E8E8EA" />
          <text x="16" y="192" fontFamily="'Geist Mono', monospace" fontSize="6" fill="#5C5C63" letterSpacing="0.7">SWEEP 2.30—2.50 GHZ</text>
          <text x="330" y="192" textAnchor="end" fontFamily="'Geist Mono', monospace" fontSize="6" fill="#9A9AA0" letterSpacing="0.7">SPUR −58 dBm</text>
        </g>
      </svg>
    </MiniStage>
  )
}

const specs = {
  optical: [
    ['ILLUMINATION', '850 nm IR ring'],
    ['SENSOR', 'OV2640 / NoIR'],
    ['OPERATION', 'Frame subtraction'],
  ],
  wifi: [
    ['RADIO', 'ESP32-S3 / 2.4 GHz'],
    ['METRICS', 'Packets · RSSI'],
    ['PATTERN', 'Constant high rate'],
  ],
  rf: [
    ['DETECTOR', 'AD8317'],
    ['BAND', 'Broadband'],
    ['LIMIT', 'No device identity'],
  ],
}

function SpecRows({ rows }: { rows: string[][] }) {
  return (
    <dl className="mt-5 border-t border-white/[0.08]">
      {rows.map(([label, value]) => (
        <div key={label} className="flex items-center justify-between gap-3 border-b border-white/[0.06] py-2.5 last:border-b-0">
          <dt className="micro-sm text-faint">{label}</dt>
          <dd className="mono text-[10px] tracking-wide text-muted">{value}</dd>
        </div>
      ))}
    </dl>
  )
}

function FusionVisual() {
  const reduced = useReducedMotion()
  const weights = [
    { label: 'LENS', value: 40, className: 'bg-ink' },
    { label: 'WI-FI', value: 35, className: 'bg-[#8b8b91]' },
    { label: 'RF', value: 25, className: 'bg-[#4c4c51]' },
  ]

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <span className="micro-sm text-faint">DEFAULT WEIGHTING</span>
        <span className="mono text-[10px] text-ink">Σ 100%</span>
      </div>
      <div className="flex h-12 w-full overflow-hidden border border-white/[0.14]">
        {weights.map((weight, index) => (
          <motion.div
            key={weight.label}
            className={`relative flex items-end p-2 ${weight.className}`}
            initial={reduced ? false : { width: 0 }}
            whileInView={{ width: `${weight.value}%` }}
            viewport={{ once: true, margin: '-10%' }}
            transition={{ duration: 0.55, delay: 0.1 + index * 0.08, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className={`mono absolute bottom-2 left-2 text-[9px] ${index === 0 ? 'text-[#0a0a0b]' : 'text-ink'}`}>
              {weight.value}%
            </span>
          </motion.div>
        ))}
      </div>
      <div className="mt-2 grid grid-cols-3 gap-2">
        {weights.map((weight) => (
          <div key={weight.label} className="flex items-center gap-2">
            <span className={`h-1 w-1 rounded-full ${weight.className}`} />
            <span className="micro-sm text-faint">{weight.label}</span>
          </div>
        ))}
      </div>
      <div className="mt-7 border-t border-white/[0.08] pt-5">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="micro-sm text-faint">FUSED RISK</p>
            <p className="mono mt-1 text-2xl tracking-tight text-ink">R = Σ(C · W) / ΣW</p>
          </div>
          <span className="chip">Tunable</span>
        </div>
        <p className="mt-3 text-xs leading-relaxed text-faint">
          Each channel returns a 0–100 confidence. If the RF module is absent, the remaining weights
          re-normalise instead of silently scoring zero.
        </p>
      </div>
    </div>
  )
}

export function Methods() {
  return (
    <section id="detection" className="section-pad relative border-b border-white/[0.08]" aria-labelledby="detection-heading">
      <div className="shell">
        <SectionHeading
          index="03"
          label="How It Works"
          lines={['Three weak signals,', 'one stronger answer.']}
          intro={
            <p id="detection-heading">
              No single low-cost method is decisive. Optical evidence, network behaviour and RF power are
              independent views of the same room. Sirenix makes the combination legible.
            </p>
          }
        />

        <div className="mt-12 grid gap-4 lg:mt-16 lg:grid-cols-3">
          <Reveal>
            <TechCard className="flex h-full flex-col">
              <MiniStageSlot>
                <OpticalMini />
              </MiniStageSlot>
              <div className="flex flex-1 flex-col p-5 sm:p-6">
                <div className="flex items-center justify-between">
                  <span className="micro-sm text-faint">METHOD 01 / OPTICAL</span>
                  <span className="micro-sm text-faint">REQUIRED</span>
                </div>
                <h3 className="mt-5 text-xl tracking-tight text-ink">Lens retro-reflection</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  The IR ring blinks while the camera captures paired frames. A camera lens returns a
                  bright, stable reflection; subtracting LED-off from LED-on isolates that glint.
                </p>
                <p className="mt-3 text-xs leading-relaxed text-faint">
                  850 nm IR is visible on a NoIR sensor. Best at a few metres in dim light, within the
                  viewing cone and with line of sight.
                </p>
                <SpecRows rows={specs.optical} />
              </div>
            </TechCard>
          </Reveal>

          <Reveal delay={0.06}>
            <TechCard className="flex h-full flex-col">
              <MiniStageSlot>
                <WifiMini />
              </MiniStageSlot>
              <div className="flex flex-1 flex-col p-5 sm:p-6">
                <div className="flex items-center justify-between">
                  <span className="micro-sm text-faint">METHOD 02 / NETWORK</span>
                  <span className="micro-sm text-faint">REQUIRED</span>
                </div>
                <h3 className="mt-5 text-xl tracking-tight text-ink">Wi-Fi traffic anomaly</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  An ESP32 listens in promiscuous mode and measures packet rate per MAC address plus RSSI.
                  A camera-like device tends to hold a constant high-rate stream instead of bursting.
                </p>
                <p className="mt-3 text-xs leading-relaxed text-faint">
                  RSSI rises as the detector approaches, providing a coarse direction-to-device cue. A
                  busy router or TV can look similar, so the row is flagged, not convicted.
                </p>
                <SpecRows rows={specs.wifi} />
              </div>
            </TechCard>
          </Reveal>

          <Reveal delay={0.12}>
            <TechCard className="flex h-full flex-col">
              <MiniStageSlot>
                <RfMini />
              </MiniStageSlot>
              <div className="flex flex-1 flex-col p-5 sm:p-6">
                <div className="flex items-center justify-between">
                  <span className="micro-sm text-faint">METHOD 03 / RF</span>
                  <span className="chip">Optional</span>
                </div>
                <h3 className="mt-5 text-xl tracking-tight text-ink">Broadband RF power</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  An AD8317 power detector catches transmitters that never appear on Wi-Fi, from analog
                  bugs to other 2.4 GHz devices. A spike above the noise floor adds supporting evidence.
                </p>
                <p className="mt-3 text-xs leading-relaxed text-faint">
                  Lower sensitivity to weak signals and it cannot identify the device. RF says “something
                  is transmitting”, not “a camera is here”.
                </p>
                <SpecRows rows={specs.rf} />
              </div>
            </TechCard>
          </Reveal>
        </div>

        <Reveal delay={0.08}>
          <TechCard className="mt-4">
            <div className="grid gap-8 p-5 sm:p-7 lg:grid-cols-12 lg:gap-12 lg:p-9">
              <div className="lg:col-span-6">
                <div className="flex items-center justify-between gap-4">
                  <span className="micro text-faint">FUSION ENGINE</span>
                  <span className="flex items-center gap-2 micro-sm text-muted">
                    <span className="status-dot" />
                    WEIGHTED RISK
                  </span>
                </div>
                <h3 className="display mt-5 text-[clamp(1.8rem,3.5vw,2.8rem)] text-ink">
                  One score, with the weights on the table.
                </h3>
                <p className="mt-5 max-w-[52ch] text-sm leading-relaxed text-muted">
                  Lens 40%, Wi-Fi 35% and RF 25% are the starting defaults. They are visible, adjustable
                  and intentionally conservative. The final score preserves channel confidence rather than
                  pretending every detection path is equally reliable.
                </p>
                <div className="mt-7 grid grid-cols-3 gap-3 border-t border-white/[0.08] pt-5">
                  {[
                    ['< 35', 'SAFE'],
                    ['35—67', 'SUSPICIOUS'],
                    ['≥ 68', 'HIGH RISK'],
                  ].map(([range, label]) => (
                    <div key={label}>
                      <p className="mono text-[11px] text-ink">{range}</p>
                      <p className="micro-sm mt-2 text-faint">{label}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="lg:col-span-5 lg:col-start-8">
                <FusionVisual />
              </div>
            </div>
          </TechCard>
        </Reveal>
      </div>
    </section>
  )
}

function MiniStageSlot({ children }: { children: ReactNode }) {
  return <>{children}</>
}

import { useMemo, useState } from 'react'
import { Reveal, Ruler, SectionHeading, TechCard } from '../components/Primitives'
import { useVisibility } from '../lib/useVisibility'

type Block = {
  id: string
  title: string
  sub: string
  role: string
  tooltip: string[]
  cost: string
  x: number
  y: number
  w: number
  h: number
  optional?: boolean
  primary?: boolean
  meta: string
}

const blocks: Block[] = [
  {
    id: 'led',
    title: 'IR / WHITE LED RING',
    sub: 'ILLUMINATION',
    role: 'Blinks between paired captures so the frame difference can isolate a retro-reflective lens glint.',
    tooltip: ['Alternates ON/OFF at capture rate.', '850 nm IR, visible to a NoIR sensor.'],
    cost: '₹100–200',
    x: 38,
    y: 94,
    w: 188,
    h: 74,
    meta: 'OPTICAL TX',
  },
  {
    id: 'mosfet',
    title: 'MOSFET + RESISTORS',
    sub: 'LED DRIVER',
    role: 'Lets the ESP32 switch the LED ring without sourcing its current directly.',
    tooltip: ['Logic-level gate drive.', 'Keeps the ring current off the MCU pin.'],
    cost: '₹50',
    x: 286,
    y: 94,
    w: 168,
    h: 74,
    meta: 'POWER SWITCH',
  },
  {
    id: 'camera',
    title: 'OV2640 CAMERA',
    sub: 'NOIR OPTION',
    role: 'Captures the LED-off and LED-on frames. The NoIR variant removes the IR-cut filter for 850 nm sensitivity.',
    tooltip: ['Paired-frame capture.', 'NoIR passes the IR band.'],
    cost: '₹300–500',
    x: 38,
    y: 208,
    w: 188,
    h: 74,
    meta: 'OPTICAL RX',
  },
  {
    id: 'ad8317',
    title: 'AD8317 + 2.4 GHZ ANT',
    sub: 'RF POWER DETECTOR',
    role: 'A logarithmic RF power detector that adds a broadband channel for transmitters that never appear on Wi-Fi.',
    tooltip: ['Optional upgrade.', 'Cannot identify the transmitter.'],
    cost: '₹1,500–2,500',
    x: 38,
    y: 354,
    w: 188,
    h: 82,
    optional: true,
    meta: 'RF SENSE',
  },
  {
    id: 'adc',
    title: 'ADC / FRONT END',
    sub: 'ANALOG SAMPLE',
    role: 'Converts the RF detector output into a sampled power reading for the fusion engine.',
    tooltip: ['Samples the detected power.', 'Internal ADC can be used.'],
    cost: 'Included in MCU',
    x: 286,
    y: 358,
    w: 168,
    h: 74,
    optional: true,
    meta: 'SIGNAL CONDITION',
  },
  {
    id: 'mcu',
    title: 'ESP32-S3',
    sub: 'SENSE · ANALYSE · FUSE',
    role: 'Runs the optical frame differencing, promiscuous Wi-Fi packet analysis, fusion model and interface.',
    tooltip: ['Dual-core MCU + 2.4 GHz radio.', 'Owns timing, logic and the risk score.'],
    cost: '₹500–800',
    x: 580,
    y: 168,
    w: 242,
    h: 220,
    primary: true,
    meta: 'MAIN COMPUTE',
  },
  {
    id: 'oled',
    title: 'SSD1306 OLED',
    sub: '0.91″ DISPLAY',
    role: 'Shows the fused risk score, channel states, thresholds and sweep guidance.',
    tooltip: ['Mono OLED readout.', 'Risk + channel status.'],
    cost: '₹150–250',
    x: 930,
    y: 88,
    w: 194,
    h: 68,
    meta: 'OUTPUT / UI',
  },
  {
    id: 'buzzer',
    title: 'BUZZER + HAPTIC',
    sub: 'PROXIMITY FEEDBACK',
    role: 'Beep or vibration rate rises with risk. Muted by default so a sweep can remain discreet.',
    tooltip: ['Rate maps to fused risk.', 'Silent haptic alternative.'],
    cost: '₹50–100',
    x: 930,
    y: 184,
    w: 194,
    h: 68,
    meta: 'OUTPUT / ALERT',
  },
  {
    id: 'radio',
    title: '2.4 GHZ RADIO',
    sub: 'WI-FI / BLE SNIFF',
    role: 'Promiscuous capture for packet-rate and RSSI analysis. The ESP32 radio sees 2.4 GHz only.',
    tooltip: ['No 5 GHz coverage.', 'RSSI supports proximity cues.'],
    cost: 'Included in MCU',
    x: 930,
    y: 280,
    w: 194,
    h: 68,
    meta: 'NETWORK SENSE',
  },
  {
    id: 'battery',
    title: '18650 CELL',
    sub: '3.7 V NOMINAL',
    role: 'Rechargeable energy source for the handheld unit.',
    tooltip: ['Single-cell pack.', 'Part of the power-path kit.'],
    cost: 'Power kit ₹300–450',
    x: 522,
    y: 526,
    w: 142,
    h: 58,
    meta: 'POWER',
  },
  {
    id: 'tp4056',
    title: 'TP4056',
    sub: 'CHARGE + PROTECT',
    role: 'Linear charging and protection stage for the 18650 cell.',
    tooltip: ['USB charge input.', 'Protects the cell.'],
    cost: 'Power kit ₹300–450',
    x: 704,
    y: 526,
    w: 142,
    h: 58,
    meta: 'POWER',
  },
  {
    id: 'boost',
    title: 'BOOST CONVERTER',
    sub: '3V3 / 5V RAIL',
    role: 'Produces stable rails for the MCU, display and LED ring from the single cell.',
    tooltip: ['Stable logic rail.', 'LED ring load switching.'],
    cost: 'Power kit ₹300–450',
    x: 886,
    y: 526,
    w: 142,
    h: 58,
    meta: 'POWER',
  },
  {
    id: 'switch',
    title: 'SWITCH',
    sub: 'MASTER POWER',
    role: 'Single physical power control for the prototype enclosure.',
    tooltip: ['Hard power isolate.', 'Accessible enclosure cutout.'],
    cost: 'Power kit ₹300–450',
    x: 1068,
    y: 526,
    w: 96,
    h: 58,
    meta: 'POWER',
  },
]

const connectors = [
  { d: 'M580 206 H468 V131 H454', reverse: true, label: 'LED DRIVE', lx: 520, ly: 122 },
  { d: 'M454 131 H226', reverse: false, label: '', lx: 0, ly: 0 },
  { d: 'M226 245 H520 V298 H580', reverse: false, label: 'FRAME DATA', lx: 420, ly: 236 },
  { d: 'M226 395 H286 V395', reverse: false, label: '', lx: 0, ly: 0 },
  { d: 'M454 395 H520 V330 H580', reverse: false, label: 'RF POWER', lx: 500, ly: 386 },
  { d: 'M822 126 H930', reverse: false, label: 'RISK', lx: 876, ly: 117 },
  { d: 'M822 218 H930', reverse: false, label: 'ALERT', lx: 876, ly: 209 },
  { d: 'M822 312 H930', reverse: true, label: 'SNIFF', lx: 876, ly: 303 },
  { d: 'M664 526 V456 H700 V388', reverse: false, label: 'DC', lx: 674, ly: 474 },
  { d: 'M846 526 H886', reverse: false, label: '', lx: 0, ly: 0 },
  { d: 'M1028 526 H1068', reverse: false, label: '', lx: 0, ly: 0 },
  { d: 'M1116 526 V484 H840 V388', reverse: false, label: 'RAILS', lx: 970, ly: 474 },
]

function FlowLine({ d, reverse = false }: { d: string; reverse?: boolean }) {
  return (
    <g>
      <path d={d} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
      <path
        d={d}
        fill="none"
        stroke="rgba(232,232,234,0.42)"
        strokeWidth="1"
        className="data-flow"
        markerEnd="url(#data-arrow)"
        style={reverse ? { animationDirection: 'reverse' } : undefined}
      />
    </g>
  )
}

type Selection = string
type Hover = string | null

export function Hardware() {
  const [hovered, setHovered] = useState<Hover>(null)
  const [selected, setSelected] = useState<Selection>('mcu')
  const { ref, active } = useVisibility<HTMLDivElement>('100px')
  const activeBlock = useMemo(() => blocks.find((block) => block.id === (hovered ?? selected)) ?? blocks[5], [hovered, selected])
  const tooltipBlock = useMemo(() => blocks.find((block) => block.id === hovered), [hovered])

  const select = (id: string) => {
    setHovered(id)
    setSelected(id)
  }

  return (
    <section id="hardware" className="section-pad relative border-b border-white/[0.08]" aria-labelledby="hardware-heading">
      <div className="shell">
        <SectionHeading
          index="05"
          label="Hardware"
          lines={['Built from parts', 'you can actually source.']}
          intro={
            <p id="hardware-heading">
              One ESP32-S3 runs the sweep. A switched LED ring and NoIR camera form the optical path;
              an optional AD8317 adds broadband RF. The power path is deliberately simple and serviceable.
            </p>
          }
        />

        <div className="mt-12 grid gap-px overflow-hidden border border-white/[0.08] bg-white/[0.08] sm:grid-cols-3 lg:mt-16">
          {[
            ['SENSING', '03 CHANNELS', 'Optical / network / optional RF'],
            ['COMPUTE', 'ESP32-S3', 'Capture timing · packet analysis · fusion'],
            ['OUTPUT', 'OLED + HAPTIC', 'Risk score · channel state · proximity cue'],
          ].map(([label, value, detail]) => (
            <div key={label} className="bg-[#0d0d0f] px-5 py-4">
              <div className="flex items-baseline justify-between gap-3">
                <span className="micro-sm text-faint">{label}</span>
                <span className="mono text-[11px] text-ink">{value}</span>
              </div>
              <p className="mt-2 text-[11px] text-faint">{detail}</p>
            </div>
          ))}
        </div>

        <Reveal delay={0.06}>
          <TechCard className="mt-4" raised>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] px-5 py-3.5">
              <span className="micro text-faint">FIG. 02 / SYSTEM BLOCK DIAGRAM</span>
              <div className="flex flex-wrap items-center gap-4">
                <span className="flex items-center gap-2 micro-sm text-faint">
                  <span className="h-px w-5 bg-white/30" />
                  SIGNAL / DATA
                </span>
                <span className="flex items-center gap-2 micro-sm text-faint">
                  <span className="h-px w-5 border-t border-dashed border-white/30" />
                  POWER
                </span>
                <span className="micro-sm text-faint">HOVER · FOCUS · TAP</span>
              </div>
            </div>

            <div ref={ref} className={`scroll-x bg-[#0c0c0e] ${active ? '' : 'motion-paused'}`}>
              <svg
                viewBox="0 0 1200 650"
                className="h-auto w-full min-w-[1000px]"
                role="group"
                aria-label="Sirenix system block diagram"
              >
                <defs>
                  <marker id="data-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                    <path d="M0 0 8 4 0 8Z" fill="rgba(232,232,234,0.55)" />
                  </marker>
                  <pattern id="hw-grid" width="20" height="20" patternUnits="userSpaceOnUse">
                    <path d="M20 0H0V20" fill="none" stroke="rgba(255,255,255,0.025)" strokeWidth="1" />
                  </pattern>
                  <linearGradient id="mcu-fill" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="#18181B" />
                    <stop offset="1" stopColor="#111113" />
                  </linearGradient>
                </defs>

                <rect width="1200" height="650" fill="url(#hw-grid)" />

                <g fontFamily="'Geist Mono', monospace" fontSize="8" letterSpacing="1.2" fill="#5C5C63">
                  <text x="38" y="55">OPTICAL / NETWORK / RF FRONT END</text>
                  <text x="580" y="55">CONTROL + FUSION</text>
                  <text x="930" y="55">READOUT + FEEDBACK</text>
                  <text x="38" y="504">PROTECTED POWER PATH</text>
                </g>

                <g stroke="rgba(255,255,255,0.06)" strokeDasharray="2 4">
                  <path d="M38 68h1124" />
                  <path d="M38 518h1124" />
                  <path d="M560 74v430" />
                  <path d="M910 74v430" />
                </g>

                {connectors.map((connector) => (
                  <FlowLine key={connector.d} d={connector.d} reverse={connector.reverse} />
                ))}

                {connectors
                  .filter((connector) => connector.label)
                  .map((connector) => (
                    <text
                      key={`label-${connector.d}`}
                      x={connector.lx}
                      y={connector.ly}
                      textAnchor="middle"
                      fontFamily="'Geist Mono', monospace"
                      fontSize="6"
                      letterSpacing="0.8"
                      fill="#3E3E45"
                    >
                      {connector.label}
                    </text>
                  ))}

                {blocks.map((block) => {
                  const isActive = hovered === block.id
                  const isSelected = selected === block.id && !hovered
                  const highlighted = isActive || isSelected
                  return (
                    <g
                      key={block.id}
                      className="hw-block"
                      tabIndex={0}
                      role="button"
                      aria-label={`${block.title}. ${block.role} Approximate cost ${block.cost}.`}
                      onPointerEnter={() => setHovered(block.id)}
                      onPointerLeave={() => setHovered(null)}
                      onFocus={() => select(block.id)}
                      onClick={() => select(block.id)}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter' || event.key === ' ') {
                          event.preventDefault()
                          select(block.id)
                        }
                      }}
                    >
                      <rect
                        x={block.x}
                        y={block.y}
                        width={block.w}
                        height={block.h}
                        rx="1"
                        fill={block.primary ? 'url(#mcu-fill)' : '#121214'}
                        stroke={highlighted ? 'rgba(255,255,255,0.55)' : 'rgba(255,255,255,0.16)'}
                        strokeWidth={highlighted ? 1.2 : 1}
                        className="transition-all"
                      />
                      <rect x={block.x} y={block.y} width="3" height={block.h} fill={highlighted ? '#E8E8EA' : 'rgba(255,255,255,0.18)'} />
                      <text
                        x={block.x + 14}
                        y={block.y + 22}
                        fontFamily="'Geist Mono', monospace"
                        fontSize={block.primary ? 13 : 10}
                        fontWeight="500"
                        letterSpacing={block.primary ? 1.3 : 0.7}
                        fill={highlighted ? '#F5F5F6' : '#E8E8EA'}
                      >
                        {block.title}
                      </text>
                      <text
                        x={block.x + 14}
                        y={block.y + 38}
                        fontFamily="'Geist Mono', monospace"
                        fontSize="7"
                        letterSpacing="1"
                        fill="#5C5C63"
                      >
                        {block.sub}
                      </text>
                      {block.primary && (
                        <>
                          <text x={block.x + 14} y={block.y + 66} fontFamily="'Geist Mono', monospace" fontSize="7.5" fill="#9A9AA0" letterSpacing="0.6">
                            frame diff · packet rate
                          </text>
                          <text x={block.x + 14} y={block.y + 81} fontFamily="'Geist Mono', monospace" fontSize="7.5" fill="#9A9AA0" letterSpacing="0.6">
                            rssi · fusion · ui
                          </text>
                          <rect x={block.x + 14} y={block.y + 100} width="80" height="1" fill="rgba(255,255,255,0.12)" />
                          <circle cx={block.x + 22} cy={block.y + 120} r="2.5" fill="none" stroke="rgba(255,255,255,0.35)" />
                          <circle cx={block.x + 34} cy={block.y + 120} r="2.5" fill="none" stroke="rgba(255,255,255,0.2)" />
                          <circle cx={block.x + 46} cy={block.y + 120} r="2.5" fill="none" stroke="rgba(255,255,255,0.2)" />
                          <text x={block.x + 60} y={block.y + 123} fontFamily="'Geist Mono', monospace" fontSize="6.5" fill="#5C5C63" letterSpacing="0.7">
                            STATUS / ACTIVE
                          </text>
                        </>
                      )}
                      {block.optional && (
                        <g>
                          <rect x={block.x + block.w - 48} y={block.y + 10} width="36" height="13" fill="none" stroke="rgba(255,255,255,0.16)" />
                          <text x={block.x + block.w - 30} y={block.y + 19} textAnchor="middle" fontFamily="'Geist Mono', monospace" fontSize="5.5" fill="#9A9AA0" letterSpacing="0.7">
                            OPT.
                          </text>
                        </g>
                      )}
                      <text x={block.x + 14} y={block.y + block.h - 10} fontFamily="'Geist Mono', monospace" fontSize="6" fill="#3E3E45" letterSpacing="0.8">
                        {block.meta}
                      </text>
                    </g>
                  )
                })}

                <g fontFamily="'Geist Mono', monospace" fontSize="6.5" fill="#5C5C63" letterSpacing="0.7">
                  <text x="38" y="630">DEBUG / USB-C · SERIAL · BLE TELEMETRY</text>
                  <text x="1162" y="630" textAnchor="end">APPROX. COST SHOWN ON INSPECT</text>
                </g>

                {tooltipBlock && <DiagramTooltip block={tooltipBlock} />}
              </svg>
            </div>

            <div className="grid border-t border-white/[0.08] md:grid-cols-12">
              <div className="border-b border-white/[0.06] px-5 py-4 md:col-span-3 md:border-b-0 md:border-r">
                <span className="micro-sm text-faint">INSPECTOR / {activeBlock.meta}</span>
                <p className="mono mt-2 text-[11px] text-ink">{activeBlock.title}</p>
                <p className="micro-sm mt-1 text-faint">{activeBlock.sub}</p>
              </div>
              <div className="border-b border-white/[0.06] px-5 py-4 md:col-span-6 md:border-b-0 md:border-r">
                <p className="text-xs leading-relaxed text-muted">{activeBlock.role}</p>
              </div>
              <div className="flex items-end justify-between gap-3 px-5 py-4 md:col-span-3">
                <div>
                  <span className="micro-sm text-faint">APPROX. COST</span>
                  <p className="mono mt-2 text-[11px] text-ink">{activeBlock.cost}</p>
                </div>
                <span className="micro-sm text-faint">{activeBlock.optional ? 'OPTIONAL' : 'CORE'}</span>
              </div>
            </div>
            <Ruler className="mx-5" />
          </TechCard>
        </Reveal>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {[
            ['TIMING', 'Paired captures keep the LED phase known. The differencing step only works if the camera and light are synchronised.'],
            ['POWER', 'The 18650 feeds a protected charge path and boost rail. The LED ring is switched at the MOSFET, not the MCU pin.'],
            ['HONEST SCOPE', 'The RF module is optional. Without it, fusion uses optical and network evidence and shows a re-normalised score.'],
          ].map(([label, copy], index) => (
            <Reveal key={label} delay={index * 0.05}>
              <div className="border-t border-white/[0.1] pt-4">
                <span className="micro-sm text-faint">{String(index + 1).padStart(2, '0')} / {label}</span>
                <p className="mt-3 max-w-[38ch] text-xs leading-relaxed text-muted">{copy}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

function DiagramTooltip({ block }: { block: Block }) {
  const width = 276
  const x = Math.min(Math.max(block.x + block.w / 2 - width / 2, 20), 1200 - width - 20)
  const height = 112
  const y = block.y > 320 ? block.y - height - 3 : block.y + block.h + 14
  const clampedY = Math.min(Math.max(y, 64), 640 - height)

  return (
    <g pointerEvents="none" aria-hidden="true">
      <rect x={x} y={clampedY} width={width} height={height} rx="1" fill="#17171A" stroke="rgba(255,255,255,0.24)" />
      <rect x={x} y={clampedY} width="3" height={height} fill="#E8E8EA" />
      <text x={x + 14} y={clampedY + 21} fontFamily="'Geist Mono', monospace" fontSize="8" letterSpacing="1" fill="#E8E8EA">
        {block.title}
      </text>
      {block.tooltip.map((line, index) => (
        <text
          key={line}
          x={x + 14}
          y={clampedY + 40 + index * 14}
          fontFamily="'Geist Mono', monospace"
          fontSize="7.5"
          letterSpacing="0.2"
          fill="#9A9AA0"
        >
          {line}
        </text>
      ))}
      <path d={`M${x + 14} ${clampedY + 76}h${width - 28}`} stroke="rgba(255,255,255,0.1)" />
      <text x={x + 14} y={clampedY + 94} fontFamily="'Geist Mono', monospace" fontSize="7" letterSpacing="0.8" fill="#5C5C63">
        APPROX. COST
      </text>
      <text x={x + width - 14} y={clampedY + 94} textAnchor="end" fontFamily="'Geist Mono', monospace" fontSize="8" letterSpacing="0.4" fill="#E8E8EA">
        {block.cost}
      </text>
    </g>
  )
}

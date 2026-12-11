import { useEffect, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import { useVisibility } from '../lib/useVisibility'

const riskCycle = [7, 11, 9, 22, 41, 68, 83, 47, 19, 8]

function riskState(value: number) {
  if (value >= 68) return 'HIGH'
  if (value >= 35) return 'CHECK'
  return 'CLEAR'
}

export function DeviceRender() {
  const [index, setIndex] = useState(0)
  const reduced = useReducedMotion()
  const { ref, active } = useVisibility<HTMLDivElement>('80px')
  const score = riskCycle[index] ?? 7
  const state = riskState(score)
  const high = state === 'HIGH'

  useEffect(() => {
    if (!active || reduced) return
    const timer = window.setInterval(() => setIndex((current) => (current + 1) % riskCycle.length), 2800)
    return () => window.clearInterval(timer)
  }, [active, reduced])

  const leds = Array.from({ length: 18 }, (_, index) => {
    const angle = (index / 18) * Math.PI * 2
    return {
      x: 300 + Math.cos(angle) * 67,
      y: 258 + Math.sin(angle) * 67,
      delay: `${((index % 3) * 0.06).toFixed(2)}s`,
    }
  })

  return (
    <div ref={ref} className="relative mx-auto w-full max-w-[570px]">
      <div className="absolute inset-x-[12%] top-[16%] h-[52%] rounded-full bg-white/[0.025] blur-3xl" aria-hidden="true" />
      <svg
        viewBox="0 0 600 690"
        className="relative w-full overflow-visible"
        role="img"
        aria-label="Line drawing of the Sirenix handheld detector with a rotating infrared LED ring, camera lens and OLED risk display."
      >
        <defs>
          <radialGradient id="device-glow" cx="50%" cy="35%" r="55%">
            <stop offset="0" stopColor="#fff" stopOpacity="0.08" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="device-body" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#17171a" />
            <stop offset="0.55" stopColor="#111113" />
            <stop offset="1" stopColor="#0c0c0d" />
          </linearGradient>
          <linearGradient id="device-edge" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="rgba(255,255,255,0.04)" />
            <stop offset="0.45" stopColor="rgba(255,255,255,0.28)" />
            <stop offset="1" stopColor="rgba(255,255,255,0.05)" />
          </linearGradient>
          <filter id="device-shadow" x="-50%" y="-50%" width="200%" height="200%">
            <feDropShadow dx="0" dy="18" stdDeviation="18" floodColor="#000" floodOpacity="0.55" />
          </filter>
          <filter id="lens-soft" x="-100%" y="-100%" width="300%" height="300%">
            <feGaussianBlur stdDeviation="3" />
          </filter>
        </defs>

        <circle cx="300" cy="340" r="270" fill="url(#device-glow)" />
        <g opacity="0.4" stroke="rgba(255,255,255,0.12)" fill="none">
          <circle cx="300" cy="326" r="226" strokeDasharray="1 8" />
          <circle cx="300" cy="326" r="252" />
          <path d="M300 62v20M300 570v20M36 326h20M544 326h20" />
          <path d="M74 100h24M74 100v24M526 100h-24M526 100v24M74 552h24M74 552v-24M526 552h-24M526 552v-24" />
        </g>

        <g fontFamily="'Geist Mono', monospace" fill="#9A9AA0" fontSize="8.5" letterSpacing="1.7">
          <text x="40" y="52">FIG. 01 — FIELD UNIT</text>
          <text x="432" y="52" textAnchor="end">REV. A / PROTOTYPE</text>
          <text x="40" y="644">SIRENIX / MULTI-SIGNAL SWEEP</text>
          <text x="560" y="644" textAnchor="end">NO HARDWARE ATTACHED</text>
        </g>

        <g filter="url(#device-shadow)">
          <g transform="rotate(-3 300 330)">
            <rect x="197" y="104" width="206" height="454" rx="58" fill="url(#device-body)" stroke="url(#device-edge)" strokeWidth="1.4" />
            <rect x="205" y="112" width="190" height="438" rx="51" fill="none" stroke="rgba(255,255,255,0.075)" strokeWidth="1" />
            <path d="M227 112h146" stroke="rgba(255,255,255,0.18)" strokeWidth="0.8" strokeLinecap="round" />
            <path d="M226 544h148" stroke="rgba(255,255,255,0.08)" strokeWidth="0.8" />
            <circle cx="222" cy="138" r="2.2" fill="#080809" stroke="rgba(255,255,255,0.28)" strokeWidth="0.7" />
            <circle cx="378" cy="138" r="2.2" fill="#080809" stroke="rgba(255,255,255,0.28)" strokeWidth="0.7" />
            <circle cx="222" cy="522" r="2.2" fill="#080809" stroke="rgba(255,255,255,0.22)" strokeWidth="0.7" />
            <circle cx="378" cy="522" r="2.2" fill="#080809" stroke="rgba(255,255,255,0.22)" strokeWidth="0.7" />

            <g fontFamily="'Geist Mono', monospace" fill="#5C5C63" fontSize="7" letterSpacing="1.4">
              <text x="300" y="136" textAnchor="middle">SIRENIX / SX-01</text>
              <text x="300" y="360" textAnchor="middle">OPTICAL + NETWORK + RF</text>
            </g>

            <circle cx="300" cy="258" r="97" fill="none" stroke="rgba(255,255,255,0.05)" />
            <circle cx="300" cy="258" r="89" fill="#0d0d0f" stroke="rgba(255,255,255,0.13)" strokeWidth="1" />
            <circle cx="300" cy="258" r="79" fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth="1.4" />
            <circle cx="300" cy="258" r="73" fill="none" stroke="rgba(255,255,255,0.06)" strokeDasharray="2 5" />

            <circle cx="300" cy="258" r="93" className="ring-glow" fill="none" stroke="rgba(255,255,255,0.65)" strokeWidth="8" filter="url(#lens-soft)" />

            <g className="device-ring-rotate">
              {leds.map((led, ledIndex) => (
                <g key={ledIndex}>
                  <circle cx={led.x} cy={led.y} r="4.8" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.18)" strokeWidth="0.7" />
                  <circle
                    cx={led.x}
                    cy={led.y}
                    r="2.4"
                    fill="#F4F4F5"
                    className="ring-led"
                    style={{ animationDelay: led.delay }}
                  />
                </g>
              ))}
            </g>

            <circle cx="300" cy="258" r="47" fill="#080809" stroke="rgba(255,255,255,0.23)" strokeWidth="1.1" />
            <circle cx="300" cy="258" r="38" fill="none" stroke="rgba(255,255,255,0.1)" />
            <circle cx="300" cy="258" r="28" fill="#050506" stroke="rgba(120,140,155,0.35)" strokeWidth="1" />
            <circle cx="300" cy="258" r="19" fill="#020203" stroke="rgba(140,160,175,0.42)" strokeWidth="0.8" />
            <ellipse cx="300" cy="258" rx="12" ry="8" fill="#0A1114" opacity="0.9" />
            <circle cx="294" cy="254" r="3.2" fill="#DDE8EC" opacity="0.26" filter="url(#lens-soft)" />
            <circle cx="310" cy="247" r="1.5" fill="#fff" className="lens-glint" />
            <path d="M265 237c5-8 12-13 20-15" stroke="rgba(255,255,255,0.36)" strokeWidth="1.2" strokeLinecap="round" fill="none" />
            <path d="M300 194v-9M300 331v-9M236 258h-9M373 258h-9" stroke="rgba(255,255,255,0.14)" strokeWidth="0.8" />

            <rect x="420" y="274" width="7" height="34" rx="3.5" fill="#151517" stroke="rgba(255,255,255,0.2)" strokeWidth="0.8" />
            <path d="M422 291h3" stroke="rgba(255,255,255,0.5)" strokeWidth="1" />
            <circle cx="300" cy="341" r="2" fill="none" stroke="rgba(255,255,255,0.22)" />

            <g>
              <rect x="230" y="377" width="140" height="88" rx="4" fill="#070708" stroke="rgba(255,255,255,0.2)" strokeWidth="1" />
              <rect x="235" y="382" width="130" height="78" rx="2" fill="#09090A" stroke="rgba(255,255,255,0.06)" />
              <g className="screen-flicker">
                <text x="244" y="397" fill="#5C5C63" fontFamily="'Geist Mono', monospace" fontSize="6.8" letterSpacing="1.1">RISK SCORE</text>
                <text x="244" y="401" fill="#5C5C63" fontFamily="'Geist Mono', monospace" fontSize="6.8" letterSpacing="1.1" opacity="0">·</text>
                <text x="244" y="431" fill={high ? '#C56B64' : '#F3F3F4'} fontFamily="'Geist Mono', monospace" fontSize="30" letterSpacing="-1.8">
                  {String(score).padStart(2, '0')}
                </text>
                <text x="356" y="431" textAnchor="end" fill={high ? '#C56B64' : '#9A9AA0'} fontFamily="'Geist Mono', monospace" fontSize="7.5" letterSpacing="1.1">
                  {state}
                </text>
                <text x="244" y="444" fill="#5C5C63" fontFamily="'Geist Mono', monospace" fontSize="6" letterSpacing="0.9">LENS 40 / WIFI 35 / RF 25</text>
                <path d="M244 451h112" stroke="rgba(255,255,255,0.12)" strokeWidth="2" />
                <path d={`M244 451h${Math.max(5, score * 1.12)}`} stroke={high ? '#B4554F' : '#E8E8EA'} strokeWidth="2" />
              </g>
            </g>

            <g fontFamily="'Geist Mono', monospace" fill="#5C5C63" fontSize="6.5" letterSpacing="1">
              <text x="300" y="486" textAnchor="middle">HOLD 1.5 S TO SWEEP</text>
            </g>

            <g>
              <circle cx="300" cy="509" r="12" fill="#111113" stroke="rgba(255,255,255,0.16)" strokeWidth="1" />
              <circle cx="300" cy="509" r="4" fill="none" stroke="rgba(255,255,255,0.42)" strokeWidth="1" />
              {Array.from({ length: 6 }, (_, index) => (
                <rect key={index} x={273 + index * 9} y="533" width="3" height="7" rx="1.5" fill="rgba(255,255,255,0.12)" />
              ))}
            </g>

            <g fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="0.8">
              <path d="M383 170h-35" />
              <path d="M217 258h-27" />
              <path d="M420 328h37" />
              <path d="M226 430h-28" />
              <path d="M396 520h29" />
            </g>
            <g fill="rgba(232,232,234,0.45)">
              <circle cx="348" cy="170" r="1.4" />
              <circle cx="190" cy="258" r="1.4" />
              <circle cx="457" cy="328" r="1.4" />
              <circle cx="198" cy="430" r="1.4" />
              <circle cx="425" cy="520" r="1.4" />
            </g>
          </g>
        </g>

        <g fontFamily="'Geist Mono', monospace" fontSize="8" letterSpacing="1.25" fill="#9A9AA0">
          <text x="404" y="158">850 NM / IR RING</text>
          <text x="105" y="254" textAnchor="end">OV2640 / NOIR</text>
          <text x="467" y="364">ESP32-S3</text>
          <text x="95" y="426" textAnchor="end">SSD1306 / 0.91&quot;</text>
          <text x="464" y="516">18650 / USB-C</text>
        </g>

        <g opacity="0.32" stroke="rgba(255,255,255,0.3)" fill="none">
          <path d="M532 172v318" />
          <path d="M528 172h8M528 490h8M528 252h5M528 332h5M528 412h5" />
        </g>
        <text x="540" y="334" fill="#5C5C63" fontFamily="'Geist Mono', monospace" fontSize="6.8" letterSpacing="1.2" transform="rotate(90 540 334)">
          POCKET FORMAT
        </text>
      </svg>
    </div>
  )
}

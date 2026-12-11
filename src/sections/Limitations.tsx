import { Reveal, SectionHeading, TechCard } from '../components/Primitives'

type Limit = {
  id: string
  title: string
  body: string
  consequence: string
  figure: 'spectrum' | 'channels' | 'optics' | 'aid'
}

const limits: Limit[] = [
  {
    id: '01',
    title: 'The radio only sees 2.4 GHz.',
    body: 'The ESP32 cannot inspect 5 GHz networks or analog transmission bands. A camera using those bands leaves no network signature here.',
    consequence: 'Mitigation: optical detection does not depend on the camera’s radio band.',
    figure: 'spectrum',
  },
  {
    id: '02',
    title: 'Local recording has no radio signature.',
    body: 'An SD-card camera can record without transmitting. Wi-Fi and RF channels stay quiet; only the lens-glint channel has a chance of catching it.',
    consequence: 'Mitigation: fusion keeps optical evidence visible when the other channels are empty.',
    figure: 'channels',
  },
  {
    id: '03',
    title: 'Optical detection has geometry.',
    body: 'Lens glint is strongest in dim light, at a few metres, with line of sight and a favourable angle. Bright rooms, distance and awkward mounting reduce reliability.',
    consequence: 'Mitigation: move slowly, sweep multiple angles, and treat a quiet score as a screen — not a guarantee.',
    figure: 'optics',
  },
  {
    id: '04',
    title: 'A prototype is a screening aid.',
    body: 'Sirenix is a college prototype. It is designed to flag suspicious conditions and support a user’s judgement, not to certify a room as safe.',
    consequence: 'High-stakes checks still belong with trained professional inspection.',
    figure: 'aid',
  },
]

function LimitFigure({ type }: { type: Limit['figure'] }) {
  if (type === 'spectrum') {
    return (
      <svg viewBox="0 0 190 96" className="h-full w-full" aria-hidden="true">
        <text x="2" y="10" fill="#5C5C63" fontFamily="'Geist Mono', monospace" fontSize="6" letterSpacing="1">RF COVERAGE</text>
        <path d="M2 76h186" stroke="rgba(255,255,255,0.16)" />
        <path d="M22 76V30" stroke="rgba(255,255,255,0.16)" />
        <path d="M41 76V30" stroke="rgba(255,255,255,0.16)" />
        <path d="M60 76V30" stroke="rgba(232,232,234,0.55)" />
        <path d="M79 76V30" stroke="rgba(232,232,234,0.55)" />
        <path d="M98 76V30" stroke="rgba(255,255,255,0.16)" strokeDasharray="2 3" />
        <path d="M117 76V30" stroke="rgba(255,255,255,0.16)" strokeDasharray="2 3" />
        <path d="M136 76V30" stroke="rgba(255,255,255,0.16)" strokeDasharray="2 3" />
        <path d="M155 76V30" stroke="rgba(255,255,255,0.16)" strokeDasharray="2 3" />
        <rect x="55" y="30" width="30" height="46" fill="rgba(232,232,234,0.12)" stroke="rgba(232,232,234,0.4)" />
        <text x="70" y="53" textAnchor="middle" fill="#E8E8EA" fontFamily="'Geist Mono', monospace" fontSize="7" letterSpacing="0.6">2.4</text>
        <text x="131" y="53" textAnchor="middle" fill="#5C5C63" fontFamily="'Geist Mono', monospace" fontSize="7" letterSpacing="0.6">5.0</text>
        <text x="70" y="89" textAnchor="middle" fill="#9A9AA0" fontFamily="'Geist Mono', monospace" fontSize="5.5" letterSpacing="0.6">VISIBLE</text>
        <text x="131" y="89" textAnchor="middle" fill="#5C5C63" fontFamily="'Geist Mono', monospace" fontSize="5.5" letterSpacing="0.6">BLIND</text>
        <text x="188" y="89" textAnchor="end" fill="#5C5C63" fontFamily="'Geist Mono', monospace" fontSize="5.5">GHZ</text>
      </svg>
    )
  }

  if (type === 'channels') {
    return (
      <svg viewBox="0 0 190 96" className="h-full w-full" aria-hidden="true">
        <text x="2" y="10" fill="#5C5C63" fontFamily="'Geist Mono', monospace" fontSize="6" letterSpacing="1">CHANNEL RESPONSE</text>
        {[
          ['OPTICAL', 'GLINT', true],
          ['WI-FI', 'NO TX', false],
          ['RF', 'NO TX', false],
        ].map(([channel, status, active], index) => (
          <g key={String(channel)}>
            <text x="4" y={35 + index * 22} fill={active ? '#E8E8EA' : '#5C5C63'} fontFamily="'Geist Mono', monospace" fontSize="6.5" letterSpacing="0.7">
              {channel}
            </text>
            <path d={`M95 ${31 + index * 22}h82`} stroke="rgba(255,255,255,0.08)" />
            <path d={`M95 ${31 + index * 22}h${active ? 50 : 0}`} stroke={active ? '#E8E8EA' : 'transparent'} strokeWidth="2" />
            <text x="179" y={35 + index * 22} textAnchor="end" fill={active ? '#9A9AA0' : '#3E3E45'} fontFamily="'Geist Mono', monospace" fontSize="6" letterSpacing="0.6">
              {status}
            </text>
          </g>
        ))}
      </svg>
    )
  }

  if (type === 'optics') {
    return (
      <svg viewBox="0 0 190 96" className="h-full w-full" aria-hidden="true">
        <text x="2" y="10" fill="#5C5C63" fontFamily="'Geist Mono', monospace" fontSize="6" letterSpacing="1">OPTICAL ENVELOPE</text>
        <path d="M24 72 83 24l59 48" fill="rgba(232,232,234,0.035)" stroke="rgba(232,232,234,0.3)" strokeDasharray="3 3" />
        <circle cx="83" cy="24" r="4" fill="#0A0A0B" stroke="#9A9AA0" />
        <path d="M83 24 83 80" stroke="rgba(255,255,255,0.16)" />
        <path d="M83 80h34" stroke="rgba(255,255,255,0.16)" />
        <text x="121" y="80" fill="#5C5C63" fontFamily="'Geist Mono', monospace" fontSize="6" letterSpacing="0.6">DISTANCE</text>
        <text x="20" y="89" fill="#9A9AA0" fontFamily="'Geist Mono', monospace" fontSize="6" letterSpacing="0.6">DIM / LOS / FEW M</text>
        <circle cx="84" cy="60" r="2" fill="#E8E8EA" />
        <path d="M84 60 113 29" stroke="rgba(232,232,234,0.35)" strokeWidth="0.7" />
      </svg>
    )
  }

  return (
    <svg viewBox="0 0 190 96" className="h-full w-full" aria-hidden="true">
      <text x="2" y="10" fill="#5C5C63" fontFamily="'Geist Mono', monospace" fontSize="6" letterSpacing="1">CLAIM BOUNDARY</text>
      <circle cx="95" cy="51" r="27" fill="none" stroke="rgba(255,255,255,0.18)" strokeDasharray="2 4" />
      <path d="M95 15v14M95 73v14M59 51h14M117 51h14" stroke="rgba(255,255,255,0.3)" />
      <circle cx="95" cy="51" r="9" fill="none" stroke="rgba(232,232,234,0.5)" />
      <circle cx="95" cy="51" r="2" fill="#E8E8EA" />
      <text x="95" y="92" textAnchor="middle" fill="#9A9AA0" fontFamily="'Geist Mono', monospace" fontSize="6" letterSpacing="0.7">SCREENING AID / NOT A CERTIFICATE</text>
    </svg>
  )
}

export function Limitations() {
  return (
    <section className="section-pad relative border-b border-white/[0.08] bg-[#0c0c0d]" aria-labelledby="limitations-heading">
      <div className="shell">
        <SectionHeading
          index="07"
          label="Limitations"
          lines={['The blind spots are', 'part of the spec.']}
          intro={
            <p id="limitations-heading">
              A detector that hides its limits is worse than one that shows them. These are the conditions
              where Sirenix can be wrong, and how the system communicates that uncertainty.
            </p>
          }
        />

        <Reveal delay={0.05} className="mt-12 lg:mt-16">
          <TechCard className="bg-[#0f0f11]">
            {limits.map((limit, index) => (
              <div
                key={limit.id}
                className={`grid gap-6 p-5 sm:p-7 lg:grid-cols-12 lg:items-center lg:gap-10 ${
                  index > 0 ? 'border-t border-white/[0.08]' : ''
                }`}
              >
                <div className="flex items-start gap-4 lg:col-span-7">
                  <span className="mono mt-1 text-sm text-faint">{limit.id}</span>
                  <div>
                    <h3 className="max-w-[24ch] text-xl tracking-tight text-ink sm:text-2xl">{limit.title}</h3>
                    <p className="mt-3 max-w-[60ch] text-sm leading-relaxed text-muted">{limit.body}</p>
                    <p className="mono mt-4 max-w-[62ch] text-[10px] leading-relaxed tracking-wide text-faint">
                      {limit.consequence}
                    </p>
                  </div>
                </div>
                <div className="h-[100px] border border-white/[0.08] bg-[#0a0a0b] p-2 lg:col-span-4 lg:col-start-9">
                  <LimitFigure type={limit.figure} />
                </div>
              </div>
            ))}
          </TechCard>
        </Reveal>

        <div className="mt-8 flex flex-col justify-between gap-4 border-t border-white/[0.08] pt-5 sm:flex-row sm:items-center">
          <p className="max-w-[64ch] text-xs leading-relaxed text-faint">
            The simulator demonstrates each limitation directly: select the local SD-card camera and watch
            the Wi-Fi and RF channels fall quiet while the optical channel remains active.
          </p>
          <a href="#simulator" className="link-arrow shrink-0">
            Open simulator
            <svg width="13" height="13" viewBox="0 0 14 14" fill="none" aria-hidden="true">
              <path d="M2 7h9M7.5 3.5 11 7l-3.5 3.5" stroke="currentColor" strokeWidth="1.2" />
            </svg>
          </a>
        </div>
      </div>
    </section>
  )
}

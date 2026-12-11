const traces = [
  'M-40 126 H122 V206 H270 V74 H444 V148 H592 V30 H780 V112 H968 V232 H1160 V84 H1480',
  'M-20 416 H118 V322 H212 V476 H362 V386 H512 V520 H684 V440 H822 V298 H1010 V352 H1188 V478 H1480',
  'M-40 694 H170 V606 H330 V742 H470 V646 H624 V562 H792 V660 H954 V578 H1148 V702 H1480',
  'M166 900 V800 H316 V640 H256 V500 H406 V358 H356 V194 H470 V52',
  'M1014 900 V780 H880 V640 H1010 V502 H902 V348 H1072 V212 H1000 V54',
  'M1240 900 V760 H1130 V640 H1258 V496 H1160 V372 H1340 V238 H1260 V100 H1480',
  'M-40 318 H96 V280 H222 V334 H356 V260 H430 V308 H560 V254 H724 V336 H846 V284 H1030 V330 H1200 V270 H1480',
  'M540 -20 V86 H620 V178 H590 V270',
]

const vias = [
  [122, 126],
  [122, 206],
  [270, 74],
  [444, 148],
  [592, 30],
  [780, 112],
  [968, 232],
  [1160, 84],
  [118, 416],
  [212, 476],
  [362, 386],
  [512, 520],
  [684, 440],
  [822, 298],
  [1010, 352],
  [1188, 478],
  [170, 694],
  [330, 742],
  [470, 646],
  [624, 562],
  [792, 660],
  [954, 578],
  [1148, 702],
  [316, 640],
  [406, 358],
  [470, 52],
  [880, 640],
  [1072, 212],
  [1130, 760],
  [1340, 238],
  [96, 280],
  [356, 260],
  [724, 336],
  [1030, 330],
  [620, 178],
]

export function Atmosphere() {
  return (
    <>
      <div className="pointer-events-none fixed inset-0 z-[1] hidden bg-[radial-gradient(circle_at_50%_35%,rgba(255,255,255,0.018),transparent_55%)] md:block" />
      <svg
        className="pcb-layer"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="trace-fade" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0.1" />
            <stop offset="0.5" stopColor="#fff" stopOpacity="0.45" />
            <stop offset="1" stopColor="#fff" stopOpacity="0.1" />
          </linearGradient>
        </defs>
        <g>
          {traces.map((d, i) => (
            <path key={d} d={d} className="pcb-trace" opacity={i > 5 ? 0.45 : 0.7} />
          ))}
        </g>
        <g>
          {vias.map(([x, y]) => (
            <g key={`${x}-${y}`}>
              <circle cx={x} cy={y} r="3.2" className="pcb-via" />
              <circle cx={x} cy={y} r="0.9" fill="rgba(232,232,234,0.25)" />
            </g>
          ))}
        </g>
        <g>
          {traces.slice(0, 5).map((d, i) => (
            <path
              key={`pulse-${d}`}
              d={d}
              className="pcb-pulse"
              style={{ animationDelay: `${i * -2.9}s`, stroke: 'url(#trace-fade)' }}
            />
          ))}
        </g>
        <g opacity="0.5">
          <path d="M72 54h20M82 44v20" stroke="rgba(255,255,255,0.22)" strokeWidth="0.8" />
          <circle cx="82" cy="54" r="7" stroke="rgba(255,255,255,0.1)" fill="none" />
          <path d="M1366 838h20M1376 828v20" stroke="rgba(255,255,255,0.22)" strokeWidth="0.8" />
          <circle cx="1376" cy="838" r="7" stroke="rgba(255,255,255,0.1)" fill="none" />
        </g>
      </svg>
      <div className="grain-layer" aria-hidden="true" />
      <div className="scanline-layer" aria-hidden="true" />
    </>
  )
}

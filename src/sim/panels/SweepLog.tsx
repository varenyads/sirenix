import { TechCard } from '../../components/Primitives'
import { formatTime } from '../engine'
import type { SimLogEntry, SimLogKind } from '../types'

const kindLabel: Record<SimLogKind, string> = {
  optical: 'OPT',
  wifi: 'NET',
  rf: 'RF',
  system: 'SYS',
  result: 'RES',
}

export function SweepLog({ logs, elapsed }: { logs: SimLogEntry[]; elapsed: number }) {
  return (
    <TechCard className="overflow-hidden">
      <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] px-4 py-3.5 sm:px-5">
        <div className="flex items-center gap-3">
          <span className="status-dot" />
          <div>
            <p className="micro text-faint">SWEEP LOG / LIVE</p>
            <p className="sim-card-hint mt-1">Timestamped observations</p>
          </div>
        </div>
        <div className="text-right">
          <p className="mono text-[11px] text-ink">T+{formatTime(elapsed)}</p>
          <p className="micro-sm mt-1 text-faint">{logs.length} EVENTS</p>
        </div>
      </div>

      <ol
        className="max-h-[218px] overflow-y-auto px-4 py-1 sm:px-5"
        role="log"
        aria-live="polite"
        aria-label="Simulation sweep log"
      >
        {logs.map((entry) => (
          <li
            key={entry.id}
            className={`grid grid-cols-[48px_30px_1fr] items-baseline gap-2 border-b border-white/[0.05] py-2.5 last:border-b-0 ${
              entry.kind === 'result' ? 'text-ink' : ''
            }`}
          >
            <span className="mono text-[9px] tabular-nums text-faint">{formatTime(entry.at)}</span>
            <span className={`micro-sm ${entry.kind === 'result' ? 'text-ink' : 'text-[#4B4B51]'}`}>
              {kindLabel[entry.kind]}
            </span>
            <span className={`text-[10px] leading-relaxed ${entry.kind === 'result' ? 'text-ink' : 'text-muted'}`}>
              {entry.text}
            </span>
          </li>
        ))}
      </ol>

      <div className="flex items-center justify-between gap-3 border-t border-white/[0.08] px-4 py-2.5 sm:px-5">
        <span className="micro-sm text-faint">LATEST FIRST</span>
        <span className="micro-sm text-faint">SIMULATED TIME</span>
      </div>
    </TechCard>
  )
}

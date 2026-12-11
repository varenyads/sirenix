import type { CameraType, WifiChannel, WifiRow } from '../types'
import { TechCard } from '../../components/Primitives'

function Sparkline({ values, active }: { values: number[]; active: boolean }) {
  const min = Math.min(...values)
  const max = Math.max(...values)
  const range = Math.max(1, max - min)
  const points = values
    .map((value, index) => {
      const x = 2 + (index / (values.length - 1)) * 72
      const y = 16 - ((value - min) / range) * 12
      return `${x.toFixed(1)},${y.toFixed(1)}`
    })
    .join(' ')
  const last = values[values.length - 1] ?? 0
  const lastY = 16 - ((last - min) / range) * 12

  return (
    <svg viewBox="0 0 78 20" className="h-[20px] w-[78px]" aria-hidden="true">
      <path d="M2 16h74" stroke="rgba(255,255,255,0.07)" strokeWidth="0.7" />
      <polyline
        points={points}
        fill="none"
        stroke={active ? '#E8E8EA' : 'rgba(232,232,234,0.28)'}
        strokeWidth={active ? '1.1' : '0.8'}
        vectorEffect="non-scaling-stroke"
      />
      <circle cx="74" cy={lastY} r={active ? '1.7' : '1.1'} fill={active ? '#E8E8EA' : 'rgba(232,232,234,0.4)'} />
    </svg>
  )
}

function Row({ row }: { row: WifiRow }) {
  return (
    <tr className={`${row.anomalous ? 'bg-white/[0.04]' : ''}`}>
      <td className="relative">
        {row.anomalous && <span className="absolute bottom-0 left-0 top-0 w-[2px] bg-ink" aria-hidden="true" />}
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <span className={`text-[11px] ${row.anomalous ? 'text-ink' : 'text-muted'}`}>{row.name}</span>
              {row.anomalous && <span className="micro-sm border border-white/20 px-1 py-0.5 text-ink">ANOM</span>}
            </div>
            <p className="mono mt-1 text-[8px] tracking-wide text-faint">{row.mac}</p>
            <p className="micro-sm mt-1 text-[#3E3E45]">{row.vendor}</p>
          </div>
        </div>
      </td>
      <td>
        <span className={`mono text-[10px] ${row.anomalous ? 'text-ink' : 'text-muted'}`}>{row.rssi}</span>
        <span className="ml-1 text-[8px] text-faint">dBm</span>
      </td>
      <td>
        <span className={`mono text-[10px] ${row.anomalous ? 'text-ink' : 'text-muted'}`}>{row.pps}</span>
      </td>
      <td>
        <div className="flex flex-col items-end gap-0.5">
          <Sparkline values={row.sparkline} active={row.anomalous} />
          <span className={`micro-sm ${row.anomalous ? 'text-muted' : 'text-[#3E3E45]'}`}>{row.note}</span>
        </div>
      </td>
    </tr>
  )
}

export function WifiPanel({ wifi, cameraType }: { wifi: WifiChannel; cameraType: CameraType }) {
  const hasAnomaly = wifi.anomaly
  return (
    <TechCard className="overflow-hidden">
      <div className="flex items-start justify-between gap-3 border-b border-white/[0.08] px-4 py-3.5 sm:px-5">
        <div>
          <p className="micro text-faint">CH 02 / NETWORK</p>
          <h3 className="sim-card-title mt-1.5">Wi-Fi traffic</h3>
        </div>
        <span className="flex items-center gap-2 border border-white/[0.1] px-2 py-1.5">
          <span className={`h-1.5 w-1.5 rounded-full ${hasAnomaly ? 'bg-ink status-dot' : 'border border-white/25'}`} />
          <span className="micro-sm text-muted">{hasAnomaly ? 'ANOMALY' : 'QUIET'}</span>
        </span>
      </div>

      <div className="px-4 pt-3 sm:px-5">
        <div className="flex items-center justify-between gap-3">
          <span className="sim-card-hint">PROMISCUOUS SCAN / 2.4 GHZ</span>
          <span className="mono text-[9px] text-faint">RSSI RISES WITH PROXIMITY</span>
        </div>
      </div>

      <div className="scroll-x mt-3">
        <table className="table-technical min-w-[430px] [&_td]:!py-3 [&_td]:!pl-3 [&_td]:!pr-3 [&_th]:!py-2 [&_th]:!pl-3 [&_th]:!pr-3">
          <caption className="sr-only">Simulated nearby Wi-Fi devices with RSSI and packets per second.</caption>
          <thead>
            <tr>
              <th scope="col">MAC / VENDOR</th>
              <th scope="col">RSSI</th>
              <th scope="col">PKTS/S</th>
              <th scope="col" className="text-right">STREAM</th>
            </tr>
          </thead>
          <tbody>
            {wifi.rows.map((row) => (
              <Row key={row.id} row={row} />
            ))}
          </tbody>
        </table>
      </div>

      <div className="px-4 pb-4 pt-3 sm:px-5">
        <div className="flex items-end justify-between gap-4 border-t border-white/[0.08] pt-3">
          <div>
            <span className="micro-sm text-faint">NETWORK RISK</span>
            <div className="mt-2 flex items-center gap-3">
              <div className="h-[2px] w-24 bg-white/[0.07]">
                <div className="h-full bg-[#AEADB1] transition-all duration-300" style={{ width: `${wifi.risk}%` }} />
              </div>
              <span className="mono text-[10px] text-ink">{Math.round(wifi.risk)}</span>
            </div>
          </div>
          <span className="micro-sm text-right text-faint">{wifi.status}</span>
        </div>

        {cameraType !== 'wifi' && (
          <p className="mt-3 border-l border-white/20 pl-3 text-[10px] leading-relaxed text-faint">
            Local recording has no network signature. The optical channel is the only method that can
            catch this camera type.
          </p>
        )}
      </div>
    </TechCard>
  )
}

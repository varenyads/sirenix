import type { CSSProperties } from 'react'
import { TechCard } from '../../components/Primitives'
import { CAMERA_PROFILES } from '../engine'
import type {
  CameraType,
  ChannelScore,
  FusionWeights,
  LightingMode,
} from '../types'

const profileOrder: CameraType[] = ['wifi', 'local', 'ir']

function WeightSlider({
  label,
  value,
  activeValue,
  disabled = false,
  onChange,
}: {
  label: string
  value: number
  activeValue: number
  disabled?: boolean
  onChange: (value: number) => void
}) {
  return (
    <div className={disabled ? 'opacity-45' : ''}>
      <div className="flex items-center justify-between">
        <label className="micro-sm text-faint" htmlFor={`weight-${label.toLowerCase()}`}>
          {label}
        </label>
        <div className="flex items-baseline gap-2">
          {!disabled && activeValue !== value && <span className="micro-sm text-[#3E3E45]">{activeValue.toFixed(0)}% ACTIVE</span>}
          <span className="mono text-[10px] text-ink">{value}%</span>
        </div>
      </div>
      <input
        id={`weight-${label.toLowerCase()}`}
        type="range"
        min={0}
        max={100}
        step={1}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(Number(event.target.value))}
        className="range-control mt-1.5 disabled:cursor-not-allowed"
        style={{ '--fill': `${value}%` } as CSSProperties}
        aria-label={`${label} weight`}
        aria-valuetext={`${value} percent`}
      />
    </div>
  )
}

export function ControlDeck({
  cameraType,
  lighting,
  rfInstalled,
  weights,
  channels,
  onCameraType,
  onLighting,
  onToggleRf,
  onWeightChange,
  onResetWeights,
}: {
  cameraType: CameraType
  lighting: LightingMode
  rfInstalled: boolean
  weights: FusionWeights
  channels: ChannelScore[]
  onCameraType: (type: CameraType) => void
  onLighting: (mode: LightingMode) => void
  onToggleRf: () => void
  onWeightChange: (channel: 'lens' | 'wifi' | 'rf', value: number) => void
  onResetWeights: () => void
}) {
  const profile = CAMERA_PROFILES[cameraType]
  const normalized = (id: 'lens' | 'wifi' | 'rf') =>
    channels.find((channel) => channel.id === id)?.normalizedWeight ?? 0
  const total = weights.lens + weights.wifi + weights.rf

  return (
    <TechCard className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] px-4 py-3.5 sm:px-5">
        <div>
          <p className="micro text-faint">SWEEP SETUP / PARAMETERS</p>
          <h3 className="sim-card-title mt-1.5">Environment + fusion</h3>
        </div>
        <span className="chip">
          <span className="h-1 w-1 rounded-full bg-white/50" />
          Auto-normalised
        </span>
      </div>

      <div className="grid md:grid-cols-2">
        <div className="border-b border-white/[0.08] p-4 sm:p-5 md:border-b-0 md:border-r">
          <div className="flex items-center justify-between gap-3">
            <span className="micro-sm text-faint">CAMERA PROFILE</span>
            <span className="mono text-[9px] text-faint">{profile.wifi ? 'RADIO' : 'NO RADIO'}</span>
          </div>
          <div className="seg mt-2 grid w-full grid-cols-3">
            {profileOrder.map((type) => (
              <button key={type} type="button" aria-pressed={cameraType === type} onClick={() => onCameraType(type)}>
                {CAMERA_PROFILES[type].short}
              </button>
            ))}
          </div>
          <p className="pretty mt-3 min-h-[34px] text-[11px] leading-relaxed text-faint">{profile.description}</p>

          {!profile.wifi && (
            <div className="mt-3 border border-dashed border-white/[0.14] px-3 py-2.5">
              <span className="micro-sm text-ink">ONLY OPTICAL CAN SEE THIS CAMERA</span>
              <p className="mt-1.5 text-[10px] leading-relaxed text-faint">
                Wi-Fi and RF contribute no camera evidence for this profile.
              </p>
            </div>
          )}

          <div className="mt-5 grid gap-4 border-t border-white/[0.08] pt-4">
            <div>
              <div className="flex items-center justify-between gap-3">
                <span className="micro-sm text-faint">ROOM LIGHTING</span>
                <span className="micro-sm text-faint">{lighting === 'dim' ? 'BEST FOR OPTICS' : 'HIGH AMBIENT'}</span>
              </div>
              <div className="seg mt-2 grid w-full grid-cols-2">
                <button type="button" aria-pressed={lighting === 'dim'} onClick={() => onLighting('dim')}>
                  DIM
                </button>
                <button type="button" aria-pressed={lighting === 'bright'} onClick={() => onLighting('bright')}>
                  BRIGHT
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 border-t border-white/[0.08] pt-4">
              <div>
                <span className="micro-sm text-faint">RF MODULE</span>
                <p className="mt-1.5 text-[10px] text-faint">Optional AD8317 path · approx. ₹1,500–2,500</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={rfInstalled}
                aria-label="RF module installed"
                onClick={onToggleRf}
                className="flex shrink-0 items-center gap-2"
              >
                <span className={`micro-sm ${rfInstalled ? 'text-ink' : 'text-faint'}`}>
                  {rfInstalled ? 'INSTALLED' : 'OFF'}
                </span>
                <span className={`relative h-[18px] w-[32px] border transition-colors ${rfInstalled ? 'border-white/40 bg-white/[0.12]' : 'border-white/15 bg-white/[0.03]'}`}>
                  <span
                    className={`absolute top-[3px] h-[10px] w-[10px] transition-all duration-200 ${
                      rfInstalled ? 'left-[17px] bg-ink' : 'left-[3px] bg-[#5C5C63]'
                    }`}
                  />
                </span>
              </button>
            </div>
          </div>
        </div>

        <div className="p-4 sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <span className="micro-sm text-faint">FUSION WEIGHTS</span>
            <button type="button" onClick={onResetWeights} className="micro-sm text-faint transition-colors hover:text-ink">
              RESET 40 / 35 / 25
            </button>
          </div>
          <div className="mt-4 space-y-4">
            <WeightSlider
              label="LENS"
              value={weights.lens}
              activeValue={normalized('lens')}
              onChange={(value) => onWeightChange('lens', value)}
            />
            <WeightSlider
              label="WI-FI"
              value={weights.wifi}
              activeValue={normalized('wifi')}
              onChange={(value) => onWeightChange('wifi', value)}
            />
            <WeightSlider
              label="RF"
              value={weights.rf}
              activeValue={normalized('rf')}
              disabled={!rfInstalled}
              onChange={(value) => onWeightChange('rf', value)}
            />
          </div>
          <div className="mt-5 flex items-center justify-between border-t border-white/[0.08] pt-4">
            <span className="micro-sm text-faint">CURRENT TOTAL</span>
            <span className="mono text-[10px] text-ink">Σ {total}%</span>
          </div>
          <p className="mt-3 text-[10px] leading-relaxed text-faint">
            Moving one slider redistributes the other two so the total stays at 100%. If RF is absent, the
            fused score normalises across the two active channels instead of counting a zero.
          </p>
          <div className="mt-4 grid grid-cols-3 gap-2 border-t border-white/[0.08] pt-4">
            {channels.map((channel) => (
              <div key={channel.id}>
                <span className="micro-sm text-faint">{channel.label}</span>
                <p className={`mono mt-1 text-[10px] ${channel.available ? 'text-ink' : 'text-[#3E3E45]'}`}>
                  {channel.available ? `${channel.normalizedWeight.toFixed(0)}%` : 'OFF'}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </TechCard>
  )
}

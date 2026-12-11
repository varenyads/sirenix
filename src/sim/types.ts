export type Point = { x: number; y: number }

export type Rect = { x: number; y: number; w: number; h: number }

export type CameraType = 'wifi' | 'local' | 'ir'
export type LightingMode = 'dim' | 'bright'
export type RiskState = 'SAFE' | 'SUSPICIOUS' | 'HIGH RISK'
export type ChannelId = 'lens' | 'wifi' | 'rf'

export type FusionWeights = Record<ChannelId, number>

export type CameraSpot = {
  id: string
  label: string
  detail: string
  position: Point
  facingDeg: number
  fovDeg: number
  heightM: number
  lensGain: number
}

export type Furniture = {
  id: string
  label: string
  rect: Rect
  heightM: number
  blocker: boolean
}

export type LensChannel = {
  available: true
  active: boolean
  signal: number
  peak: number
  threshold: number
  noise: number
  detected: boolean
  inCone: boolean
  inRange: boolean
  hasLineOfSight: boolean
  bearing: number
  angleDeg: number
  distanceM: number
  status: string
  risk: number
}

export type WifiRow = {
  id: string
  name: string
  vendor: string
  mac: string
  rssi: number
  pps: number
  sparkline: number[]
  isCamera: boolean
  anomalous: boolean
  note: string
}

export type WifiChannel = {
  available: true
  active: boolean
  risk: number
  anomaly: boolean
  cameraPps: number | null
  cameraRssi: number | null
  rows: WifiRow[]
  status: string
}

export type RfChannel = {
  installed: boolean
  available: boolean
  active: boolean
  risk: number
  noiseFloorDbm: number
  peakDbm: number
  carrierGhz: number
  hasCarrier: boolean
  status: string
}

export type ChannelScore = {
  id: ChannelId
  label: string
  risk: number
  available: boolean
  weight: number
  normalizedWeight: number
}

export type FusedScore = {
  score: number
  state: RiskState
  channels: ChannelScore[]
  activeWeightTotal: number
  warm: number
  evidenceChannels: number
}

export type SimulationSnapshot = {
  device: Point
  distanceM: number
  lens: LensChannel
  wifi: WifiChannel
  rf: RfChannel
  fused: FusedScore
}

export type SimLogKind = 'optical' | 'wifi' | 'rf' | 'system' | 'result'

export type SimLogEntry = {
  id: number
  at: number
  text: string
  kind: SimLogKind
}

export type SweepResult = {
  distanceErrorM: number
  elapsedSeconds: number
  score: number
  state: RiskState
  cameraSpot: CameraSpot
  cameraType: CameraType
  seed: number
}

export type TelemetryParams = {
  device: Point
  cameraSpot: CameraSpot
  cameraType: CameraType
  lighting: LightingMode
  rfInstalled: boolean
  weights: FusionWeights
  tick: number
  seed: number
}

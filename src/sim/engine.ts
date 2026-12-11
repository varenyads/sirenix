import {
  DETECTOR_HEIGHT_M,
  BLOCKERS,
  CAMERA_SPOTS,
  METERS_PER_UNIT,
} from './scene'
import {
  clamp,
  distanceMeters,
  hasLineOfSight,
  signedBearing,
} from './geometry'
import type {
  CameraSpot,
  CameraType,
  FusionWeights,
  RiskState,
  SimulationSnapshot,
  TelemetryParams,
  WifiRow,
} from './types'

export const LENS_THRESHOLD = 34
export const RISK_SUSPICIOUS = 35
export const RISK_HIGH = 68

export const CAMERA_PROFILES: Record<
  CameraType,
  {
    label: string
    short: string
    description: string
    wifi: boolean
    rf: boolean
    lensGain: number
  }
> = {
  wifi: {
    label: 'Wi-Fi camera',
    short: 'WI-FI',
    description: 'Transmits video over 2.4 GHz. Optical, network and RF channels can contribute.',
    wifi: true,
    rf: true,
    lensGain: 0.96,
  },
  local: {
    label: 'Local SD camera',
    short: 'LOCAL SD',
    description: 'Records locally with no radio signature. Only the optical channel can catch it.',
    wifi: false,
    rf: false,
    lensGain: 1,
  },
  ir: {
    label: 'IR night-vision',
    short: 'IR NIGHT',
    description: 'Local night-vision recording. Lens glint is strongest in dim light; no radio signature.',
    wifi: false,
    rf: false,
    lensGain: 1.12,
  },
}

const LIGHT_PROFILES = {
  dim: { gain: 1, maxRangeM: 6.4, label: 'DIM' },
  bright: { gain: 0.56, maxRangeM: 2.3, label: 'BRIGHT' },
} as const

function noiseWave(tick: number, seed: number, phase: number) {
  return (
    Math.sin(tick * 0.53 + seed * 0.013 + phase) * 0.62 +
    Math.sin(tick * 1.31 + seed * 0.021 + phase * 2.4) * 0.28 +
    Math.sin(tick * 0.17 + phase * 4.1) * 0.1
  )
}

export function mulberry32(seed: number) {
  let value = seed >>> 0
  return function next() {
    value += 0x6d2b79f5
    let t = value
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function pickCameraSpot(seed: number): CameraSpot {
  const random = mulberry32(seed * 7919 + 13)()
  const index = Math.floor(random * CAMERA_SPOTS.length) % CAMERA_SPOTS.length
  return CAMERA_SPOTS[index] ?? CAMERA_SPOTS[0]
}

export function makeSparkline(base: number, variance: number, phase: number, tick: number) {
  return Array.from({ length: 14 }, (_, index) => {
    const wave =
      Math.sin((tick + index * 1.72) * 0.31 + phase) * 0.62 +
      Math.sin((tick * 0.71 + index) * 0.19 + phase * 1.9) * 0.38
    return Math.max(0, base * (1 + wave * variance))
  })
}

function decoyRow(
  data: {
    id: string
    name: string
    vendor: string
    mac: string
    baseRssi: number
    basePps: number
    variance: number
    phase: number
  },
  tick: number,
  seed: number,
): WifiRow {
  const jitter = noiseWave(tick, seed, data.phase)
  const rssi = Math.round(clamp(data.baseRssi + jitter * 2.2, -94, -25))
  const pps = Math.max(1, Math.round(data.basePps + jitter * data.basePps * data.variance))
  return {
    id: data.id,
    name: data.name,
    vendor: data.vendor,
    mac: data.mac,
    rssi,
    pps,
    sparkline: makeSparkline(pps, data.variance, data.phase, tick),
    isCamera: false,
    anomalous: false,
    note: data.phase > 0 ? 'BURSTY' : 'AMBIENT',
  }
}

export function computeTelemetry(params: TelemetryParams): SimulationSnapshot {
  const { device, cameraSpot, cameraType, lighting, rfInstalled, weights, tick, seed } = params
  const profile = CAMERA_PROFILES[cameraType]
  const light = LIGHT_PROFILES[lighting]
  const distanceM = distanceMeters(device, cameraSpot.position)
  const proximity = clamp(1 - distanceM / 8.2, 0.03, 1)

  /* ---------- optical ---------- */
  const bearing = signedBearing(cameraSpot.position, device, cameraSpot.facingDeg)
  const halfFov = cameraSpot.fovDeg / 2
  const angleDeg = Math.abs(bearing)
  const inRange = distanceM <= light.maxRangeM
  const inCone = angleDeg <= halfFov
  const lineOfSight = hasLineOfSight(
    cameraSpot.position,
    device,
    BLOCKERS,
    cameraSpot.heightM,
    DETECTOR_HEIGHT_M,
  )

  const distanceFactor = inRange
    ? 1 - 0.7 * Math.pow(clamp(distanceM / light.maxRangeM, 0, 1), 1.25)
    : 0
  const angleFactor = inCone ? 1 - 0.72 * Math.pow(angleDeg / halfFov, 1.35) : 0
  const rawSignal =
    inRange && inCone && lineOfSight
      ? 100 * distanceFactor * angleFactor * light.gain * cameraSpot.lensGain * profile.lensGain
      : 0
  const sensorNoise = 2.1 + Math.abs(noiseWave(tick, seed, 1.7)) * 1.8
  const peak = Math.round(clamp(rawSignal + sensorNoise * 0.55, 0, 100))
  const detected = inRange && inCone && lineOfSight && peak >= LENS_THRESHOLD

  let lensStatus = 'NO CANDIDATE'
  if (detected) lensStatus = 'GLINT LOCKED'
  else if (!inRange) lensStatus = 'OUT OF RANGE'
  else if (!inCone) lensStatus = 'OUT OF CONE'
  else if (!lineOfSight) lensStatus = 'LINE OF SIGHT BLOCKED'
  else if (lighting === 'bright') lensStatus = 'AMBIENT HIGH'
  else lensStatus = 'BELOW THRESHOLD'

  const lensRisk = detected
    ? clamp(peak, LENS_THRESHOLD, 100)
    : clamp(rawSignal * 0.33, 0, 30)

  /* ---------- network ---------- */
  const rssiJitter = noiseWave(tick, seed, 3.3) * 1.7
  const cameraRssi = Math.round(
    clamp(-34 - 25 * Math.log10(Math.max(distanceM, 0.45)) + rssiJitter, -92, -26),
  )
  const cameraPps = Math.round(276 + noiseWave(tick, seed, 4.4) * 9)
  const wifiPresent = profile.wifi

  const decoys: WifiRow[] = [
    decoyRow(
      {
        id: 'phone',
        name: 'Phone',
        vendor: 'Apple',
        mac: 'A4:83:E7:C2:11:9F',
        baseRssi: -52,
        basePps: 18,
        variance: 0.32,
        phase: 0.6,
      },
      tick,
      seed,
    ),
    decoyRow(
      {
        id: 'router',
        name: 'Router',
        vendor: 'TP-Link',
        mac: 'B4:0F:3B:71:2C:08',
        baseRssi: -37,
        basePps: 118,
        variance: 0.2,
        phase: 2.1,
      },
      tick,
      seed,
    ),
    ...(wifiPresent
      ? [
          {
            id: 'unknown',
            name: 'Unknown device',
            vendor: 'Espressif',
            mac: '80:64:6F:2A:9C:11',
            rssi: cameraRssi,
            pps: cameraPps,
            sparkline: makeSparkline(cameraPps, 0.018, 5.2, tick),
            isCamera: true,
            anomalous: true,
            note: 'CONSTANT STREAM',
          } satisfies WifiRow,
        ]
      : []),
    decoyRow(
      {
        id: 'laptop',
        name: 'Laptop',
        vendor: 'Intel',
        mac: '3C:52:82:6D:40:AA',
        baseRssi: -59,
        basePps: 46,
        variance: 0.42,
        phase: 1.4,
      },
      tick,
      seed,
    ),
    decoyRow(
      {
        id: 'tv',
        name: 'Smart TV',
        vendor: 'Samsung',
        mac: '7C:64:56:19:8B:2D',
        baseRssi: -46,
        basePps: 92,
        variance: 0.26,
        phase: 3.2,
      },
      tick,
      seed,
    ),
  ]

  const wifiRisk = wifiPresent ? clamp(54 + 40 * proximity + noiseWave(tick, seed, 7.1) * 2, 0, 99) : 0
  const wifiStatus = wifiPresent ? 'CONSTANT STREAM DETECTED' : 'NO CAMERA-LIKE STREAM'

  /* ---------- RF ---------- */
  const hasCarrier = profile.rf
  const rfNoiseFloor = -99 + noiseWave(tick, seed, 8.3) * 0.8
  const carrierBase = hasCarrier ? -96 + 48 * Math.pow(proximity, 0.85) : rfNoiseFloor + 1
  const rfPeak = clamp(carrierBase + noiseWave(tick, seed, 9.2) * 0.9, -110, -30)
  const rfRisk =
    rfInstalled && hasCarrier
      ? clamp(44 + 49 * proximity + noiseWave(tick, seed, 10.2) * 1.4, 0, 97)
      : 0
  const rfStatus = !rfInstalled
    ? 'MODULE NOT INSTALLED'
    : !hasCarrier
      ? 'NO CAMERA CARRIER'
      : 'CARRIER ABOVE FLOOR'
  const carrierGhz = 2.416 + ((seed % 9) - 4) * 0.0012

  /* ---------- fusion ---------- */
  const channelList = [
    { id: 'lens' as const, label: 'LENS', risk: lensRisk },
    { id: 'wifi' as const, label: 'WI-FI', risk: wifiRisk },
    { id: 'rf' as const, label: 'RF', risk: rfInstalled ? rfRisk : 0 },
  ]
  const availableChannels = channelList.filter((channel) => channel.id !== 'rf' || rfInstalled)
  const activeWeightTotal = availableChannels.reduce(
    (sum, channel) => sum + weights[channel.id],
    0,
  )
  const channels = channelList.map((channel) => {
    const available = channel.id !== 'rf' || rfInstalled
    const rawWeight = weights[channel.id]
    return {
      ...channel,
      available,
      weight: rawWeight,
      normalizedWeight: available && activeWeightTotal > 0 ? (rawWeight / activeWeightTotal) * 100 : 0,
    }
  })
  const score = clamp(
    channels.reduce((sum, channel) => sum + (channel.available ? channel.risk * channel.normalizedWeight : 0), 0) / 100,
    0,
    100,
  )
  const state: RiskState = score >= RISK_HIGH ? 'HIGH RISK' : score >= RISK_SUSPICIOUS ? 'SUSPICIOUS' : 'SAFE'

  const warmCandidates = [
    wifiPresent ? proximity * 100 : 0,
    rfInstalled && hasCarrier ? proximity * 100 : 0,
    inRange && inCone && lineOfSight ? rawSignal : 0,
  ]
  const warm = clamp(Math.max(...warmCandidates) + noiseWave(tick, seed, 12.4) * 1.1, 0, 100)
  const evidenceChannels =
    (detected ? 1 : 0) + (wifiPresent ? 1 : 0) + (rfInstalled && hasCarrier ? 1 : 0)

  return {
    device,
    distanceM,
    lens: {
      available: true,
      active: true,
      signal: Math.round(rawSignal),
      peak,
      threshold: LENS_THRESHOLD,
      noise: Math.round(sensorNoise * 10) / 10,
      detected,
      inCone,
      inRange,
      hasLineOfSight: lineOfSight,
      bearing: clamp(bearing / halfFov, -1.2, 1.2),
      angleDeg,
      distanceM,
      status: lensStatus,
      risk: lensRisk,
    },
    wifi: {
      available: true,
      active: true,
      risk: wifiRisk,
      anomaly: wifiPresent,
      cameraPps: wifiPresent ? cameraPps : null,
      cameraRssi: wifiPresent ? cameraRssi : null,
      rows: decoys,
      status: wifiStatus,
    },
    rf: {
      installed: rfInstalled,
      available: rfInstalled,
      active: rfInstalled,
      risk: rfRisk,
      noiseFloorDbm: rfNoiseFloor,
      peakDbm: rfPeak,
      carrierGhz,
      hasCarrier,
      status: rfStatus,
    },
    fused: {
      score: Math.round(score),
      state,
      channels,
      activeWeightTotal,
      warm,
      evidenceChannels,
    },
  }
}

export function cameraDistanceMeters(device: { x: number; y: number }, spot: CameraSpot) {
  return Math.hypot(device.x - spot.position.x, device.y - spot.position.y) * METERS_PER_UNIT
}

export function formatTime(totalSeconds: number) {
  const safe = Math.max(0, Math.floor(totalSeconds))
  const minutes = Math.floor(safe / 60)
  const seconds = safe % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

export function normalizeWeights(weights: FusionWeights, rfInstalled: boolean) {
  const active = { lens: weights.lens, wifi: weights.wifi, rf: rfInstalled ? weights.rf : 0 }
  const sum = active.lens + active.wifi + active.rf
  if (sum <= 0) return { lens: 50, wifi: 50, rf: 0 }
  return {
    lens: (active.lens / sum) * 100,
    wifi: (active.wifi / sum) * 100,
    rf: (active.rf / sum) * 100,
  }
}

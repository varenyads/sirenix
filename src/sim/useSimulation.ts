import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useRafLoop } from '../lib/useRafLoop'
import { clamp } from './geometry'
import {
  CAMERA_PROFILES,
  computeTelemetry,
  pickCameraSpot,
} from './engine'
import {
  DEFAULT_WEIGHTS,
  INITIAL_SEED,
  ROOM,
  START_POSITION,
} from './scene'
import type {
  CameraType,
  ChannelId,
  FusionWeights,
  LightingMode,
  Point,
  RiskState,
  SimLogEntry,
  SimLogKind,
  SweepResult,
} from './types'

function clampPoint(point: Point): Point {
  return {
    x: clamp(point.x, ROOM.x + 22, ROOM.x + ROOM.w - 22),
    y: clamp(point.y, ROOM.y + 22, ROOM.y + ROOM.h - 22),
  }
}

function initialLogs(seed: number, rfInstalled: boolean): SimLogEntry[] {
  return [
    { id: 1, at: 0, text: 'Sweep initialised', kind: 'system' },
    { id: 2, at: 0, text: `Seed ${String(seed).padStart(4, '0')} locked`, kind: 'system' },
    {
      id: 3,
      at: 0,
      text: rfInstalled ? 'RF module online' : 'RF module absent — two-channel fusion',
      kind: 'rf',
    },
  ]
}

function rebalanceWeights(current: FusionWeights, channel: ChannelId, rawValue: number): FusionWeights {
  const value = clamp(Math.round(rawValue), 0, 100)
  const otherKeys = (['lens', 'wifi', 'rf'] as ChannelId[]).filter((key) => key !== channel)
  const remaining = 100 - value
  const first = otherKeys[0]!
  const second = otherKeys[1]!
  const otherTotal = current[first] + current[second]

  if (remaining <= 0) {
    return { ...current, [channel]: 100, [first]: 0, [second]: 0 }
  }

  if (otherTotal <= 0) {
    const firstValue = Math.ceil(remaining / 2)
    return { ...current, [channel]: value, [first]: firstValue, [second]: remaining - firstValue }
  }

  const firstValue = clamp(Math.round((current[first] / otherTotal) * remaining), 0, remaining)
  return {
    ...current,
    [channel]: value,
    [first]: firstValue,
    [second]: remaining - firstValue,
  }
}

export function useSimulation(active: boolean) {
  const [seed, setSeed] = useState(INITIAL_SEED)
  const [device, setDevice] = useState<Point>(START_POSITION)
  const [cameraType, setCameraTypeState] = useState<CameraType>('wifi')
  const [lighting, setLightingState] = useState<LightingMode>('dim')
  const [rfInstalled, setRfInstalled] = useState(true)
  const [weights, setWeights] = useState<FusionWeights>(DEFAULT_WEIGHTS)
  const [tick, setTick] = useState(0)
  const [elapsed, setElapsed] = useState(0)
  const [started, setStarted] = useState(false)
  const [result, setResult] = useState<SweepResult | null>(null)
  const [logs, setLogs] = useState<SimLogEntry[]>(() => initialLogs(INITIAL_SEED, true))

  const cameraSpot = useMemo(() => pickCameraSpot(seed), [seed])
  const resultRef = useRef<SweepResult | null>(null)
  const startedAtRef = useRef<number | null>(null)
  const elapsedRef = useRef(0)
  const accumulatorRef = useRef(0)
  const logIdRef = useRef(10)
  const previousLensRef = useRef(false)
  const previousRiskStateRef = useRef<RiskState>('SAFE')
  const lastLensLogRef = useRef(-10)
  const lastRiskLogRef = useRef(-10)
  const anomalyLoggedRef = useRef(false)
  const rfCarrierLoggedRef = useRef(false)

  const snapshot = useMemo(
    () =>
      computeTelemetry({
        device,
        cameraSpot,
        cameraType,
        lighting,
        rfInstalled,
        weights,
        tick,
        seed,
      }),
    [device, cameraSpot, cameraType, lighting, rfInstalled, weights, tick, seed],
  )

  useRafLoop((_elapsed, delta) => {
    accumulatorRef.current += delta
    if (accumulatorRef.current < 0.1) return
    accumulatorRef.current = 0
    setTick((current) => current + 1)
    if (startedAtRef.current !== null && !resultRef.current) {
      const nextElapsed = (performance.now() - startedAtRef.current) / 1000
      elapsedRef.current = nextElapsed
      setElapsed(nextElapsed)
    }
  }, active)

  const pushLog = useCallback((text: string, kind: SimLogKind, at?: number) => {
    const entry: SimLogEntry = {
      id: ++logIdRef.current,
      at: at ?? elapsedRef.current,
      text,
      kind,
    }
    setLogs((current) => [entry, ...current].slice(0, 28))
  }, [])

  const beginIfNeeded = useCallback(() => {
    if (startedAtRef.current !== null || resultRef.current) return
    startedAtRef.current = performance.now()
    setStarted(true)
  }, [])

  const moveDevice = useCallback(
    (point: Point) => {
      if (resultRef.current) return
      beginIfNeeded()
      setDevice(clampPoint(point))
    },
    [beginIfNeeded],
  )

  const nudgeDevice = useCallback(
    (dx: number, dy: number) => {
      if (resultRef.current) return
      beginIfNeeded()
      setDevice((current) => clampPoint({ x: current.x + dx, y: current.y + dy }))
    },
    [beginIfNeeded],
  )

  const setCameraType = useCallback(
    (next: CameraType) => {
      setCameraTypeState(next)
      if (next === 'wifi') {
        anomalyLoggedRef.current = false
        rfCarrierLoggedRef.current = false
      }
      pushLog(`Profile changed / ${CAMERA_PROFILES[next].label}`, 'system')
    },
    [pushLog],
  )

  const setLighting = useCallback(
    (next: LightingMode) => {
      setLightingState(next)
      pushLog(`Room lighting / ${next.toUpperCase()}`, 'optical')
    },
    [pushLog],
  )

  const toggleRf = useCallback(() => {
    setRfInstalled((current) => {
      const next = !current
      pushLog(next ? 'RF module installed' : 'RF module removed / re-normalising', 'rf')
      if (next) rfCarrierLoggedRef.current = false
      return next
    })
  }, [pushLog])

  const updateWeight = useCallback((channel: ChannelId, value: number) => {
    setWeights((current) => rebalanceWeights(current, channel, value))
  }, [])

  const resetWeights = useCallback(() => setWeights(DEFAULT_WEIGHTS), [])

  const newSweep = useCallback(() => {
    let nextSeed = Math.floor(Math.random() * 9000) + 1000
    let attempts = 0
    while ((pickCameraSpot(nextSeed).id === cameraSpot.id || nextSeed === seed) && attempts < 20) {
      nextSeed = Math.floor(Math.random() * 9000) + 1000
      attempts += 1
    }

    setSeed(nextSeed)
    setDevice(START_POSITION)
    setTick(0)
    setElapsed(0)
    setStarted(false)
    setResult(null)
    resultRef.current = null
    startedAtRef.current = null
    elapsedRef.current = 0
    accumulatorRef.current = 0
    previousLensRef.current = false
    previousRiskStateRef.current = 'SAFE'
    anomalyLoggedRef.current = false
    rfCarrierLoggedRef.current = false
    lastLensLogRef.current = -10
    lastRiskLogRef.current = -10
    logIdRef.current = 10
    setLogs(initialLogs(nextSeed, rfInstalled))
  }, [cameraSpot.id, rfInstalled, seed])

  const markLocation = useCallback(() => {
    if (resultRef.current) return
    const finalElapsed =
      startedAtRef.current !== null ? (performance.now() - startedAtRef.current) / 1000 : elapsedRef.current
    const nextResult: SweepResult = {
      distanceErrorM: snapshot.distanceM,
      elapsedSeconds: finalElapsed,
      score: snapshot.fused.score,
      state: snapshot.fused.state,
      cameraSpot,
      cameraType,
      seed,
    }
    resultRef.current = nextResult
    setResult(nextResult)
    elapsedRef.current = finalElapsed
    setElapsed(finalElapsed)
    startedAtRef.current = null
    pushLog(`Location marked / ${snapshot.distanceM.toFixed(1)} m error`, 'result', finalElapsed)
  }, [cameraSpot, cameraType, pushLog, seed, snapshot.distanceM, snapshot.fused.score, snapshot.fused.state])

  useEffect(() => {
    if (!snapshot.wifi.anomaly || anomalyLoggedRef.current || resultRef.current) return
    anomalyLoggedRef.current = true
    pushLog('Anomalous MAC flagged / constant stream', 'wifi')
  }, [pushLog, snapshot.wifi.anomaly])

  useEffect(() => {
    if (!snapshot.lens.detected) {
      previousLensRef.current = false
      return
    }
    if (previousLensRef.current || resultRef.current) return
    previousLensRef.current = true
    if (elapsedRef.current - lastLensLogRef.current > 2.5) {
      lastLensLogRef.current = elapsedRef.current
      pushLog('Lens glint candidate', 'optical')
    }
  }, [pushLog, snapshot.lens.detected])

  useEffect(() => {
    if (snapshot.fused.state === previousRiskStateRef.current) return
    previousRiskStateRef.current = snapshot.fused.state
    if (resultRef.current) return
    if (elapsedRef.current - lastRiskLogRef.current < 2.5) return
    lastRiskLogRef.current = elapsedRef.current
    pushLog(`Risk state → ${snapshot.fused.state}`, 'system')
  }, [pushLog, snapshot.fused.state])

  useEffect(() => {
    if (resultRef.current || rfCarrierLoggedRef.current) return
    if (!snapshot.rf.installed || !snapshot.rf.hasCarrier || snapshot.rf.peakDbm < -82) return
    rfCarrierLoggedRef.current = true
    pushLog('RF carrier above noise floor', 'rf')
  }, [pushLog, snapshot.rf.hasCarrier, snapshot.rf.installed, snapshot.rf.peakDbm])

  return {
    seed,
    device,
    cameraType,
    lighting,
    rfInstalled,
    weights,
    snapshot,
    elapsed,
    started,
    result,
    logs,
    moveDevice,
    nudgeDevice,
    setCameraType,
    setLighting,
    toggleRf,
    updateWeight,
    resetWeights,
    newSweep,
    markLocation,
    startSeed: INITIAL_SEED,
  }
}

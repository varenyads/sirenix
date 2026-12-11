import { METERS_PER_UNIT } from './scene'
import type { Point, Rect } from './types'

export function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

export function distanceUnits(a: Point, b: Point) {
  return Math.hypot(a.x - b.x, a.y - b.y)
}

export function distanceMeters(a: Point, b: Point) {
  return distanceUnits(a, b) * METERS_PER_UNIT
}

export function angleOfVector(from: Point, to: Point) {
  return (Math.atan2(to.y - from.y, to.x - from.x) * 180) / Math.PI
}

export function signedAngleDifference(target: number, source: number) {
  let diff = ((target - source + 540) % 360) - 180
  if (diff < -180) diff += 360
  return diff
}

export function pointInRect(point: Point, rect: Rect) {
  return (
    point.x >= rect.x &&
    point.x <= rect.x + rect.w &&
    point.y >= rect.y &&
    point.y <= rect.y + rect.h
  )
}

/**
 * Returns the normalized entry point (0–1) of segment a→b into a rectangle,
 * or null when the segment does not cross the rectangle.
 */
export function segmentRectEntryT(a: Point, b: Point, rect: Rect): number | null {
  const dx = b.x - a.x
  const dy = b.y - a.y
  let tMin = 0
  let tMax = 1

  const boundaries = [
    { p: -dx, q: a.x - rect.x },
    { p: dx, q: rect.x + rect.w - a.x },
    { p: -dy, q: a.y - rect.y },
    { p: dy, q: rect.y + rect.h - a.y },
  ]

  for (const { p, q } of boundaries) {
    if (Math.abs(p) < 1e-9) {
      if (q < 0) return null
      continue
    }
    const r = q / p
    if (p < 0) {
      if (r > tMax) return null
      if (r > tMin) tMin = r
    } else {
      if (r < tMin) return null
      if (r < tMax) tMax = r
    }
  }

  if (tMin <= 0 || tMin >= 1) return null
  return tMin
}

/**
 * A faux-3D visibility check. Each blocker has a top height; the line between
 * camera and detector has its own height at the crossing point. This lets a
 * ceiling camera see over a bed while a low socket camera does not.
 */
export function hasLineOfSight(
  from: Point,
  to: Point,
  blockers: { rect: Rect; heightM: number }[],
  fromHeightM: number,
  toHeightM: number,
) {
  for (const blocker of blockers) {
    if (pointInRect(from, blocker.rect)) continue
    const t = segmentRectEntryT(from, to, blocker.rect)
    if (t === null) continue
    const heightAtCrossing = fromHeightM + (toHeightM - fromHeightM) * t
    if (heightAtCrossing < blocker.heightM) return false
  }
  return true
}

export function signedBearing(from: Point, to: Point, facingDeg: number) {
  return signedAngleDifference(angleOfVector(from, to), facingDeg)
}

import type { CameraSpot, Furniture, Point, Rect } from './types'

export const VIEW_W = 1000
export const VIEW_H = 700
export const METERS_PER_UNIT = 0.0075
export const DETECTOR_HEIGHT_M = 1.15

/** Interior wall opening: x 30–970, y 40–660. */
export const ROOM: Rect = { x: 30, y: 40, w: 940, h: 620 }

export const START_POSITION: Point = { x: 500, y: 588 }
export const INITIAL_SEED = 417
export const DEFAULT_WEIGHTS = { lens: 40, wifi: 35, rf: 25 }

export const FURNITURE: Furniture[] = [
  {
    id: 'bed',
    label: 'BED',
    rect: { x: 110, y: 296, w: 336, h: 264 },
    heightM: 0.55,
    blocker: true,
  },
  {
    id: 'nightstand',
    label: 'NIGHTSTAND',
    rect: { x: 462, y: 296, w: 98, h: 74 },
    heightM: 0.55,
    blocker: true,
  },
  {
    id: 'desk',
    label: 'DESK',
    rect: { x: 604, y: 282, w: 296, h: 94 },
    heightM: 0.76,
    blocker: true,
  },
  {
    id: 'chair',
    label: 'CHAIR',
    rect: { x: 706, y: 400, w: 64, h: 60 },
    heightM: 0.9,
    blocker: false,
  },
  {
    id: 'wardrobe',
    label: 'WARDROBE',
    rect: { x: 858, y: 112, w: 92, h: 282 },
    heightM: 2.05,
    blocker: true,
  },
  {
    id: 'tv-console',
    label: 'TV UNIT',
    rect: { x: 548, y: 86, w: 254, h: 42 },
    heightM: 0.45,
    blocker: false,
  },
]

export const BLOCKERS = FURNITURE.filter((item) => item.blocker)

/**
 * Five credible places an inexpensive camera could be concealed.
 * The seed selects one; the UI never exposes which one until the sweep is marked.
 */
export const CAMERA_SPOTS: CameraSpot[] = [
  {
    id: 'smoke',
    label: 'Smoke detector',
    detail: 'Ceiling mount / lens angled across the room',
    position: { x: 500, y: 108 },
    facingDeg: 90,
    fovDeg: 88,
    heightM: 2.7,
    lensGain: 0.98,
  },
  {
    id: 'socket',
    label: 'Wall socket',
    detail: 'Low wall plate / horizontal view',
    position: { x: 52, y: 520 },
    facingDeg: 338,
    fovDeg: 82,
    heightM: 0.3,
    lensGain: 0.9,
  },
  {
    id: 'clock',
    label: 'Desk clock',
    detail: 'Desk height / facing the bed',
    position: { x: 746, y: 314 },
    facingDeg: 184,
    fovDeg: 80,
    heightM: 0.8,
    lensGain: 1,
  },
  {
    id: 'tv',
    label: 'TV bezel',
    detail: 'Mounted at the wall / down toward the bed',
    position: { x: 642, y: 96 },
    facingDeg: 84,
    fovDeg: 86,
    heightM: 1.55,
    lensGain: 1.02,
  },
  {
    id: 'wardrobe',
    label: 'Wardrobe shelf',
    detail: 'Shelf height / pointed into the room',
    position: { x: 872, y: 254 },
    facingDeg: 178,
    fovDeg: 78,
    heightM: 1.85,
    lensGain: 0.94,
  },
]

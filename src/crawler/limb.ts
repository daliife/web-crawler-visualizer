import { BODY_HALF_H, BODY_HALF_W, EYE_LOCAL_Y, LEG_L1, LEG_L2, LEG_L3 } from "./config"

export type Point = { x: number; y: number }

/** Four mounts on the left edge, four on the right (top → bottom on each side). */
const LEG_ROW_Y = [-16, -6, 5, 16] as const

const SHOULDER_LOCAL: { x: number; y: number }[] = [
  ...LEG_ROW_Y.map((y) => ({ x: -BODY_HALF_W, y })),
  ...LEG_ROW_Y.map((y) => ({ x: BODY_HALF_W, y })),
]

export function isLeftLegSlot(slotIndex: number): boolean {
  return slotIndex < 4
}

/** Heading of a spider facing down the page. Local +Y is the face. */
export const FACE_DOWN = Math.PI / 2

/** Body-local point to screen, with the face turned toward `heading`. */
export function toWorld(cx: number, cy: number, heading: number, lx: number, ly: number): Point {
  const r = heading - FACE_DOWN
  const c = Math.cos(r)
  const s = Math.sin(r)
  return { x: cx + lx * c - ly * s, y: cy + lx * s + ly * c }
}

export function shoulderAttach(cx: number, cy: number, slotIndex: number, heading = FACE_DOWN): Point {
  const local = SHOULDER_LOCAL[slotIndex % SHOULDER_LOCAL.length] ?? { x: 0, y: 0 }
  return toWorld(cx, cy, heading, local.x, local.y)
}

/** Eyes sit on the front end of the body. */
export function eyePoint(cx: number, cy: number, heading = FACE_DOWN): Point {
  return toWorld(cx, cy, heading, 0, EYE_LOCAL_Y)
}

/** Gaze line exits the body toward a target. */
export function bodyAttach(cx: number, cy: number, tx: number, ty: number): Point {
  return rectEdge(cx, cy, tx, ty, BODY_HALF_W, BODY_HALF_H)
}

/** Top-view bone lengths. The tibia and metatarsus share one span, split at the ankle. */
const FEMUR = LEG_L1
const SHIN = LEG_L2 + LEG_L3
/** Ankle spot along the knee→foot span, and how far it curls out so the leg reads as an arch. */
const ANKLE_AT = 0.6
const ANKLE_CURL = 0.12

/** Furthest a foot can sit from its shoulder, measured on the page. */
export function legReach(): number {
  return FEMUR + SHIN - 2
}

export function clampFootGoal(sx: number, sy: number, gx: number, gy: number): Point {
  const dx = gx - sx
  const dy = gy - sy
  const dist = Math.hypot(dx, dy) || 1
  const max = legReach() - 0.5
  if (dist <= max) return { x: gx, y: gy }
  return { x: sx + (dx / dist) * max, y: sy + (dy / dist) * max }
}

/**
 * Top-view bow per row, tail → head. Rear legs bow toward the tail, front legs toward the
 * head. Below 1 the knee stays short of crossing the body's midline or the next lane.
 */
const ROW_BOW = [-0.7, -0.6, 0.6, 0.7] as const

/** Signed bow for `solveLeg`: positive kinks the leg toward the head. */
export function legBow(attach: Point, footX: number, footY: number, heading: number, slotIndex: number): number {
  const nx = -(footY - attach.y)
  const ny = footX - attach.x
  const facing = nx * Math.cos(heading) + ny * Math.sin(heading) >= 0 ? 1 : -1
  return facing * (ROW_BOW[slotIndex % 4] ?? 0)
}

export type Limb = {
  start: Point
  knee: Point
  ankle: Point
  foot: Point
}

/**
 * Femur, tibia, metatarsus, seen from above. Bones keep their length, so a foot planted
 * short of full reach folds the knee out toward `bulgeSign`; |bulgeSign| below 1 tucks it in.
 * The ankle curls out past the knee→foot line, so the leg reads as an arch.
 */
export function solveLeg(
  sx: number,
  sy: number,
  fx: number,
  fy: number,
  fallbackX: number,
  fallbackY: number,
  bulgeSign: number,
): Limb {
  const reach = legReach()
  let ux = fx - sx
  let uy = fy - sy
  let d = Math.hypot(ux, uy)
  if (d < 1) {
    ux = fallbackX
    uy = fallbackY
    d = 0
  }
  const len = Math.hypot(ux, uy) || 1
  ux /= len
  uy /= len
  d = Math.max(reach * 0.55, Math.min(reach - 0.5, d))

  const side = bulgeSign >= 0 ? 1 : -1
  const along = (FEMUR * FEMUR - SHIN * SHIN + d * d) / (2 * d)
  const rise = Math.sqrt(Math.max(0, FEMUR * FEMUR - along * along)) * Math.abs(bulgeSign)
  const knee = {
    x: sx + ux * along - uy * rise * side,
    y: sy + uy * along + ux * rise * side,
  }
  const foot = { x: sx + ux * d, y: sy + uy * d }
  let kx = foot.x - knee.x
  let ky = foot.y - knee.y
  const shin = Math.hypot(kx, ky) || 1
  kx /= shin
  ky /= shin
  const awayFromShoulder = (knee.x - sx) * -ky + (knee.y - sy) * kx > 0 ? -1 : 1
  const curl = shin * ANKLE_CURL * awayFromShoulder
  const ankle = {
    x: knee.x + kx * shin * ANKLE_AT - ky * curl,
    y: knee.y + ky * shin * ANKLE_AT + kx * curl,
  }
  return { start: { x: sx, y: sy }, knee, ankle, foot }
}

function rectEdge(
  cx: number,
  cy: number,
  x: number,
  y: number,
  halfW: number,
  halfH: number,
): Point {
  const dx = x - cx
  const dy = y - cy
  if (Math.abs(dx) * halfH > Math.abs(dy) * halfW) {
    const scale = halfW / (Math.abs(dx) || 1)
    return { x: cx + dx * scale, y: cy + dy * scale }
  }
  const scale = halfH / (Math.abs(dy) || 1)
  return { x: cx + dx * scale, y: cy + dy * scale }
}

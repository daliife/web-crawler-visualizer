import { BODY_HALF_H, BODY_HALF_W, EYE_LOCAL_Y, LEG_L1, LEG_L2, LEG_L3 } from "./config"

export type Point = { x: number; y: number }

/** Four mounts on the left edge, four on the right (top → bottom on each side). */
const LEG_ROW_Y = [-13, -4, 5, 14] as const

const SHOULDER_LOCAL: { x: number; y: number }[] = [
  ...LEG_ROW_Y.map((y) => ({ x: -BODY_HALF_W, y })),
  ...LEG_ROW_Y.map((y) => ({ x: BODY_HALF_W, y })),
]

export function isLeftLegSlot(slotIndex: number): boolean {
  return slotIndex < 4
}

export function shoulderAttach(cx: number, cy: number, slotIndex: number): Point {
  const local = SHOULDER_LOCAL[slotIndex % SHOULDER_LOCAL.length] ?? { x: 0, y: 0 }
  return { x: cx + local.x, y: cy + local.y }
}

/** Eyes sit on the lower end of the body — the spider faces down the page. */
export function eyePoint(cx: number, cy: number): Point {
  return { x: cx, y: cy + EYE_LOCAL_Y }
}

/** Gaze line exits the body toward a target. */
export function bodyAttach(cx: number, cy: number, tx: number, ty: number): Point {
  return rectEdge(cx, cy, tx, ty, BODY_HALF_W, BODY_HALF_H)
}

export function legReach(): number {
  return LEG_L1 + LEG_L2 + LEG_L3
}

export function clampFootGoal(sx: number, sy: number, gx: number, gy: number): Point {
  const dx = gx - sx
  const dy = gy - sy
  const dist = Math.hypot(dx, dy) || 1
  const max = legReach() - 0.5
  if (dist <= max) return { x: gx, y: gy }
  return { x: sx + (dx / dist) * max, y: sy + (dy / dist) * max }
}

export type ThreeLinkLimb = {
  start: Point
  j1: Point
  j2: Point
  foot: Point
}

export function solveThreeLink(
  sx: number,
  sy: number,
  fx: number,
  fy: number,
  cx: number,
  cy: number,
): ThreeLinkLimb {
  const total = LEG_L1 + LEG_L2 + LEG_L3
  const start = { x: sx, y: sy }
  let foot = { x: fx, y: fy }
  let span = Math.hypot(foot.x - sx, foot.y - sy)
  if (span > total - 0.5) {
    const t = (total - 0.5) / (span || 1)
    foot = { x: sx + (foot.x - sx) * t, y: sy + (foot.y - sy) * t }
    span = total - 0.5
  }
  const minSpan = total * 0.82
  if (span < minSpan) {
    let dx = foot.x - sx
    let dy = foot.y - sy
    const outward = dx * (sx - cx) + dy * (sy - cy)
    if (outward <= 0) {
      dx = sx - cx
      dy = sy - cy
    }
    const dist = Math.hypot(dx, dy) || 1
    foot = { x: sx + (dx / dist) * minSpan, y: sy + (dy / dist) * minSpan }
    span = minSpan
  }

  const aim = Math.atan2(foot.y - sy, foot.x - sx)
  const slack = Math.max(0, 1 - span / (total * 0.92))
  const sign = outwardSign(sx, sy, foot.x, foot.y, cx, cy)
  const bow = sign * Math.min(0.4, 0.32 + slack * 0.15)

  const j1 = {
    x: sx + Math.cos(aim + bow) * LEG_L1,
    y: sy + Math.sin(aim + bow) * LEG_L1,
  }
  const j2 = jointOnBend(j1, LEG_L2, foot, LEG_L3, sign) ?? {
    x: j1.x + Math.cos(aim + bow * 0.45) * LEG_L2,
    y: j1.y + Math.sin(aim + bow * 0.45) * LEG_L2,
  }

  return { start, j1, j2, foot }
}

/** Knee sits on the side of the leg that faces away from the body. */
function outwardSign(sx: number, sy: number, fx: number, fy: number, cx: number, cy: number): number {
  const px = -(fy - sy)
  const py = fx - sx
  const mx = (sx + fx) / 2 - cx
  const my = (sy + fy) / 2 - cy
  return px * mx + py * my >= 0 ? 1 : -1
}

/** Second joint: intersection of the two segment circles, on the bend side. */
function jointOnBend(from: Point, fromLen: number, to: Point, toLen: number, sign: number): Point | null {
  const dx = to.x - from.x
  const dy = to.y - from.y
  const d = Math.hypot(dx, dy)
  if (d < 0.001 || d > fromLen + toLen || d < Math.abs(fromLen - toLen)) return null
  const along = (fromLen * fromLen - toLen * toLen + d * d) / (2 * d)
  const px = from.x + (dx / d) * along
  const py = from.y + (dy / d) * along
  const rise = Math.sqrt(Math.max(0, fromLen * fromLen - along * along))
  return { x: px + (-dy / d) * rise * sign, y: py + (dx / d) * rise * sign }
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

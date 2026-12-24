import { legReach, shoulderAttach } from "./limb"
import { restFoot } from "./rig"
import type { Slot } from "./types"

const REACH = legReach()
/** A foot that swings this far (radians) out of its lane steps back before it meets a neighbor. */
const LANE_SLACK = 0.17
/** Most a step may land to either side of the leg's rest angle, in radians. */
const LANDING_TURN = 0.1
/** Steps get quicker as the body speeds up, so feet keep pace with a fast scroll. */
const STEP_MS_SLOW = 200
const STEP_MS_FAST = 110
const STRIDE = REACH * 0.5
/** How far a planted foot may drift from its rest spot while walking. */
const STEP_TRIGGER = REACH * 0.22
/** Once the body stops, feet tidy up to their rest spots and then stay still. */
const SETTLE_TRIGGER = 26
/** Steps land ahead of the rest spot, so the foot is not left behind straight away. */
const MAX_LEAD = REACH * 0.32
const MAX_SWING = 4
/** A foot pulled this close to its shoulder folds the knee, so it steps out. */
const MIN_SPAN = 0.62
/** Landing spots stay in this span band, as a fraction of full reach. */
const COMFORT_MIN = 0.68
const COMFORT_MAX = 0.9
const LIFT = 7
/** Each step lands a little off the ideal spot, so the stance never looks symmetric. */
const WOBBLE_TURN = 0.02
const WOBBLE_SPAN = 0.04

const wobble = Array.from({ length: 8 }, () => ({ turn: 0, scale: 1 }))

function rollWobble(index: number): void {
  const w = wobble[index]
  if (!w) return
  w.turn = (Math.random() * 2 - 1) * WOBBLE_TURN
  w.scale = 1 + (Math.random() * 2 - 1) * WOBBLE_SPAN
}
/** Body speed, in px per ms, below which the spider counts as standing. */
const MOVING = 0.03

let ready = false

export function resetGait(): void {
  ready = false
}

/**
 * Feet are planted on the page, so they ride with the scroll while the body stays put.
 * A foot steps only when it drifts too far from its rest spot or the leg is overstretched.
 * Adjacent legs never lift together, which gives the alternating gait.
 */
export function syncLegs(
  slots: Slot[],
  bodyX: number,
  bodyY: number,
  heading: number,
  vx: number,
  vy: number,
  reduce: boolean,
  dt: number,
): void {
  const ox = window.scrollX
  const oy = window.scrollY
  const speed = Math.hypot(vx, vy)
  const stepMs = Math.max(STEP_MS_FAST, Math.min(STEP_MS_SLOW, (STRIDE / Math.max(speed, 0.001)) * 0.5))
  const lead = Math.min(MAX_LEAD, speed * stepMs * 1.2)
  const leadX = speed > 0 ? (vx / speed) * lead : 0
  const leadY = speed > 0 ? (vy / speed) * lead : 0
  const rests = slots.map((_, index) => {
    const rest = restFoot(bodyX, bodyY, heading, index)
    return { x: rest.x + ox, y: rest.y + oy }
  })
  const shoulders = slots.map((_, index) => {
    const shoulder = shoulderAttach(bodyX, bodyY, index, heading)
    return { x: shoulder.x + ox, y: shoulder.y + oy }
  })
  const landings = slots.map((_, index) => {
    const rest = rests[index]!
    const shoulder = shoulders[index]!
    return withinLane(rest.x + leadX, rest.y + leadY, rest.x, rest.y, shoulder.x, shoulder.y, wobble[index])
  })

  if (!ready || reduce) {
    slots.forEach((slot, index) => {
      if (!ready) rollWobble(index)
      const shoulder = shoulders[index]!
      const rest = rests[index]!
      const spot = reduce ? rest : withinLane(rest.x, rest.y, rest.x, rest.y, shoulder.x, shoulder.y, wobble[index])
      slot.anchorX = spot.x
      slot.anchorY = spot.y
      slot.fromX = spot.x
      slot.fromY = spot.y
      slot.swinging = false
      slot.stepT = 1
    })
    ready = !reduce
    writeTips(slots, shoulders, ox, oy)
    return
  }

  let swinging = 0
  slots.forEach((slot, index) => {
    if (!slot.swinging) return
    const landing = landings[index]!
    slot.anchorX = landing.x
    slot.anchorY = landing.y
    slot.stepT = Math.min(1, slot.stepT + dt / stepMs)
    if (slot.stepT >= 1) slot.swinging = false
    else swinging += 1
  })

  const trigger = speed > MOVING ? STEP_TRIGGER : SETTLE_TRIGGER
  const wants: { index: number; error: number; over: boolean }[] = []
  slots.forEach((slot, index) => {
    if (slot.swinging) return
    const rest = rests[index]!
    const error = Math.hypot(slot.anchorX - rest.x, slot.anchorY - rest.y)
    if (error > REACH * 3) {
      slot.anchorX = rest.x
      slot.anchorY = rest.y
      return
    }
    const shoulder = shoulderAttach(bodyX, bodyY, index, heading)
    const sx = shoulder.x + ox
    const sy = shoulder.y + oy
    const span = Math.hypot(slot.anchorX - sx, slot.anchorY - sy)
    if (span > REACH - 1) {
      const pull = (REACH - 1) / span
      slot.anchorX = sx + (slot.anchorX - sx) * pull
      slot.anchorY = sy + (slot.anchorY - sy) * pull
    }
    let drift = Math.atan2(slot.anchorY - sy, slot.anchorX - sx) - Math.atan2(rest.y - sy, rest.x - sx)
    while (drift > Math.PI) drift -= Math.PI * 2
    while (drift < -Math.PI) drift += Math.PI * 2
    const over = span > REACH - 3 || span < REACH * MIN_SPAN || Math.abs(drift) > LANE_SLACK
    if (error > trigger || over) wants.push({ index, error, over })
  })

  wants.sort((a, b) => Number(b.over) - Number(a.over) || b.error - a.error)
  for (const want of wants) {
    const slot = slots[want.index]!
    if (swinging >= MAX_SWING) break
    const crowded = neighbors(want.index).some((n) => slots[n]?.swinging)
    if (crowded && !want.over) continue
    rollWobble(want.index)
    const rest = rests[want.index]!
    const shoulder = shoulders[want.index]!
    const landing = withinLane(
      rest.x + leadX,
      rest.y + leadY,
      rest.x,
      rest.y,
      shoulder.x,
      shoulder.y,
      wobble[want.index],
    )
    slot.fromX = slot.anchorX
    slot.fromY = slot.anchorY
    slot.anchorX = landing.x
    slot.anchorY = landing.y
    slot.stepT = 0
    slot.swinging = true
    swinging += 1
  }

  writeTips(slots, shoulders, ox, oy)
}

/** Keeps a landing spot inside the leg's own lane, at a distance where the knee stays open. */
function withinLane(
  x: number,
  y: number,
  restX: number,
  restY: number,
  sx: number,
  sy: number,
  offset: { turn: number; scale: number } = { turn: 0, scale: 1 },
): { x: number; y: number } {
  const home = Math.atan2(restY - sy, restX - sx)
  let turn = Math.atan2(y - sy, x - sx) - home
  while (turn > Math.PI) turn -= Math.PI * 2
  while (turn < -Math.PI) turn += Math.PI * 2
  const angle = home + Math.max(-LANDING_TURN, Math.min(LANDING_TURN, turn + offset.turn))
  const dist = Math.hypot(x - sx, y - sy) * offset.scale
  const fit = Math.max(REACH * COMFORT_MIN, Math.min(REACH * COMFORT_MAX, dist))
  return { x: sx + Math.cos(angle) * fit, y: sy + Math.sin(angle) * fit }
}

/** A swinging foot arcs around its own shoulder, so it never cuts across a neighbor's lane. */
function writeTips(slots: Slot[], shoulders: { x: number; y: number }[], ox: number, oy: number): void {
  slots.forEach((slot, index) => {
    let x = slot.anchorX
    let y = slot.anchorY
    const shoulder = shoulders[index]
    if (slot.swinging && shoulder) {
      const t = slot.stepT
      const ease = t * t * (3 - 2 * t)
      const fromAngle = Math.atan2(slot.fromY - shoulder.y, slot.fromX - shoulder.x)
      const toAngle = Math.atan2(slot.anchorY - shoulder.y, slot.anchorX - shoulder.x)
      let turn = toAngle - fromAngle
      while (turn > Math.PI) turn -= Math.PI * 2
      while (turn < -Math.PI) turn += Math.PI * 2
      const fromR = Math.hypot(slot.fromX - shoulder.x, slot.fromY - shoulder.y)
      const toR = Math.hypot(slot.anchorX - shoulder.x, slot.anchorY - shoulder.y)
      const angle = fromAngle + turn * ease
      const r = fromR + (toR - fromR) * ease + Math.sin(Math.PI * t) * LIFT
      x = shoulder.x + Math.cos(angle) * r
      y = shoulder.y + Math.sin(angle) * r
    }
    slot.tipX = x - ox
    slot.tipY = y - oy
  })
}

/** Same-side neighbors and the mirror leg. None of them may lift at the same time. */
function neighbors(index: number): number[] {
  const row = index % 4
  const side = index < 4 ? 0 : 4
  const out = [(side === 0 ? 4 : 0) + row]
  if (row > 0) out.push(side + row - 1)
  if (row < 3) out.push(side + row + 1)
  return out
}

import { LEG_L1, LEG_L2, LEG_L3, LEG_REACH, LEG_WEDGE } from "./config"
import { clampFootGoal, isLeftLegSlot, shoulderAttach } from "./limb"
import type { Slot, Target } from "./types"

/**
 * Fan per row, rear → front, measured out from straight sideways.
 * Rear legs trail back, the middle pair spreads to the sides, front legs reach down the page.
 */
const LEG_FAN = [1.05, 0.36, -0.36, -1.05] as const
/** Same radius for every foot, so the stance stays an even spider spread. */
const STANCE = LEG_L1 + LEG_L2 + LEG_L3 - 16

export type LegPlan =
  | { mode: "idle" }
  | { mode: "rest"; target: Target }
  | { mode: "held"; target: Target }

export function slotPreferredAngle(index: number): number {
  const fan = LEG_FAN[index % 4] ?? 0
  return isLeftLegSlot(index) ? Math.PI + fan : -fan
}

export function targetInWedge(target: Target, cx: number, cy: number, slotIndex: number): boolean {
  if (!targetMatchesLegSide(target, cx, slotIndex)) return false
  if (Math.hypot(target.anchorX - cx, target.anchorY - cy) > LEG_REACH) return false
  return angleDelta(target.angle, slotPreferredAngle(slotIndex)) <= LEG_WEDGE
}

export type FootGoal = { x: number; y: number; target: Target | null }

/** How far a leg will look for a new word. The foot still stays on the stance circle. */
const CLAIM_RADIUS = 240
/** A gripped word is kept until it leaves the leg's lane or this radius. */
const RELEASE_RADIUS = 280

/**
 * One plant per leg. A leg keeps its word while the word stays on that side,
 * then takes a new one. Empty lanes fall back to the idle stance.
 */
export function assignFootGoals(
  pool: Target[],
  cx: number,
  cy: number,
  focusKey: string | null,
  heldKeys: readonly (string | null)[],
): FootGoal[] {
  const goals: FootGoal[] = []
  for (let index = 0; index < 8; index += 1) {
    const idle = idleFoot(cx, cy, index)
    goals.push({ x: idle.tipX, y: idle.tipY, target: null })
  }

  const takenSlot = new Set<number>()
  const takenKey = new Set<string>()
  for (let index = 0; index < goals.length; index += 1) {
    const held = heldKeys[index]
    if (!held) continue
    const target = pool.find((item) => item.key === held)
    if (!target || !keepsHold(target, cx, cy, index)) continue
    takenSlot.add(index)
    takenKey.add(target.key)
    const placed = plantOn(index, cx, cy, target)
    goals[index] = { x: placed.x, y: placed.y, target }
  }

  type Candidate = { index: number; target: Target; score: number }
  const candidates: Candidate[] = []
  for (let index = 0; index < goals.length; index += 1) {
    if (takenSlot.has(index)) continue
    for (const target of pool) {
      if (takenKey.has(target.key)) continue
      if (!targetMatchesLegSide(target, cx, index)) continue
      const dist = Math.hypot(target.anchorX - cx, target.anchorY - cy)
      if (dist > CLAIM_RADIUS) continue
      const diff = Math.abs(laneDelta(cx, cy, index, target.anchorX, target.anchorY))
      if (diff > LEG_WEDGE) continue
      const focus = target.key === focusKey ? -1.4 : 0
      candidates.push({ index, target, score: diff * 4 + dist / CLAIM_RADIUS + focus })
    }
  }
  candidates.sort((a, b) => a.score - b.score)

  for (const candidate of candidates) {
    if (takenSlot.has(candidate.index) || takenKey.has(candidate.target.key)) continue
    takenSlot.add(candidate.index)
    takenKey.add(candidate.target.key)
    const placed = plantOn(candidate.index, cx, cy, candidate.target)
    goals[candidate.index] = { x: placed.x, y: placed.y, target: candidate.target }
  }

  return goals
}

function keepsHold(target: Target, cx: number, cy: number, index: number): boolean {
  if (!targetMatchesLegSide(target, cx, index)) return false
  if (Math.hypot(target.anchorX - cx, target.anchorY - cy) > RELEASE_RADIUS) return false
  return Math.abs(laneDelta(cx, cy, index, target.anchorX, target.anchorY)) <= LEG_WEDGE + 0.16
}

/** Foot stays on the stance circle, shifted only inside this leg's lane. */
function plantOn(index: number, cx: number, cy: number, target: Target): { x: number; y: number } {
  const attach = shoulderAttach(cx, cy, index)
  const delta = Math.max(
    -LEG_WEDGE,
    Math.min(LEG_WEDGE, laneDelta(cx, cy, index, target.anchorX, target.anchorY)),
  )
  const angle = slotPreferredAngle(index) + delta
  return {
    x: attach.x + Math.cos(angle) * STANCE,
    y: attach.y + Math.sin(angle) * STANCE,
  }
}

function laneDelta(cx: number, cy: number, index: number, x: number, y: number): number {
  const attach = shoulderAttach(cx, cy, index)
  const raw = Math.atan2(y - attach.y, x - attach.x)
  let delta = raw - slotPreferredAngle(index)
  while (delta > Math.PI) delta -= Math.PI * 2
  while (delta < -Math.PI) delta += Math.PI * 2
  return delta
}

export function targetMatchesLegSide(target: Target, cx: number, slotIndex: number): boolean {
  const dx = target.anchorX - cx
  if (Math.abs(dx) <= 3) return true
  return isLeftLegSlot(slotIndex) ? dx < 0 : dx > 0
}

export function idleFoot(cx: number, cy: number, index: number): {
  anchorX: number
  anchorY: number
  tipX: number
  tipY: number
} {
  const attach = shoulderAttach(cx, cy, index)
  const angle = slotPreferredAngle(index)
  const gx = attach.x + Math.cos(angle) * STANCE
  const gy = attach.y + Math.sin(angle) * STANCE
  const foot = clampFootGoal(attach.x, attach.y, gx, gy)
  return { anchorX: foot.x, anchorY: foot.y, tipX: foot.x, tipY: foot.y }
}

/** One plan per slot — always eight legs (held scan, rest on nearby DOM, or idle pose). */
export function planSlotLegs(
  slots: Slot[],
  pool: Target[],
  gazed: Set<string>,
  cx: number,
  cy: number,
): Map<Slot, LegPlan> {
  const plans = new Map<Slot, LegPlan>()
  const used = new Set<string>()

  const gazedTargets = pool.filter(
    (target) => gazed.has(target.key) && Math.hypot(target.anchorX - cx, target.anchorY - cy) <= LEG_REACH,
  )
  const heldMap = assignTargets(slots, gazedTargets, cx, cy)
  for (const [slot, target] of heldMap) {
    plans.set(slot, { mode: "held", target })
    used.add(target.key)
  }

  let openSlots = slots.filter((slot) => !plans.has(slot))
  const restPool = pool.filter(
    (target) => !used.has(target.key) && Math.hypot(target.anchorX - cx, target.anchorY - cy) <= LEG_REACH,
  )

  for (const slot of openSlots) {
    const index = slots.indexOf(slot)
    let best: Target | null = null
    let bestScore = Infinity
    for (const target of restPool) {
      if (used.has(target.key)) continue
      if (!targetInWedge(target, cx, cy, index)) continue
      const diff = angleDelta(target.angle, slotPreferredAngle(index))
      const dist = Math.hypot(target.anchorX - cx, target.anchorY - cy)
      const score = diff * 180 + dist * 0.05
      if (score < bestScore) {
        bestScore = score
        best = target
      }
    }
    if (best) {
      plans.set(slot, { mode: "rest", target: best })
      used.add(best.key)
    } else {
      plans.set(slot, { mode: "idle" })
    }
    openSlots = openSlots.filter((s) => s !== slot)
  }

  for (const slot of slots) {
    if (!plans.has(slot)) plans.set(slot, { mode: "idle" })
  }

  return plans
}

export function heldTargets(plans: Map<Slot, LegPlan>): Target[] {
  const out: Target[] = []
  for (const plan of plans.values()) {
    if (plan.mode === "held") out.push(plan.target)
  }
  return out
}

function assignTargets(slots: Slot[], targets: Target[], cx: number, cy: number): Map<Slot, Target> {
  const map = new Map<Slot, Target>()
  const usedTargets = new Set<string>()

  for (const slot of slots) {
    if (!slot.key) continue
    const kept = targets.find((target) => target.key === slot.key)
    if (kept && targetInWedge(kept, cx, cy, slots.indexOf(slot))) {
      map.set(slot, kept)
      usedTargets.add(kept.key)
    }
  }

  let available = slots.filter((slot) => !map.has(slot))
  const openTargets = targets.filter((target) => !usedTargets.has(target.key))

  for (const target of openTargets) {
    let bestSlot: Slot | null = null
    let bestScore = Infinity
    for (const slot of available) {
      const index = slots.indexOf(slot)
      if (!targetInWedge(target, cx, cy, index)) continue
      const diff = angleDelta(target.angle, slotPreferredAngle(index))
      const score = diff
      if (score < bestScore) {
        bestScore = score
        bestSlot = slot
      }
    }
    if (!bestSlot) break
    map.set(bestSlot, target)
    available = available.filter((slot) => slot !== bestSlot)
  }

  return map
}

function angleDelta(a: number, b: number): number {
  const raw = Math.abs(a - b) % (Math.PI * 2)
  return raw > Math.PI ? Math.PI * 2 - raw : raw
}

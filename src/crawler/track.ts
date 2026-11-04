import { assignFootGoals } from "./rig"
import type { Slot, Target } from "./types"

/** A planted foot steps once the page has moved it this far. */
const STEP_GAP = 14
const STEP_MS = 240
/** Other feet stay down, so a scroll reads as a walk instead of a jump. */
const MAX_SWING = 3

export function resetGait(): void {}

export function syncLegs(
  slots: Slot[],
  pool: Target[],
  gazed: Set<string>,
  focusKey: string | null,
  bodyX: number,
  bodyY: number,
  reduce: boolean,
  dt: number,
): void {
  const goals = assignFootGoals(
    pool,
    bodyX,
    bodyY,
    focusKey,
    slots.map((slot) => slot.key),
  )
  let swinging = 0

  slots.forEach((slot, index) => {
    const live = goals[index]
    if (!live) return
    const previousKey = slot.key
    const nextKey = live.target?.key ?? null
    slot.anchorX = live.x
    slot.anchorY = live.y
    slot.key = nextKey
    slot.box = live.target && gazed.has(live.target.key) ? live.target.box : null

    if (reduce) {
      slot.tipX = live.x
      slot.tipY = live.y
      slot.swinging = false
      slot.stepT = 1
      return
    }

    if (slot.swinging) {
      swinging += 1
      return
    }

    const gap = Math.hypot(live.x - slot.tipX, live.y - slot.tipY)
    const retarget = previousKey !== nextKey && gap > 8
    if (gap <= STEP_GAP && !retarget) {
      if (!live.target || gap < 1.5) {
        slot.tipX = live.x
        slot.tipY = live.y
      }
      return
    }

    if (swinging >= MAX_SWING) return
    slot.fromX = slot.tipX
    slot.fromY = slot.tipY
    slot.stepT = 0
    slot.swinging = true
    swinging += 1
  })

  slots.forEach((slot, index) => {
    if (!slot.swinging) return
    const live = goals[index]
    if (!live) return
    slot.stepT = Math.min(1, slot.stepT + dt / STEP_MS)
    const t = slot.stepT
    const ease = t * t * (3 - 2 * t)
    const lift = Math.sin(Math.PI * t) * 8
    const mx = (slot.fromX + live.x) / 2 - bodyX
    const my = (slot.fromY + live.y) / 2 - bodyY
    const reach = Math.hypot(mx, my) || 1
    slot.tipX = slot.fromX + (live.x - slot.fromX) * ease + (mx / reach) * lift
    slot.tipY = slot.fromY + (live.y - slot.fromY) * ease + (my / reach) * lift
    if (t >= 1) {
      slot.tipX = live.x
      slot.tipY = live.y
      slot.swinging = false
    }
  })
}

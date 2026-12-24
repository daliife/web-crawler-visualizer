import { AIM_DWELL_MS, SCROLL_STEP, inVisionCone, visionRange } from "./config"
import { pickAim } from "./select"
import type { AimState, Target } from "./types"

export function createAimState(x: number, y: number): AimState {
  return {
    gazed: new Set(),
    key: null,
    x,
    y,
    dwell: 0,
    scrollDir: 1,
    lastScroll: window.scrollY,
    pending: 0,
  }
}

export function advanceAim(
  state: AimState,
  pool: Target[],
  cx: number,
  cy: number,
): boolean {
  const scrollDelta = window.scrollY - state.lastScroll
  if (Math.abs(scrollDelta) > 4) {
    state.scrollDir = Math.sign(scrollDelta)
    state.pending += scrollDelta
  }
  state.lastScroll = window.scrollY

  const byKey = new Map(pool.map((target) => [target.key, target]))
  const current = state.key ? byKey.get(state.key) : undefined
  const lost = Boolean(state.key) && !current
  const outOfReach =
    Boolean(current) && Math.hypot(current!.anchorX - cx, current!.anchorY - cy) > visionRange()
  const read = Boolean(state.key && state.gazed.has(state.key))
  const scrolledOn = Math.abs(state.pending) >= SCROLL_STEP
  const behind =
    Boolean(current) &&
    state.scrollDir * (current!.anchorY - cy) < -48 &&
    scrolledOn

  if (lost || outOfReach || behind || read || !state.key) {
    const next = pickAim(pool, state.gazed, state.scrollDir, state.key, cx, cy)
    if (next && next.key !== state.key) {
      state.key = next.key
      state.x = next.anchorX
      state.y = next.anchorY
      state.dwell = 0
      state.pending = 0
    } else if (lost || outOfReach) {
      state.key = null
      state.dwell = 0
    }
  }

  const aiming = state.key ? byKey.get(state.key) : undefined
  if (!aiming) return false

  state.x = aiming.anchorX
  state.y = aiming.anchorY
  return true
}

/** Read only after the face is turned toward the piece. */
export function settleAim(
  state: AimState,
  pool: Target[],
  cx: number,
  cy: number,
  heading: number,
  dt: number,
  reduce: boolean,
): void {
  const aiming = state.key ? pool.find((target) => target.key === state.key) : undefined
  if (!aiming || state.gazed.has(aiming.key)) return
  if (!inVisionCone(cx, cy, heading, aiming.anchorX, aiming.anchorY)) {
    state.dwell = 0
    return
  }
  state.dwell += dt
  if (reduce || state.dwell >= AIM_DWELL_MS) {
    state.gazed.add(aiming.key)
    const next = pickAim(pool, state.gazed, state.scrollDir, aiming.key, cx, cy)
    if (next && next.key !== aiming.key) {
      state.key = next.key
      state.x = next.anchorX
      state.y = next.anchorY
      state.dwell = 0
      state.pending = 0
    }
  }
}

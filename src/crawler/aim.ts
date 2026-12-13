import { AIM_DWELL_MS, GAZE_EASE_TAU_MS, SCAN_RADIUS, SCROLL_STEP } from "./config"
import { bodyAttach } from "./limb"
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
  _heading: number,
  dt: number,
  reduce: boolean,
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
    Boolean(current) && Math.hypot(current!.anchorX - cx, current!.anchorY - cy) > SCAN_RADIUS
  const read = Boolean(state.key && state.gazed.has(state.key))
  const scrolledOn = Math.abs(state.pending) >= SCROLL_STEP
  const behind =
    Boolean(current) &&
    state.scrollDir * (current!.anchorY - cy) < -48 &&
    scrolledOn

  if (lost || outOfReach || behind || (read && scrolledOn) || !state.key) {
    const next = pickAim(pool, state.gazed, state.scrollDir, state.key, cx, cy)
    if (next && next.key !== state.key) {
      state.key = next.key
      const edge = bodyAttach(cx, cy, next.anchorX, next.anchorY)
      state.x = edge.x
      state.y = edge.y
      state.dwell = 0
      state.pending = 0
    } else if (lost || outOfReach) {
      state.key = null
      state.dwell = 0
    }
  }

  const aiming = state.key ? byKey.get(state.key) : undefined
  if (!aiming) return false

  if (reduce) {
    state.x = aiming.anchorX
    state.y = aiming.anchorY
  } else {
    const alpha = 1 - Math.exp(-dt / GAZE_EASE_TAU_MS)
    state.x += (aiming.anchorX - state.x) * alpha
    state.y += (aiming.anchorY - state.y) * alpha
  }

  const left = Math.hypot(aiming.anchorX - state.x, aiming.anchorY - state.y)
  if (left < 5) state.dwell += dt
  else state.dwell = 0
  if (left < 5 && !state.gazed.has(aiming.key) && (reduce || state.dwell >= AIM_DWELL_MS)) {
    state.gazed.add(aiming.key)
  }
  return true
}

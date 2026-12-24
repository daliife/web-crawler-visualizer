import { LEG_REACH, MAX_TARGETS, MIN_LEG, visionRange } from "./config"
import type { Slot, Target } from "./types"

export function choose(pool: Target[], slots: Slot[], cx: number, cy: number): Target[] {
  const byKey = new Map(pool.map((target) => [target.key, target]))
  const selected: Target[] = []
  const used = new Set<string>()

  for (const slot of slots) {
    if (!slot.key) continue
    const target = byKey.get(slot.key)
    if (!target) continue
    if (Math.hypot(target.anchorX - cx, target.anchorY - cy) > LEG_REACH) continue
    selected.push(target)
    used.add(target.key)
  }

  while (selected.length < MAX_TARGETS) {
    const next = nearest(pool, selected, used, cx, cy)
    if (!next) break
    selected.push(next)
    used.add(next.key)
  }

  return selected
}

/**
 * Next unread piece inside the vision range, in reading order.
 * Down the page follows document order. Scrolling up looks back at pieces the ray skipped.
 */
export function pickAim(
  pool: Target[],
  gazed: Set<string>,
  scrollDir: number,
  fromKey: string | null,
  cx: number,
  cy: number,
): Target | null {
  const range = visionRange()
  const fresh = pool.filter((target) => {
    if (gazed.has(target.key)) return false
    return Math.hypot(target.anchorX - cx, target.anchorY - cy) <= range
  })
  if (fresh.length === 0) return null

  const ordered = [...fresh].sort((a, b) => Number(a.key) - Number(b.key))
  const from = fromKey === null ? NaN : Number(fromKey)
  const dir = scrollDir < 0 ? -1 : 1
  const previous = fromKey ? pool.find((target) => target.key === fromKey) : undefined
  const sameLine = previous
    ? ordered.filter((target) => Math.abs(target.anchorY - previous.anchorY) <= lineBand(previous, target))
    : []

  if (dir > 0) {
    const along = sameLine
      .filter((target) => !previous || target.anchorX >= previous.anchorX - 8)
      .sort((a, b) => a.anchorX - b.anchorX || Number(a.key) - Number(b.key))
    if (along[0]) return along[0]
    const next = ordered.find((target) => Number.isNaN(from) || Number(target.key) > from)
    return next ?? ordered[0] ?? null
  }

  const back = sameLine
    .filter((target) => !previous || target.anchorX <= previous.anchorX + 8)
    .sort((a, b) => b.anchorX - a.anchorX || Number(b.key) - Number(a.key))
  if (back[0]) return back[0]
  const earlier = [...ordered].reverse().find((target) => Number.isNaN(from) || Number(target.key) < from)
  return earlier ?? ordered[ordered.length - 1] ?? null
}

function lineBand(a: Target, b: Target): number {
  return Math.max(16, Math.min(a.box.h, b.box.h) * 0.7)
}

/** Where the body walks when nothing is in scan range yet (no gaze UI). */
export function pickWalkTarget(
  pool: Target[],
  gazed: Set<string>,
  cx: number,
  cy: number,
  scrollDir: number,
): Target | null {
  const fresh = pool.filter((target) => !gazed.has(target.key))
  if (fresh.length === 0) return null
  fresh.sort((a, b) => scoreWalk(a, b, cx, cy, scrollDir))
  return fresh[0] ?? null
}

function nearest(
  pool: Target[],
  selected: Target[],
  used: Set<string>,
  cx: number,
  cy: number,
): Target | null {
  let best: Target | null = null
  let bestScore = Infinity

  for (const target of pool) {
    if (used.has(target.key)) continue
    const dist = Math.hypot(target.anchorX - cx, target.anchorY - cy)
    if (dist < MIN_LEG || dist > LEG_REACH) continue
    let crowd = 0
    if (selected.length > 0) {
      let minSep = Math.PI
      for (const current of selected) {
        minSep = Math.min(minSep, angleDelta(target.angle, current.angle))
      }
      crowd = Math.max(0, 0.45 - minSep) * 260
    }
    const score = dist + crowd
    if (score < bestScore) {
      bestScore = score
      best = target
    }
  }

  return best
}

function scoreWalk(a: Target, b: Target, cx: number, cy: number, scrollDir: number): number {
  const da = Math.hypot(a.anchorX - cx, a.anchorY - cy)
  const db = Math.hypot(b.anchorX - cx, b.anchorY - cy)
  let scoreA = da + facingBias(a.anchorY, cy, scrollDir, 0.55)
  let scoreB = db + facingBias(b.anchorY, cy, scrollDir, 0.55)
  return scoreA - scoreB
}

/** Prefer targets in front of the face (down the page). Scrolling up flips the bias. */
function facingBias(anchorY: number, cy: number, scrollDir: number, gain: number): number {
  const below = anchorY - cy
  const dir = scrollDir < 0 ? -1 : 1
  return -below * gain * dir
}

function angleDelta(a: number, b: number): number {
  const raw = Math.abs(a - b) % (Math.PI * 2)
  return raw > Math.PI ? Math.PI * 2 - raw : raw
}

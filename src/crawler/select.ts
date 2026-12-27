import type { Target } from "./types"

/**
 * Next unread piece on screen, in reading order.
 * Down the page follows document order. Scrolling up looks back at pieces the ray skipped.
 */
export function pickAim(
  pool: Target[],
  gazed: Set<string>,
  scrollDir: number,
  fromKey: string | null,
): Target | null {
  const fresh = pool.filter((target) => !gazed.has(target.key))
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

import { overlayBottom, overlayTop } from "../viewport"
import { visionRange } from "./config"
import type { Box, Target } from "./types"

export function measure(cx: number, cy: number): Target[] {
  const targets: Target[] = []
  const nodes = document.querySelectorAll<HTMLElement>("[data-scan-key]")
  const range = visionRange()

  nodes.forEach((el) => {
    const key = el.dataset.scanKey
    if (!key) return
    const box = closestBox(el, cx, cy)
    if (!box) return
    const anchorX = box.x + box.w / 2
    const anchorY = box.y + box.h / 2
    const dx = anchorX - cx
    const dy = anchorY - cy
    if (Math.hypot(dx, dy) > range) return
    targets.push({
      key,
      anchorX,
      anchorY,
      box,
      angle: Math.atan2(dy, dx),
    })
  })

  return targets
}

function closestBox(el: Element, cx: number, cy: number): Box | null {
  const rects = el.getClientRects()
  const vw = window.innerWidth
  const viewTop = overlayTop()
  const viewBottom = overlayBottom()
  let best: Box | null = null
  let bestDist = Infinity

  for (const r of rects) {
    if (r.width < 2 || r.height < 2) continue
    const left = Math.max(r.left, 0)
    const top = Math.max(r.top, viewTop)
    const right = Math.min(r.right, vw)
    const bottom = Math.min(r.bottom, viewBottom)
    const visibleW = right - left
    const visibleH = bottom - top
    if (visibleW < r.width * 0.55 || visibleH < r.height * 0.55) continue

    const box: Box = {
      x: r.left - 2,
      y: r.top - 1,
      w: r.width + 4,
      h: r.height + 2,
    }
    const ax = box.x + box.w / 2
    const ay = box.y + box.h / 2
    const dist = Math.hypot(ax - cx, ay - cy)
    if (dist < bestDist) {
      bestDist = dist
      best = box
    }
  }

  return best
}

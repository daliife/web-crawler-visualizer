import { activeKey, advanceAim, createAimState, settleAim } from "./aim"
import {
  AIM_DWELL_MS,
  AIM_HOLD_MS,
  BODY_EASE_TAU_MS,
  FIRST_DWELL_MS,
  FIRST_HOLD_MS,
  STOP_KEY,
  VISION_HALF_ANGLE,
  inVisionCone,
} from "./config"
import { FACE_DOWN } from "./limb"
import { measure } from "./measure"
import { createScene, drawAim, drawLegs, hideAim, markScanned, setReading } from "./scene"
import { applySpiderTheme } from "./theme-colors"
import { onThemeChange } from "../theme"
import { overlayBottom } from "../viewport"
import { resetGait, syncLegs } from "./track"

export type CrawlerOptions = {
  paused?: boolean
  speed?: number
  /** Pieces worth slowing down for. */
  isNew?: (key: string) => boolean
  onAim?: (key: string | null) => void
  onKeep?: (key: string) => void
}

export type CrawlerHandle = {
  setPaused: (paused: boolean) => void
  setSpeed: (speed: number) => void
}

export function startCrawler(options: CrawlerOptions = {}): CrawlerHandle {
  const root = window as Window & { [STOP_KEY]?: () => void }
  root[STOP_KEY]?.()
  document.querySelectorAll(".crawler-boxes, .crawler-legs").forEach((node) => node.remove())

  document.querySelectorAll("[data-scan]").forEach((el, index) => {
    el.setAttribute("data-scan-key", String(index))
  })

  const start = startPerch()
  const cx0 = start.x
  const cy0 = start.y
  resetGait()
  const scene = createScene(cx0, cy0)
  const aim = createAimState(cx0, cy0)
  let bodyX = cx0
  let bodyY = cy0
  let perchX = cx0
  let perchY = cy0
  let heading = start.heading
  let vx = 0
  let vy = 0
  let lastPageX = bodyX + window.scrollX
  let lastPageY = bodyY + window.scrollY

  const motion = window.matchMedia("(prefers-reduced-motion: reduce)")
  let reduce = motion.matches
  const onMotion = () => {
    reduce = motion.matches
  }
  motion.addEventListener("change", onMotion)
  const offTheme = onThemeChange(() => applySpiderTheme(scene))

  let queued = false
  let alive = true
  let paused = Boolean(options.paused)
  let speed = options.speed ?? 1
  let last = performance.now()
  let lastAimKey: string | null = null
  const reported = new Set<string>()

  const frame = (now: number) => {
    queued = false
    if (!alive) return
    const elapsed = Math.min(50, now - last)
    const dt = elapsed * speed
    last = now

    try {
      scene.svg.setAttribute("viewBox", `0 0 ${window.innerWidth} ${window.innerHeight}`)

      const pool = measure(bodyX, bodyY)
      if (paused) aim.lastScroll = window.scrollY
      const aiming = paused ? false : advanceAim(aim, pool, bodyX, bodyY)
      let lookingKey = aiming ? activeKey(aim) : null
      let lookingTarget = lookingKey ? pool.find((target) => target.key === lookingKey) : undefined
      if (lookingKey !== lastAimKey) {
        lastAimKey = lookingKey
        options.onAim?.(lookingKey)
      }

      if (!Number.isFinite(bodyX) || !Number.isFinite(bodyY) || !Number.isFinite(heading)) {
        bodyX = window.innerWidth / 2
        bodyY = window.innerHeight / 2
        heading = FACE_DOWN
      }
      const dest = lookingTarget
        ? bodyDestination(lookingTarget, perchX, perchY, aim.scrollDir)
        : holdPosition(bodyX, bodyY)
      if (lookingTarget) {
        perchX = dest.x
        perchY = dest.y
      }
      const stepped = stepBody(bodyX, bodyY, dest.x, dest.y, dt, reduce)
      bodyX = stepped.x
      bodyY = stepped.y

      const pageX = bodyX + window.scrollX
      const pageY = bodyY + window.scrollY
      if (dt > 0) {
        const alpha = 1 - Math.exp(-dt / VELOCITY_TAU_MS)
        vx += ((pageX - lastPageX) / dt - vx) * alpha
        vy += ((pageY - lastPageY) / dt - vy) * alpha
      }
      lastPageX = pageX
      lastPageY = pageY
      heading = turnToward(
        heading,
        lookingTarget?.anchorX ?? null,
        lookingTarget?.anchorY ?? null,
        bodyX,
        bodyY,
        aim.scrollDir,
        dt,
        reduce,
      )
      if (!paused) {
        const fresh = Boolean(aim.key && aim.hold <= 0 && !aim.gazed.has(aim.key) && options.isNew?.(aim.key))
        settleAim(
          aim,
          pool,
          bodyX,
          bodyY,
          heading,
          dt,
          fresh ? FIRST_DWELL_MS : AIM_DWELL_MS,
          fresh ? FIRST_HOLD_MS : AIM_HOLD_MS,
        )
      }
      lookingKey = paused ? null : activeKey(aim)
      const resting = aim.hold > 0
      lookingTarget = lookingKey ? pool.find((target) => target.key === lookingKey) : undefined
      const facing = Boolean(
        lookingTarget && inVisionCone(bodyX, bodyY, heading, lookingTarget.anchorX, lookingTarget.anchorY),
      )
      const showAim = Boolean(lookingKey && facing)
      if (lookingKey !== lastAimKey) {
        lastAimKey = lookingKey
        options.onAim?.(lookingKey)
      }
      for (const key of aim.gazed) {
        if (reported.has(key)) continue
        reported.add(key)
        options.onKeep?.(key)
      }

      syncLegs(scene.slots, bodyX, bodyY, heading, vx, vy, reduce, dt)
      const degrees = ((heading - FACE_DOWN) * 180) / Math.PI
      scene.body.setAttribute(
        "transform",
        `translate(${Math.round(bodyX)} ${Math.round(bodyY)}) rotate(${degrees.toFixed(1)})`,
      )

      setReading(scene, Boolean(lookingKey), showAim && !resting)
      if (showAim) drawAim(scene, bodyX, bodyY, heading, aim.x, aim.y, resting ? null : aim.key)
      else hideAim(scene)
      drawLegs(scene.slots, bodyX, bodyY, heading)
      markScanned(aim.gazed)
    } catch (error) {
      console.error(error)
    }

    if (alive && !document.hidden) requestFrame()
  }

  function requestFrame(): void {
    if (!alive || queued) return
    queued = true
    requestAnimationFrame(frame)
  }

  const onVisible = () => {
    if (!document.hidden) requestFrame()
  }
  const onScroll = () => requestFrame()

  document.addEventListener("visibilitychange", onVisible)
  document.addEventListener("scroll", onScroll, { passive: true, capture: true })
  window.addEventListener("resize", onScroll)

  root[STOP_KEY] = () => {
    alive = false
    offTheme()
    motion.removeEventListener("change", onMotion)
    document.removeEventListener("visibilitychange", onVisible)
    document.removeEventListener("scroll", onScroll, true)
    window.removeEventListener("resize", onScroll)
    scene.boxes.remove()
    scene.svg.remove()
    document.querySelectorAll("[data-scan]").forEach((node) => {
      node.classList.remove("is-held", "is-skipped", "is-gazing", "is-inspected")
    })
  }

  requestFrame()

  return {
    setPaused(next: boolean) {
      paused = next
      if (!paused) aim.lastScroll = window.scrollY
      requestFrame()
    },
    setSpeed(next: number) {
      speed = next
    },
  }
}

/** px per ms. A short walk when the line leaves the reading band, not a chase along the line. */
const BODY_MAX_SPEED = 0.11
const BODY_DEADZONE = 8
const VELOCITY_TAU_MS = 180
const TURN_TAU_MS = 280
/** rad per ms */
const TURN_MAX = 0.0024
const READ_ABOVE = 108
/** Highest the body goes, so its legs stay on screen. */
const MIN_Y = 72
/** Keep the park until the line is behind the face, or too far ahead to read calmly. */
const GAP_MIN = 48
const GAP_MAX = 420
/** Stay on the same X while a line is swept; shift only when the next line is clearly aside. */
const LATERAL_DEADZONE = 78
const LINE_CHANGE = 22

/** Distance from the article's edge to the body, over the contents column. */
const SIDE_PERCH = 92

/**
 * On desktop, wait beside the article and already facing its first piece, so the title stays readable.
 * On smaller screens there is no room beside it, so park above that piece.
 */
function startPerch(): { x: number; y: number; heading: number } {
  const first = firstVisibleScan()
  const maxX = startMaxX()
  const maxY = Math.max(MIN_Y, overlayBottom() - 56)
  if (!first) return { x: Math.min(maxX, window.innerWidth / 2), y: Math.min(maxY, window.innerHeight / 2), heading: FACE_DOWN }

  const page = document.querySelector(".page")?.getBoundingClientRect()
  let x: number
  let y: number
  if (page && window.innerWidth >= 1101) {
    x = Math.max(48, page.left - SIDE_PERCH)
    y = Math.min(maxY, first.y + 48)
  } else {
    y = Math.max(MIN_Y, Math.min(maxY, first.y - READ_ABOVE))
    const reach = Math.max(GAP_MIN, first.y - y) * Math.tan(VISION_HALF_ANGLE - 0.12)
    x = Math.max(48, Math.min(maxX, Math.max(first.x - reach, Math.min(first.x + reach, laneX(first.x)))))
  }
  const heading = inVisionCone(x, y, FACE_DOWN, first.x, first.y) ? FACE_DOWN : Math.atan2(first.y - y, first.x - x)
  return { x, y, heading }
}

/** Keep the desktop perch on the article, left of the floating panel. */
function startMaxX(): number {
  const fallback = window.innerWidth - 48
  if (window.innerWidth < 1101) return fallback
  const panel = document.querySelector(".demo-chrome")
  if (!panel) return fallback
  return Math.max(48, Math.min(fallback, panel.getBoundingClientRect().left - 56))
}

function firstVisibleScan(): { x: number; y: number } | null {
  const nodes = [...document.querySelectorAll<HTMLElement>("[data-scan-key]")].sort(
    (a, b) => Number(a.dataset.scanKey) - Number(b.dataset.scanKey),
  )
  for (const el of nodes) {
    for (const rect of el.getClientRects()) {
      if (rect.width < 2 || rect.height < 2) continue
      const visibleW = Math.min(rect.right, window.innerWidth) - Math.max(rect.left, 0)
      const visibleH = Math.min(rect.bottom, overlayBottom()) - Math.max(rect.top, 0)
      if (visibleW < rect.width * 0.55 || visibleH < rect.height * 0.55) continue
      return {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      }
    }
  }
  return null
}

/**
 * Stay put while the current line is still in front of the body.
 * The laser does the reading. The body only steps when the line leaves that band.
 * Reading down, the body sits above the line. Reading up, it sits below so the face stays in front.
 */
function bodyDestination(
  target: { anchorX: number; anchorY: number },
  perchX: number,
  perchY: number,
  scrollDir: number,
): { x: number; y: number } {
  const gap = scrollDir < 0 ? perchY - target.anchorY : target.anchorY - perchY
  const maxY = Math.max(MIN_Y, overlayBottom() - 56)
  const onScreen = target.anchorY > 12 && target.anchorY < overlayBottom() - 12
  // At the top of the page the first pieces sit beside the body, not under it.
  const beside = window.scrollY < 40 && gap > -72 && Math.abs(target.anchorX - perchX) > 90
  const inBand = onScreen && (gap >= GAP_MIN || beside) && gap <= GAP_MAX
  const above = scrollDir < 0 ? -READ_ABOVE : READ_ABOVE
  const y = inBand ? Math.max(MIN_Y, Math.min(maxY, perchY)) : Math.max(MIN_Y, Math.min(maxY, target.anchorY - above))
  const expectedLine = perchY + above
  const sameLine = Math.abs(target.anchorY - expectedLine) < LINE_CHANGE
  const wantX = laneX(target.anchorX)
  const x =
    sameLine || Math.abs(wantX - perchX) < LATERAL_DEADZONE
      ? Math.max(48, Math.min(startMaxX(), perchX))
      : wantX
  return { x, y }
}

/**
 * Follow the piece sideways, but stay on the left edge of the article
 * so the body does not sit on the sentence it is reading.
 */
function laneX(pieceX: number): number {
  const page = document.querySelector(".page")
  const box = page instanceof HTMLElement ? page.getBoundingClientRect() : null
  if (!box) return Math.max(48, Math.min(startMaxX(), pieceX - 120))
  const minX = Math.max(48, box.left - SIDE_PERCH)
  const maxX = Math.min(startMaxX(), box.left + (window.innerWidth >= 1101 ? 10 : 86))
  return Math.max(minX, Math.min(maxX, pieceX - 150))
}

/** With nothing to read the body stays where it is, inside the viewport. */
function holdPosition(x: number, y: number): { x: number; y: number } {
  const maxY = Math.max(MIN_Y, overlayBottom() - 56)
  return {
    x: Math.max(48, Math.min(window.innerWidth - 48, x)),
    y: Math.max(MIN_Y, Math.min(maxY, y)),
  }
}

function stepBody(
  x: number,
  y: number,
  destX: number,
  destY: number,
  dt: number,
  reduce: boolean,
): { x: number; y: number } {
  if (reduce) return { x: destX, y: destY }
  const alpha = 1 - Math.exp(-dt / BODY_EASE_TAU_MS)
  let mx = (destX - x) * alpha
  let my = (destY - y) * alpha
  const move = Math.hypot(mx, my)
  const max = BODY_MAX_SPEED * dt
  if (move > max) {
    mx *= max / move
    my *= max / move
  }
  if (Math.hypot(destX - x, destY - y) < BODY_DEADZONE) return { x, y }
  if (Math.hypot(destX - x - mx, destY - y - my) < 0.5) return { x: destX, y: destY }
  return { x: x + mx, y: y + my }
}

function restHeading(scrollDir: number): number {
  return scrollDir < 0 ? -Math.PI / 2 : FACE_DOWN
}

function angleDelta(from: number, to: number): number {
  let delta = to - from
  while (delta > Math.PI) delta -= Math.PI * 2
  while (delta < -Math.PI) delta += Math.PI * 2
  return delta
}

/**
 * Face the reading direction.
 * Turn only when the piece is outside the vision cone, and only far enough to see it.
 */
function turnToward(
  heading: number,
  lookX: number | null,
  lookY: number | null,
  bodyX: number,
  bodyY: number,
  scrollDir: number,
  dt: number,
  reduce: boolean,
): number {
  const rest = restHeading(scrollDir)
  let target = rest
  if (lookX !== null && lookY !== null) {
    const restSees = inVisionCone(bodyX, bodyY, rest, lookX, lookY)
    const nowSees = inVisionCone(bodyX, bodyY, heading, lookX, lookY)
    if (nowSees) target = heading
    else if (restSees) target = rest
    else target = Math.atan2(lookY - bodyY, lookX - bodyX)
  }
  const delta = angleDelta(heading, target)
  if (reduce) return target
  if (Math.abs(delta) < 0.02) return heading
  const step = delta * (1 - Math.exp(-dt / TURN_TAU_MS))
  const max = TURN_MAX * dt
  return heading + Math.max(-max, Math.min(max, step))
}

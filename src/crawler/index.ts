import { advanceAim, createAimState } from "./aim"
import { AIM_DWELL_MS, BODY_EASE_TAU_MS, STOP_KEY } from "./config"
import { clearGlitchVars, markAnalyzing } from "./glitch"
import { FACE_DOWN } from "./limb"
import { measure } from "./measure"
import { createScene, drawAim, drawLegs, hideAim, markScanned } from "./scene"
import { applySpiderTheme } from "./theme-colors"
import { onThemeChange } from "../theme"
import { resetGait, syncLegs } from "./track"

export function startCrawler(): void {
  const root = window as Window & { [STOP_KEY]?: () => void }
  root[STOP_KEY]?.()
  document.querySelectorAll(".crawler-boxes, .crawler-legs").forEach((node) => node.remove())

  document.querySelectorAll("[data-scan]").forEach((el, index) => {
    el.setAttribute("data-scan-key", String(index))
  })

  const cx0 = window.innerWidth / 2
  const cy0 = window.innerHeight / 2
  resetGait()
  const scene = createScene(cx0, cy0)
  const aim = createAimState(cx0, cy0)
  let bodyX = cx0
  let bodyY = cy0
  let heading = FACE_DOWN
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
  let last = performance.now()

  const frame = (now: number) => {
    queued = false
    if (!alive) return
    const dt = Math.min(50, now - last)
    last = now

    try {
      scene.svg.setAttribute("viewBox", `0 0 ${window.innerWidth} ${window.innerHeight}`)

      const pool = measure(bodyX, bodyY)
      const aiming = advanceAim(aim, pool, bodyX, bodyY, heading, dt, reduce)
      const showAim = aiming && aim.key !== null && !aim.gazed.has(aim.key)

      const dest = showAim ? bodyDestination(aim) : holdPosition(bodyX, bodyY)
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
      heading = turnToward(heading, vx, vy, dt, reduce)

      syncLegs(scene.slots, bodyX, bodyY, heading, vx, vy, reduce, dt)
      const degrees = ((heading - FACE_DOWN) * 180) / Math.PI
      scene.body.setAttribute(
        "transform",
        `translate(${Math.round(bodyX)} ${Math.round(bodyY)}) rotate(${degrees.toFixed(1)})`,
      )

      markAnalyzing(showAim ? aim.key : null, aim.dwell, AIM_DWELL_MS)
      if (showAim) drawAim(scene, bodyX, bodyY, heading, aim.x, aim.y, aim.key)
      else hideAim(scene)
      drawLegs(scene.slots, bodyX, bodyY, heading)
      markScanned(aim.gazed, new Set(pool.map((target) => target.key)))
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
      node.classList.remove("is-held", "is-gazing", "scan-analyze", "scan-marked")
      if (node instanceof HTMLElement) clearGlitchVars(node)
    })
  }

  requestFrame()
}

/** How far toward the gaze target the body wanders, and how far it may stray from center. */
const BODY_PULL = 0.5
const BODY_LEASH = 0.22
/** px per ms. Keeps the walk readable when the gaze jumps. */
const BODY_MAX_SPEED = 0.32
const VELOCITY_TAU_MS = 110
const TURN_TAU_MS = 160
/** rad per ms */
const TURN_MAX = 0.0035
/** Below this page speed the body keeps whatever way it faces. */
const TURN_MIN_SPEED = 0.05
/** Furthest the face may tilt away from straight down, in radians. */
const MAX_TILT = 1
/** Fraction of the leash the body may sit above center. It reads downward. */
const UP_ALLOWANCE = 0.25

/** The body drifts toward what it is reading, on a leash around the viewport center. */
function bodyDestination(target: { x: number; y: number }): { x: number; y: number } {
  const homeX = window.innerWidth / 2
  const homeY = window.innerHeight / 2
  let dx = (target.x - homeX) * BODY_PULL
  let dy = (target.y - homeY) * BODY_PULL
  const leash = Math.min(window.innerWidth, window.innerHeight) * BODY_LEASH
  const len = Math.hypot(dx, dy)
  if (len > leash) {
    dx *= leash / len
    dy *= leash / len
  }
  dy = Math.max(dy, -leash * UP_ALLOWANCE)
  return { x: homeX + dx, y: homeY + dy }
}

/** With nothing to read the body stays where it is, kept on the leash if the viewport resizes. */
function holdPosition(x: number, y: number): { x: number; y: number } {
  const homeX = window.innerWidth / 2
  const homeY = window.innerHeight / 2
  const leash = Math.min(window.innerWidth, window.innerHeight) * BODY_LEASH
  const dx = x - homeX
  const dy = y - homeY
  const len = Math.hypot(dx, dy)
  if (len <= leash) return { x, y }
  return { x: homeX + (dx * leash) / len, y: homeY + (dy * leash) / len }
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
  if (Math.hypot(destX - x - mx, destY - y - my) < 0.5) return { x: destX, y: destY }
  return { x: x + mx, y: y + my }
}

/**
 * The crawler reads top to bottom, so it always faces down the page.
 * Sideways travel only tilts it; scrolling up makes it back up instead of turning round.
 * Once it stops it keeps its last tilt.
 */
function turnToward(heading: number, vx: number, vy: number, dt: number, reduce: boolean): number {
  const speed = Math.hypot(vx, vy)
  if (speed < TURN_MIN_SPEED) return heading
  const tilt = Math.max(-MAX_TILT, Math.min(MAX_TILT, Math.atan2(vx, Math.max(Math.abs(vy), speed * 0.35))))
  const target = FACE_DOWN - tilt
  let delta = target - heading
  while (delta > Math.PI) delta -= Math.PI * 2
  while (delta < -Math.PI) delta += Math.PI * 2
  if (reduce) return target
  const step = delta * (1 - Math.exp(-dt / TURN_TAU_MS))
  const max = TURN_MAX * dt
  return heading + Math.max(-max, Math.min(max, step))
}

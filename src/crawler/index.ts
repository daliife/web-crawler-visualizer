import { advanceAim, createAimState } from "./aim"
import { AIM_DWELL_MS, BODY_EASE_TAU_MS, STOP_KEY } from "./config"
import { clearGlitchVars, markAnalyzing } from "./glitch"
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
      const showAim = advanceAim(aim, pool, bodyX, bodyY, dt, reduce)
      syncLegs(scene.slots, pool, aim.gazed, aim.key, bodyX, bodyY, reduce, dt)

      const dest = bodyDestination(aim.scrollDir)
      const stepped = stepBody(bodyX, bodyY, dest.x, dest.y, dt, reduce)
      bodyX = stepped.x
      bodyY = stepped.y
      scene.body.setAttribute("transform", `translate(${Math.round(bodyX)} ${Math.round(bodyY)})`)

      markAnalyzing(showAim ? aim.key : null, aim.dwell, AIM_DWELL_MS)
      if (showAim) drawAim(scene, bodyX, bodyY, aim.x, aim.y, aim.key)
      else hideAim(scene)
      drawLegs(scene.slots, bodyX, bodyY)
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

/** A small, steady lean in the scroll direction. The ray does the scanning. */
function bodyDestination(scrollDir: number): { x: number; y: number } {
  const homeX = window.innerWidth / 2
  const homeY = window.innerHeight / 2
  const lean = scrollDir < 0 ? -26 : 20
  return { x: homeX, y: homeY + lean }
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
  return {
    x: x + (destX - x) * alpha,
    y: y + (destY - y) * alpha,
  }
}

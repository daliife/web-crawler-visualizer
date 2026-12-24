import { overlayBottom } from "../viewport"

export type Playback = {
  playing: boolean
  setSpeed: (speed: number) => void
  setPlaying: (playing: boolean) => void
  toggle: () => void
  destroy: () => void
}

type PlaybackOptions = {
  paused?: boolean
  speed?: number
  /** `byScroll` is true when the visitor took over by scrolling. */
  onChange?: (playing: boolean, byScroll: boolean) => void
  /** Nothing left to read in view or further down. */
  onDone?: () => void
}

const ADVANCE_MS = 860
const SCROLL_PX_PER_MS = 0.26
const MIN_SCROLL_MS = 640
const MAX_SCROLL_MS = 1600

export function mountPlayback(options: PlaybackOptions = {}): Playback {
  let playing = !options.paused
  let speed = options.speed ?? 1
  let alive = true
  let programmaticUntil = 0
  let quietUntil = 0
  let timer = 0
  let scrollFrame = 0

  const hush = (ms: number) => {
    quietUntil = Math.max(quietUntil, performance.now() + ms)
  }

  const emit = (byScroll = false) => options.onChange?.(playing, byScroll)

  const isRead = (el: HTMLElement) => el.classList.contains("is-held") || el.classList.contains("is-skipped")

  const hasUnreadInView = () => {
    const nodes = document.querySelectorAll<HTMLElement>("[data-scan]")
    for (const el of nodes) {
      if (isRead(el)) continue
      const rect = el.getBoundingClientRect()
      if (rect.width < 2 || rect.height < 2) continue
      const visibleH = Math.min(rect.bottom, overlayBottom()) - Math.max(rect.top, 0)
      const visibleW = Math.min(rect.right, window.innerWidth) - Math.max(rect.left, 0)
      if (visibleH >= rect.height * 0.55 && visibleW >= rect.width * 0.55) return true
    }
    return false
  }

  const nextUnreadBelow = (): DOMRect | null => {
    let best: DOMRect | null = null
    const nodes = document.querySelectorAll<HTMLElement>("[data-scan]")
    for (const el of nodes) {
      if (isRead(el)) continue
      const rect = el.getBoundingClientRect()
      if (rect.width < 2 || rect.height < 2) continue
      // A piece half hidden by the panel's edge still counts as below, or the visit would end without it.
      if (rect.bottom <= overlayBottom()) continue
      if (!best || rect.top < best.top) best = rect
    }
    return best
  }

  const stopScroll = () => {
    if (scrollFrame) cancelAnimationFrame(scrollFrame)
    scrollFrame = 0
  }

  const animateScrollBy = (delta: number) => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const startY = window.scrollY
    const maxY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
    const targetY = Math.max(0, Math.min(maxY, startY + delta))
    const distance = targetY - startY
    if (Math.abs(distance) < 2) return
    if (reduce) {
      programmaticUntil = performance.now() + 180
      window.scrollTo(0, targetY)
      return
    }
    const duration = Math.min(MAX_SCROLL_MS, Math.max(MIN_SCROLL_MS, Math.abs(distance) / SCROLL_PX_PER_MS)) / speed
    const t0 = performance.now()
    programmaticUntil = t0 + duration + 180
    stopScroll()
    const step = (now: number) => {
      if (!alive || !playing) {
        scrollFrame = 0
        return
      }
      const t = Math.min(1, (now - t0) / duration)
      const ease = t * t * (3 - 2 * t)
      window.scrollTo(0, startY + distance * ease)
      if (t < 1) scrollFrame = requestAnimationFrame(step)
      else scrollFrame = 0
    }
    scrollFrame = requestAnimationFrame(step)
  }

  const advance = () => {
    if (!alive || !playing || document.hidden || scrollFrame) return
    if (hasUnreadInView()) return
    const next = nextUnreadBelow()
    if (!next) {
      options.onDone?.()
      return
    }
    const band = Math.max(160, overlayBottom())
    const desired = band * 0.36
    const raw = next.top - desired
    const delta = Math.max(48, Math.min(band * 0.34, raw))
    animateScrollBy(delta)
  }

  const tick = () => {
    window.clearTimeout(timer)
    if (!alive || !playing) return
    timer = window.setTimeout(() => {
      advance()
      tick()
    }, ADVANCE_MS / speed)
  }

  const pauseForUser = () => {
    if (!playing || performance.now() < programmaticUntil) return
    playing = false
    window.clearTimeout(timer)
    stopScroll()
    emit(true)
  }

  const onWheel = () => pauseForUser()
  const onTouch = () => pauseForUser()
  const onKey = (event: KeyboardEvent) => {
    // Space on a button presses it; it does not scroll the page.
    if (event.key === " " && event.target instanceof Element && event.target.closest("button")) return
    if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "].includes(event.key)) {
      pauseForUser()
    }
  }
  const onScroll = () => {
    if (performance.now() < quietUntil || performance.now() < programmaticUntil) return
    pauseForUser()
  }

  window.addEventListener("wheel", onWheel, { passive: true })
  window.addEventListener("touchmove", onTouch, { passive: true })
  window.addEventListener("keydown", onKey)
  window.addEventListener("scroll", onScroll, { passive: true })

  emit()
  if (playing) {
    hush(800)
    tick()
  }

  return {
    get playing() {
      return playing
    },
    setSpeed(next: number) {
      speed = next
    },
    setPlaying(next: boolean) {
      playing = next
      emit()
      if (playing) {
        hush(800)
        tick()
      } else {
        window.clearTimeout(timer)
        stopScroll()
      }
    },
    toggle() {
      this.setPlaying(!playing)
    },
    destroy() {
      alive = false
      playing = false
      window.clearTimeout(timer)
      stopScroll()
      programmaticUntil = 0
      window.removeEventListener("wheel", onWheel)
      window.removeEventListener("touchmove", onTouch)
      window.removeEventListener("keydown", onKey)
      window.removeEventListener("scroll", onScroll)
    },
  }
}

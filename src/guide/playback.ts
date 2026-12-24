import { overlayBottom, overlayTop } from "../viewport"

export type Playback = {
  playing: boolean
  setPlaying: (playing: boolean) => void
  toggle: () => void
  destroy: () => void
}

type PlaybackOptions = {
  paused?: boolean
  onChange?: (playing: boolean) => void
}

const ADVANCE_MS = 860
const SCROLL_PX_PER_MS = 0.26
const MIN_SCROLL_MS = 640
const MAX_SCROLL_MS = 1600

export function mountPlayback(options: PlaybackOptions = {}): Playback {
  let playing = !options.paused
  let alive = true
  let programmaticUntil = 0
  let quietUntil = 0
  let timer = 0
  let scrollFrame = 0

  const hush = (ms: number) => {
    quietUntil = Math.max(quietUntil, performance.now() + ms)
  }

  const emit = () => options.onChange?.(playing)

  const atBottom = () =>
    window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 12

  const hasUnreadInView = () => {
    const nodes = document.querySelectorAll<HTMLElement>("[data-scan]")
    for (const el of nodes) {
      if (el.classList.contains("is-held")) continue
      const rect = el.getBoundingClientRect()
      if (rect.width < 2 || rect.height < 2) continue
      const visibleH = Math.min(rect.bottom, overlayBottom()) - Math.max(rect.top, overlayTop())
      const visibleW = Math.min(rect.right, window.innerWidth) - Math.max(rect.left, 0)
      if (visibleH >= rect.height * 0.55 && visibleW >= rect.width * 0.55) return true
    }
    return false
  }

  const nextUnreadBelow = (): DOMRect | null => {
    let best: DOMRect | null = null
    const nodes = document.querySelectorAll<HTMLElement>("[data-scan]")
    for (const el of nodes) {
      if (el.classList.contains("is-held")) continue
      const rect = el.getBoundingClientRect()
      if (rect.width < 2 || rect.height < 2) continue
      if (rect.top < overlayBottom() - 8) continue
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
      window.scrollTo(0, targetY)
      return
    }
    const duration = Math.min(MAX_SCROLL_MS, Math.max(MIN_SCROLL_MS, Math.abs(distance) / SCROLL_PX_PER_MS))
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
    if (atBottom()) {
      playing = false
      emit()
      return
    }
    const next = nextUnreadBelow()
    const viewTop = overlayTop()
    const viewBottom = overlayBottom()
    const band = Math.max(160, viewBottom - viewTop)
    const desired = viewTop + band * 0.36
    const raw = next ? next.top - desired : band * 0.28
    const delta = Math.max(48, Math.min(band * 0.34, raw))
    animateScrollBy(delta)
  }

  const tick = () => {
    window.clearTimeout(timer)
    if (!alive || !playing) return
    timer = window.setTimeout(() => {
      advance()
      tick()
    }, ADVANCE_MS)
  }

  const pauseForUser = () => {
    if (!playing || performance.now() < programmaticUntil) return
    playing = false
    window.clearTimeout(timer)
    stopScroll()
    emit()
  }

  const onWheel = () => pauseForUser()
  const onTouch = () => pauseForUser()
  const onKey = (event: KeyboardEvent) => {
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
    setPlaying(next: boolean) {
      playing = next
      emit()
      if (playing) {
        hush(800)
        tick()
      }
      else {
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

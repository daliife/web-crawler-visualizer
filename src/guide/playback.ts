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

const SCROLL_STEP = 0.42
const ADVANCE_MS = 700

export function mountPlayback(options: PlaybackOptions = {}): Playback {
  let playing = !options.paused
  let alive = true
  let programmaticUntil = 0
  let timer = 0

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

  const advance = () => {
    if (!alive || !playing || document.hidden) return
    if (hasUnreadInView()) return
    if (atBottom()) {
      playing = false
      emit()
      return
    }
    programmaticUntil = performance.now() + 900
    window.scrollBy({
      top: Math.round(window.innerHeight * SCROLL_STEP),
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    })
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
    if (performance.now() >= programmaticUntil) pauseForUser()
  }

  window.addEventListener("wheel", onWheel, { passive: true })
  window.addEventListener("touchmove", onTouch, { passive: true })
  window.addEventListener("keydown", onKey)
  window.addEventListener("scroll", onScroll, { passive: true })

  emit()
  if (playing) tick()

  return {
    get playing() {
      return playing
    },
    setPlaying(next: boolean) {
      playing = next
      emit()
      if (playing) tick()
      else window.clearTimeout(timer)
    },
    toggle() {
      this.setPlaying(!playing)
    },
    destroy() {
      alive = false
      playing = false
      window.clearTimeout(timer)
      programmaticUntil = 0
      window.removeEventListener("wheel", onWheel)
      window.removeEventListener("touchmove", onTouch)
      window.removeEventListener("keydown", onKey)
      window.removeEventListener("scroll", onScroll)
    },
  }
}

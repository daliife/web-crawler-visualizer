const DESKTOP_MIN = 1101

function rectOf(selector: string): DOMRect | null {
  const el = document.querySelector(selector)
  return el instanceof HTMLElement ? el.getBoundingClientRect() : null
}

/** Top of the readable page, below the floating controls. */
export function overlayTop(): number {
  const chrome = rectOf(".demo-chrome")
  if (!chrome) return 0
  return Math.max(0, chrome.bottom)
}

/** Bottom of the readable page, above the stacked panels on smaller screens. */
export function overlayBottom(): number {
  if (window.innerWidth >= DESKTOP_MIN) return window.innerHeight
  const hud = rectOf(".guide-hud")
  if (!hud || hud.top < 80) return window.innerHeight
  return hud.top
}

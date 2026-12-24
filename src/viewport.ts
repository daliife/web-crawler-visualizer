const DESKTOP_MIN = 1101

/** Bottom of the readable page, above the docked panel on smaller screens. */
export function overlayBottom(): number {
  if (window.innerWidth >= DESKTOP_MIN) return window.innerHeight
  const panel = document.querySelector(".demo-chrome")?.getBoundingClientRect()
  if (!panel || panel.top < 80) return window.innerHeight
  return panel.top
}

/** Keep the end of the page above the docked panel on smaller screens. */
export function syncPagePad(): void {
  const wiki = document.querySelector<HTMLElement>(".wiki")
  if (!wiki) return
  const docked = window.innerWidth < DESKTOP_MIN
  wiki.style.paddingBottom = docked ? `${Math.ceil(window.innerHeight - overlayBottom() + 18)}px` : ""
}

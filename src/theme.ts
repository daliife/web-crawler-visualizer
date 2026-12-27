import { getLocale } from "./i18n/locale"
import { ui } from "./i18n/ui"
import { syncThemeColor } from "./meta"

export type Theme = "light" | "dark"

const STORAGE_KEY = "crawler-demo-theme"

const ICON_MOON =
  '<svg class="theme-toggle__icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>'

const ICON_SUN =
  '<svg class="theme-toggle__icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>'

const button = document.createElement("button")

export function getTheme(): Theme {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light"
}

export function initTheme(): void {
  document.documentElement.dataset.theme = localStorage.getItem(STORAGE_KEY) === "dark" ? "dark" : "light"
}

export function mountThemeToggle(): HTMLButtonElement {
  button.type = "button"
  button.className = "theme-toggle"
  button.addEventListener("click", toggleTheme)
  return button
}

/** The button shows the theme it switches to. Also called when the language changes. */
export function syncThemeToggle(): void {
  const dark = getTheme() === "dark"
  const copy = ui(getLocale())
  button.innerHTML = dark ? ICON_SUN : ICON_MOON
  button.setAttribute("aria-label", dark ? copy.themeToLight : copy.themeToDark)
}

function toggleTheme(): void {
  const next: Theme = getTheme() === "light" ? "dark" : "light"
  document.documentElement.dataset.theme = next
  localStorage.setItem(STORAGE_KEY, next)
  syncThemeColor(next)
  syncThemeToggle()
}

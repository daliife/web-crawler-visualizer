import { getLocale } from "./i18n/locale"
import { ui } from "./i18n/ui"
import { syncThemeColor } from "./meta"

export type Theme = "light" | "dark"

const STORAGE_KEY = "crawler-demo-theme"
const EVENT = "crawler-theme"

export function getTheme(): Theme {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light"
}

export function setTheme(theme: Theme): void {
  document.documentElement.dataset.theme = theme
  document.documentElement.style.colorScheme = theme
  localStorage.setItem(STORAGE_KEY, theme)
  syncThemeColor(theme)
  window.dispatchEvent(new CustomEvent(EVENT, { detail: theme }))
  syncToggleLabel()
}

export function toggleTheme(): void {
  setTheme(getTheme() === "light" ? "dark" : "light")
}

export function initTheme(): void {
  const saved = localStorage.getItem(STORAGE_KEY)
  if (saved === "light" || saved === "dark") {
    document.documentElement.dataset.theme = saved
    document.documentElement.style.colorScheme = saved
    syncThemeColor(saved)
    syncToggleLabel()
    return
  }
  document.documentElement.dataset.theme = "light"
  document.documentElement.style.colorScheme = "light"
  syncThemeColor("light")
}

export function mountThemeToggle(): HTMLButtonElement {
  const existing = document.querySelector<HTMLButtonElement>(".theme-toggle")
  if (existing) return existing

  const button = document.createElement("button")
  button.type = "button"
  button.className = "theme-toggle"
  button.addEventListener("click", toggleTheme)
  document.body.append(button)
  syncToggleLabel()
  return button
}

const ICON_MOON =
  '<svg class="theme-toggle__icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>'

const ICON_SUN =
  '<svg class="theme-toggle__icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>'

function syncToggleLabel(): void {
  const button = document.querySelector<HTMLButtonElement>(".theme-toggle")
  if (!button) return
  const dark = getTheme() === "dark"
  const copy = ui(getLocale())
  const label = dark ? copy.themeLight : copy.themeDark
  const icon = dark ? ICON_SUN : ICON_MOON
  button.innerHTML = `${icon}<span class="theme-toggle__label">${label}</span>`
  button.setAttribute("aria-label", dark ? copy.themeToLight : copy.themeToDark)
}

export function refreshThemeToggle(): void {
  syncToggleLabel()
}

export function onThemeChange(listener: () => void): () => void {
  const handler = () => listener()
  window.addEventListener(EVENT, handler)
  return () => window.removeEventListener(EVENT, handler)
}

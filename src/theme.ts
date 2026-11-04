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
    syncToggleLabel()
    return
  }
  document.documentElement.dataset.theme = "light"
  document.documentElement.style.colorScheme = "light"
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

function syncToggleLabel(): void {
  const button = document.querySelector<HTMLButtonElement>(".theme-toggle")
  if (!button) return
  const dark = getTheme() === "dark"
  button.textContent = dark ? "Light mode" : "Dark mode"
  button.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode")
}

export function onThemeChange(listener: () => void): () => void {
  const handler = () => listener()
  window.addEventListener(EVENT, handler)
  return () => window.removeEventListener(EVENT, handler)
}

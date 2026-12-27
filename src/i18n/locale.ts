export type Locale = "en" | "ca" | "es"

const STORAGE_KEY = "crawler-demo-locale"
const EVENT = "crawler-locale"
const LOCALES: Locale[] = ["en", "ca", "es"]

function isLocale(value: string | null): value is Locale {
  return value === "en" || value === "ca" || value === "es"
}

function detectLocale(): Locale {
  const saved = localStorage.getItem(STORAGE_KEY)
  if (isLocale(saved)) return saved
  const lang = navigator.language.toLowerCase()
  if (lang.startsWith("ca")) return "ca"
  if (lang.startsWith("es")) return "es"
  return "en"
}

export function getLocale(): Locale {
  const current = document.documentElement.lang
  return isLocale(current) ? current : detectLocale()
}

export function setLocale(locale: Locale): void {
  document.documentElement.lang = locale
  localStorage.setItem(STORAGE_KEY, locale)
  window.dispatchEvent(new Event(EVENT))
}

export function initLocale(): void {
  document.documentElement.lang = detectLocale()
}

export function onLocaleChange(listener: () => void): void {
  window.addEventListener(EVENT, listener)
}

export function localeList(): Locale[] {
  return LOCALES
}

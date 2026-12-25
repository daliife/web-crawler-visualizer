import { getLocale, type Locale } from "./i18n/locale"
import { ui } from "./i18n/ui"
import type { Theme } from "./theme"

const OG_LOCALE: Record<Locale, string> = {
  en: "en_US",
  ca: "ca_ES",
  es: "es_ES",
}

export function syncDocumentMeta(): void {
  const locale = getLocale()
  const copy = ui(locale)
  document.title = copy.title
  setMeta("name", "description", copy.description)
  setMeta("property", "og:title", copy.title)
  setMeta("property", "og:description", copy.description)
  setMeta("property", "og:locale", OG_LOCALE[locale])
  setMeta("name", "twitter:title", copy.title)
  setMeta("name", "twitter:description", copy.description)
}

const THEME_COLOR: Record<Theme | "board", string> = { light: "#ffffff", dark: "#101418", board: "#113d2a" }

/** The browser's own bars match the page, or the green board when the message for small screens is up. */
export function syncThemeColor(theme: Theme | "board"): void {
  setMeta("name", "theme-color", THEME_COLOR[theme])
}

function setMeta(attr: "name" | "property", key: string, value: string): void {
  const node = document.head.querySelector(`meta[${attr}="${key}"]`)
  if (node) node.setAttribute("content", value)
}

import "./style.css"
import { articleHtml } from "./article/index"
import { startCrawler, type CrawlerHandle } from "./crawler/index"
import { mountGuide, type Guide } from "./guide/index"
import { mountPlayback, type Playback } from "./guide/playback"
import { getLocale, initLocale, localeList, onLocaleChange, setLocale, type Locale } from "./i18n/locale"
import { ui } from "./i18n/ui"
import { ICON_LANG } from "./guide/icons"
import { syncDocumentMeta } from "./meta"
import { initTheme, mountThemeToggle, refreshThemeToggle } from "./theme"

if ("scrollRestoration" in history) history.scrollRestoration = "manual"

initTheme()
initLocale()
mountThemeToggle()
mountLocaleSwitch()
mountChrome()

const app = document.querySelector("#app")
if (!app) throw new Error("Missing #app")
const root = app

let guide: Guide | null = null
let crawler: CrawlerHandle | null = null
let playback: Playback | null = null

function boot(): void {
  guide?.destroy()
  playback?.destroy()
  syncDocumentMeta()
  window.scrollTo(0, 0)
  root.innerHTML = articleHtml()
  guide = mountGuide()
  crawler = startCrawler({
    paused: guide.introOpen,
    onAim: (key) => guide?.setAim(key),
    onKeep: (key) => guide?.addKeep(key),
  })
  playback = mountPlayback({
    paused: true,
    onChange: (playing) => {
      guide?.setPlaying(playing)
      crawler?.setPaused(!playing)
    },
  })
  guide.onIntroOpen(() => {
    crawler?.setPaused(true)
    playback?.setPlaying(false)
  })
  guide.onIntroClose(() => {
    crawler?.setPaused(false)
    playback?.setPlaying(true)
  })
  guide.onPlayToggle(() => playback?.toggle())
  if (!guide.introOpen) {
    crawler.setPaused(false)
    playback.setPlaying(true)
  }
  refreshThemeToggle()
  syncLocaleButtons()
  syncChrome()
}

function mountLocaleSwitch(): void {
  if (document.querySelector(".lang-switch")) return
  const group = document.createElement("div")
  group.className = "lang-switch"
  group.setAttribute("role", "group")
  const langIcon = document.createElement("span")
  langIcon.className = "lang-switch__icon"
  langIcon.innerHTML = ICON_LANG
  group.append(langIcon)
  for (const locale of localeList()) {
    const button = document.createElement("button")
    button.type = "button"
    button.dataset.locale = locale
    button.textContent = locale.toUpperCase()
    button.addEventListener("click", () => setLocale(locale))
    group.append(button)
  }
  document.body.append(group)
  syncLocaleButtons()
}

function mountChrome(): void {
  if (document.querySelector(".demo-chrome")) return
  const bar = document.createElement("div")
  bar.className = "demo-chrome"
  document.body.append(bar)
}

function syncChrome(): void {
  const bar = document.querySelector(".demo-chrome")
  const how = document.querySelector(".guide-how")
  const play = document.querySelector(".guide-play")
  const lang = document.querySelector(".lang-switch")
  const theme = document.querySelector(".theme-toggle")
  if (!bar || !how || !play || !lang || !theme) return
  bar.append(how, play, lang, theme)
}

function syncLocaleButtons(): void {
  const current = getLocale()
  const copy = ui(current)
  const group = document.querySelector(".lang-switch")
  group?.setAttribute("aria-label", copy.langLabel)
  group?.querySelectorAll<HTMLButtonElement>("button").forEach((button) => {
    const active = button.dataset.locale === current
    button.setAttribute("aria-pressed", active ? "true" : "false")
    button.classList.toggle("is-active", active)
  })
}

onLocaleChange((_locale: Locale) => {
  boot()
})

boot()

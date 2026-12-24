import "./style.css"
import "./hud.css"
import { articleHtml, trackSection } from "./article/index"
import { startCrawler, type CrawlerHandle } from "./crawler/index"
import { mountGuide, type Guide } from "./guide/index"
import { mountPlayback, type Playback } from "./guide/playback"
import { getLocale, initLocale, localeList, onLocaleChange, setLocale, type Locale } from "./i18n/locale"
import { ui, type Stage } from "./i18n/ui"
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

/** The address gets a moment on its own before the reading starts. */
const OPEN_MS = 1800
const FINALE_DELAY_MS = 1600
const SPEEDS = [1, 2]

let guide: Guide | null = null
let crawler: CrawlerHandle | null = null
let playback: Playback | null = null
let stage: Stage = "open"
let speed = 1
let stageTimer = 0
let resumeAfterIntro = true

/** One visit, from the address to the next page. Also used to replay it and to switch language. */
function boot(): void {
  window.clearTimeout(stageTimer)
  guide?.destroy()
  playback?.destroy()
  crawler = null
  playback = null
  resumeAfterIntro = true
  syncDocumentMeta()
  window.scrollTo(0, 0)
  root.innerHTML = articleHtml()
  guide = mountGuide({
    onIntroOpen() {
      if (playback) resumeAfterIntro = stage === "open" || playback.playing
      window.clearTimeout(stageTimer)
      playback?.setPlaying(false)
    },
    onIntroClose() {
      if (!resumeAfterIntro) return
      if (stage === "open") openPage()
      else if (stage === "read") playback?.setPlaying(true)
    },
    onPlayToggle() {
      if (stage === "follow") boot()
      else if (stage === "open") readPage()
      else playback?.toggle()
    },
    onSpeed() {
      speed = SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length] ?? 1
      guide?.setSpeed(speed)
      crawler?.setSpeed(speed)
      playback?.setSpeed(speed)
    },
    onInspect() {
      if (stage === "open") readPage()
      playback?.setPlaying(false)
    },
    onReplay: boot,
  })
  syncChrome()
  crawler = startCrawler({
    paused: true,
    speed,
    isNew: (key) => guide?.isNew(key) ?? false,
    onAim: (key) => guide?.setAim(key),
    onKeep(key) {
      guide?.addKeep(key)
      if (guide?.allRead) finishPage()
    },
  })
  playback = mountPlayback({
    paused: true,
    speed,
    onChange(playing, byScroll) {
      guide?.setPlaying(playing)
      // Scrolling hands over the page, not the reading: the spider follows what is shown.
      crawler?.setPaused(!playing && !byScroll)
    },
    onDone: finishPage,
  })
  guide.setSpeed(speed)
  setStage("open")
  if (!guide.introOpen) openPage()
  refreshThemeToggle()
  syncLocaleButtons()
}

function setStage(next: Stage): void {
  stage = next
  document.body.classList.toggle("is-opening", next === "open")
  guide?.setStage(next)
}

function openPage(): void {
  window.clearTimeout(stageTimer)
  stageTimer = window.setTimeout(readPage, OPEN_MS / speed)
}

function readPage(): void {
  window.clearTimeout(stageTimer)
  setStage("read")
  playback?.setPlaying(true)
}

function finishPage(): void {
  if (stage !== "read") return
  setStage("follow")
  stageTimer = window.setTimeout(() => {
    playback?.setPlaying(false)
    guide?.openFinale()
  }, FINALE_DELAY_MS)
}

function mountLocaleSwitch(): void {
  if (document.querySelector(".lang-switch")) return
  const group = document.createElement("div")
  group.className = "lang-switch"
  group.setAttribute("role", "group")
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
  bar.className = "demo-chrome board"
  document.body.append(bar)
}

function syncChrome(): void {
  const bar = document.querySelector(".demo-chrome")
  const hud = document.querySelector(".guide-hud")
  const how = document.querySelector(".guide-how")
  const play = document.querySelector(".guide-play")
  const speedButton = document.querySelector(".guide-speed")
  const lang = document.querySelector(".lang-switch")
  const theme = document.querySelector(".theme-toggle")
  if (!bar || !hud || !how || !play || !speedButton || !lang || !theme) return
  bar.append(lang, theme, how, hud, play, speedButton)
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

window.addEventListener("scroll", trackSection, { passive: true })

onLocaleChange((_locale: Locale) => {
  boot()
})

boot()

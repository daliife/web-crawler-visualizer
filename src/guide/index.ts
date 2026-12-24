import { getLocale } from "../i18n/locale"
import { ui } from "../i18n/ui"
import { syncPagePad } from "../viewport"
import { fragmentFromKey, type Fragment, type FragmentKind } from "./fragment"
import { ICON_HELP, ICON_PAUSE, ICON_PLAY } from "./icons"

const INTRO_KEY = "crawler-demo-intro-seen"
const RECENT_LIMIT = 3
const SKIP_COUNT = 3

export type Guide = {
  introOpen: boolean
  setAim: (key: string | null) => void
  addKeep: (key: string) => void
  setPlaying: (playing: boolean) => void
  onIntroOpen: (listener: () => void) => void
  onIntroClose: (listener: () => void) => void
  onPlayToggle: (listener: () => void) => void
  destroy: () => void
}

export function mountGuide(): Guide {
  const copy = ui(getLocale())
  const recapIdle = document.querySelector("[data-recap-summary]")?.textContent ?? ""
  const seen = localStorage.getItem(INTRO_KEY) === "1"
  const openListeners: Array<() => void> = []
  const closeListeners: Array<() => void> = []
  const playListeners: Array<() => void> = []
  const kept = new Map<string, Fragment>()
  const counts: Record<FragmentKind, number> = {
    link: 0,
    citation: 0,
    identifier: 0,
    phrase: 0,
  }

  const how = document.createElement("button")
  how.type = "button"
  how.className = "guide-how"
  how.innerHTML = `${ICON_HELP}<span>${copy.how}</span>`
  how.setAttribute("aria-label", copy.how)

  const play = document.createElement("button")
  play.type = "button"
  play.className = "guide-play"
  play.innerHTML = `${ICON_PLAY}<span>${copy.play}</span>`
  play.title = copy.playHint
  play.setAttribute("aria-label", copy.play)

  const legend = document.createElement("aside")
  legend.className = "guide-legend"
  legend.setAttribute("aria-label", copy.legendTitle)
  legend.innerHTML = `
    <h2 class="guide-legend__title">${copy.legendTitle}</h2>
    <ul class="guide-legend__keys">
      <li><span class="guide-key guide-key--body" aria-hidden="true"></span><span>${copy.legendSpider}</span></li>
      <li><span class="guide-key guide-key--look" aria-hidden="true">Aa</span><span>${copy.legendLook}</span></li>
      <li><span class="guide-key guide-key--keep" aria-hidden="true">Aa</span><span>${copy.legendKeep}</span></li>
      <li><span class="guide-key guide-key--skip" aria-hidden="true">Aa</span><span>${copy.legendSkip}</span></li>
    </ul>
    <ul class="guide-legend__kinds">
      <li><span class="guide-chip" data-kind="link">${copy.legendLinks}</span></li>
      <li><span class="guide-chip" data-kind="identifier">${copy.legendNames}</span></li>
      <li><span class="guide-chip" data-kind="citation">${copy.legendCitations}</span></li>
      <li><span class="guide-chip" data-kind="phrase">${copy.legendText}</span></li>
    </ul>
  `

  const panel = document.createElement("aside")
  panel.className = "guide-extract"
  panel.setAttribute("aria-label", copy.extractTitle)
  panel.innerHTML = `
    <h2 class="guide-extract__title">${copy.extractTitle}</h2>
    <p class="guide-progress">
      <span data-progress-label>${copy.progressLabel(0, 0)}</span>
      <span class="guide-progress__track" aria-hidden="true"><span class="guide-progress__fill" data-progress-fill></span></span>
    </p>
    <p class="guide-extract__status" data-extract-status>${copy.extractWait}</p>
    <div class="guide-extract__now" data-extract-now hidden>
      <p class="guide-extract__kicker" data-extract-kicker>${copy.extractNow}</p>
      <p class="guide-extract__text" data-extract-text></p>
      <p class="guide-extract__meta">
        <span class="guide-chip" data-extract-kind></span>
        <span class="guide-extract__reason" data-extract-reason></span>
      </p>
    </div>
    <p class="guide-extract__section" data-extract-counts>${copy.extractCounts}</p>
    <ul class="guide-bars" data-bars>
      <li><span class="guide-bars__label"><i class="guide-dot" data-kind="link"></i>${copy.links}</span><span class="guide-bars__track"><span class="guide-bars__fill guide-bars__fill--link" data-bar-link></span></span><strong data-count-link>0</strong></li>
      <li><span class="guide-bars__label"><i class="guide-dot" data-kind="identifier"></i>${copy.ids}</span><span class="guide-bars__track"><span class="guide-bars__fill guide-bars__fill--identifier" data-bar-identifier></span></span><strong data-count-identifier>0</strong></li>
      <li><span class="guide-bars__label"><i class="guide-dot" data-kind="citation"></i>${copy.citations}</span><span class="guide-bars__track"><span class="guide-bars__fill guide-bars__fill--citation" data-bar-citation></span></span><strong data-count-citation>0</strong></li>
      <li><span class="guide-bars__label"><i class="guide-dot" data-kind="phrase"></i>${copy.textRuns}</span><span class="guide-bars__track"><span class="guide-bars__fill guide-bars__fill--phrase" data-bar-phrase></span></span><strong data-count-phrase>0</strong></li>
      <li><span class="guide-bars__label"><i class="guide-dot guide-dot--skip"></i>${copy.skipped}</span><span class="guide-bars__track"><span class="guide-bars__fill guide-bars__fill--skip" data-bar-skip></span></span><strong data-count-skip>${SKIP_COUNT}</strong></li>
    </ul>
    <ol class="guide-extract__recent" data-extract-recent hidden></ol>
    <p class="guide-extract__live" data-extract-live aria-live="polite"></p>
  `

  const intro = document.createElement("div")
  intro.className = "guide-intro"
  intro.hidden = seen
  intro.innerHTML = `
    <div class="guide-intro__backdrop" data-intro-dismiss></div>
    <div class="guide-intro__card" role="dialog" aria-modal="true" aria-labelledby="guide-intro-title">
      <h2 id="guide-intro-title">${copy.introTitle}</h2>
      <p class="guide-intro__lead">${copy.introLead}</p>
      <p class="guide-intro__hint">${copy.introHint}</p>
      <ul class="guide-intro__marks">
        <li><span class="guide-key guide-key--body" aria-hidden="true"></span><span>${copy.legendSpider}</span></li>
        <li><span class="guide-key guide-key--look" aria-hidden="true">Aa</span><span>${copy.legendLook}</span></li>
        <li><span class="guide-key guide-key--keep" aria-hidden="true">Aa</span><span>${copy.legendKeep}</span></li>
        <li><span class="guide-key guide-key--skip" aria-hidden="true">Aa</span><span>${copy.legendSkip}</span></li>
      </ul>
      <button type="button" class="guide-intro__start" data-intro-dismiss>${copy.introStart}</button>
    </div>
  `

  const hud = document.createElement("div")
  hud.className = "guide-hud"
  hud.append(legend, panel)
  document.body.append(how, play, hud, intro)
  const padPage = () => syncPagePad()
  const hudResize = new ResizeObserver(padPage)
  hudResize.observe(hud)
  window.addEventListener("resize", padPage)
  padPage()

  const statusEl = panel.querySelector<HTMLElement>("[data-extract-status]")
  const nowEl = panel.querySelector<HTMLElement>("[data-extract-now]")
  const kickerEl = panel.querySelector<HTMLElement>("[data-extract-kicker]")
  const textEl = panel.querySelector<HTMLElement>("[data-extract-text]")
  const kindEl = panel.querySelector<HTMLElement>("[data-extract-kind]")
  const reasonEl = panel.querySelector<HTMLElement>("[data-extract-reason]")
  const recentEl = panel.querySelector<HTMLOListElement>("[data-extract-recent]")
  const liveEl = panel.querySelector<HTMLElement>("[data-extract-live]")
  const progressLabel = panel.querySelector<HTMLElement>("[data-progress-label]")
  const progressFill = panel.querySelector<HTMLElement>("[data-progress-fill]")
  const startBtn = intro.querySelector<HTMLButtonElement>("[data-intro-dismiss].guide-intro__start")
  if (!statusEl || !nowEl || !kickerEl || !textEl || !kindEl || !reasonEl || !recentEl || !liveEl || !progressLabel || !progressFill || !startBtn) {
    throw new Error("Guide markup is incomplete")
  }

  let introOpen = !seen
  let lastAim: string | null = null
  let lastKept: Fragment | null = null

  const setIntroOpen = (open: boolean) => {
    if (introOpen === open) return
    introOpen = open
    intro.hidden = !open
    document.body.classList.toggle("guide-intro-open", open)
    if (open) {
      startBtn.focus()
      for (const listener of openListeners) listener()
      return
    }
    localStorage.setItem(INTRO_KEY, "1")
    how.focus()
    for (const listener of closeListeners) listener()
  }

  const setCount = (name: string, value: number) => {
    const node = panel.querySelector(`[data-count-${name}]`)
    if (node) node.textContent = String(value)
  }

  const setBar = (name: string, value: number, max: number) => {
    const node = panel.querySelector<HTMLElement>(`[data-bar-${name}]`)
    if (node) node.style.width = `${max === 0 ? 0 : Math.round((value / max) * 100)}%`
  }

  const renderCounts = () => {
    const total = document.querySelectorAll("[data-scan]").length
    setCount("link", counts.link)
    setCount("identifier", counts.identifier)
    setCount("citation", counts.citation)
    setCount("phrase", counts.phrase)
    const max = Math.max(counts.link, counts.identifier, counts.citation, counts.phrase, SKIP_COUNT, 1)
    setBar("link", counts.link, max)
    setBar("identifier", counts.identifier, max)
    setBar("citation", counts.citation, max)
    setBar("phrase", counts.phrase, max)
    setBar("skip", SKIP_COUNT, max)
    progressLabel.textContent = copy.progressLabel(kept.size, total)
    progressFill.style.width = `${total === 0 ? 0 : Math.round((kept.size / total) * 100)}%`
    const recap = document.querySelector("[data-recap-summary]")
    if (recap) {
      recap.textContent =
        kept.size === 0
          ? recapIdle
          : copy.recapSummary(kept.size, counts.link, counts.identifier, counts.citation, counts.phrase)
    }
  }

  const showFragment = (fragment: Fragment, mode: "analyzing" | "kept") => {
    nowEl.hidden = false
    statusEl.hidden = true
    kickerEl.textContent = mode === "analyzing" ? copy.extractNow : copy.extractStored
    textEl.textContent = fragment.text
    kindEl.textContent = copy.kind[fragment.kind]
    kindEl.dataset.kind = fragment.kind
    reasonEl.hidden = mode === "analyzing"
    reasonEl.textContent = mode === "analyzing" ? "" : copy.reason[fragment.kind]
    nowEl.dataset.mode = mode
  }

  const renderRecent = () => {
    const items = [...kept.values()].slice(-RECENT_LIMIT).reverse()
    recentEl.hidden = items.length === 0
    recentEl.replaceChildren(
      ...items.map((fragment) => {
        const item = document.createElement("li")
        item.innerHTML = `<span class="guide-chip" data-kind="${fragment.kind}">${copy.kind[fragment.kind]}</span> ${escapeHtml(fragment.text)}`
        return item
      }),
    )
  }

  const onHow = () => setIntroOpen(true)
  const onPlay = () => {
    for (const listener of playListeners) listener()
  }
  const onIntroClick = (event: Event) => {
    const target = event.target
    if (target instanceof HTMLElement && target.hasAttribute("data-intro-dismiss")) setIntroOpen(false)
  }
  const onIntroKey = (event: KeyboardEvent) => {
    if (event.key === "Escape") {
      event.preventDefault()
      setIntroOpen(false)
      return
    }
    if (event.key !== "Tab") return
    const focusable = [...intro.querySelectorAll<HTMLElement>("button")]
    if (focusable.length === 0) return
    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    if (!first || !last) return
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }

  how.addEventListener("click", onHow)
  play.addEventListener("click", onPlay)
  intro.addEventListener("click", onIntroClick)
  intro.addEventListener("keydown", onIntroKey)

  if (introOpen) {
    document.body.classList.add("guide-intro-open")
    queueMicrotask(() => startBtn.focus())
  }

  renderCounts()

  return {
    get introOpen() {
      return introOpen
    },
    setAim(key) {
      if (key === lastAim) return
      lastAim = key
      if (!key) {
        if (lastKept) {
          showFragment(lastKept, "kept")
          return
        }
        nowEl.hidden = true
        statusEl.hidden = false
        statusEl.textContent = kept.size ? copy.extractScroll : copy.extractWait
        return
      }
      const fragment = fragmentFromKey(key)
      if (!fragment) return
      showFragment(fragment, "analyzing")
    },
    addKeep(key) {
      if (kept.has(key)) return
      const fragment = fragmentFromKey(key)
      if (!fragment) return
      kept.set(key, fragment)
      counts[fragment.kind] += 1
      lastKept = fragment
      renderCounts()
      renderRecent()
      showFragment(fragment, "kept")
      liveEl.textContent = copy.liveStored(copy.kind[fragment.kind], fragment.text)
    },
    setPlaying(playing) {
      const label = playing ? copy.pause : copy.play
      play.innerHTML = `${playing ? ICON_PAUSE : ICON_PLAY}<span>${label}</span>`
      play.setAttribute("aria-label", label)
      play.setAttribute("aria-pressed", playing ? "true" : "false")
      play.classList.toggle("is-playing", playing)
    },
    onIntroOpen(listener) {
      openListeners.push(listener)
    },
    onIntroClose(listener) {
      closeListeners.push(listener)
    },
    onPlayToggle(listener) {
      playListeners.push(listener)
    },
    destroy() {
      how.removeEventListener("click", onHow)
      play.removeEventListener("click", onPlay)
      intro.removeEventListener("click", onIntroClick)
      intro.removeEventListener("keydown", onIntroKey)
      how.remove()
      play.remove()
      hud.remove()
      intro.remove()
      hudResize.disconnect()
      window.removeEventListener("resize", padPage)
      document.body.classList.remove("guide-intro-open")
      syncPagePad()
    },
  }
}

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
}

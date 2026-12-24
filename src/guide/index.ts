import { getLocale } from "../i18n/locale"
import { ui, type Stage } from "../i18n/ui"
import { syncPagePad } from "../viewport"
import { createDialog } from "./dialog"
import { createFinale } from "./finale"
import { elementFromKey, fragmentFromKey, type Fragment, type FragmentKind } from "./fragment"
import { ICON_HELP, ICON_PAUSE, ICON_PLAY, ICON_REPLAY } from "./icons"
import { sceneStep, SPIDER_GLYPH } from "./illustrations"

const INTRO_KEY = "crawler-demo-intro-seen"
const STAGES: Stage[] = ["open", "read", "follow"]
const ADDRESS = "wiki.example"
const LONG_PIECE = 34
const INDEX_KINDS = ["phrase", "identifier", "citation"] as const

type Verdict = "checking" | "indexed" | "queued" | "duplicate" | "out" | "unread"

export type GuideHandlers = {
  onIntroOpen: () => void
  onIntroClose: () => void
  onPlayToggle: () => void
  onSpeed: () => void
  onInspect: () => void
  onReplay: () => void
}

export type Guide = {
  readonly introOpen: boolean
  readonly allRead: boolean
  setAim: (key: string | null) => void
  addKeep: (key: string) => void
  /** True the first time a kind of piece shows up, so the spider can slow down for it. */
  isNew: (key: string) => boolean
  setStage: (stage: Stage) => void
  setPlaying: (playing: boolean) => void
  setSpeed: (speed: number) => void
  openFinale: () => void
  destroy: () => void
}

export function mountGuide(handlers: GuideHandlers): Guide {
  const copy = ui(getLocale())
  const recap = document.querySelector("[data-recap-summary]")
  const total = document.querySelectorAll("[data-scan]").length
  const read = new Map<string, Fragment>()
  const queue: string[] = []
  const verdicts = new Map<string, Verdict>()
  const counts: Record<FragmentKind, number> = { link: 0, citation: 0, identifier: 0, phrase: 0, skip: 0 }

  let stage: Stage = "open"
  let playing = false
  let lastAim: string | null = null
  let inspected: HTMLElement | null = null

  const how = button("guide-how", `${ICON_HELP}<span>${copy.how}</span>`, copy.how)
  const play = button("guide-play", "", copy.play)
  play.title = copy.playHint
  const speed = button("guide-speed", "1×", copy.speed(1))

  const hud = document.createElement("div")
  hud.className = "guide-hud"
  hud.innerHTML = `
    <section class="hud-crawl" aria-label="${copy.crawlLabel}">
      <div class="thread">
        <span class="thread-spider">${SPIDER_GLYPH}</span>
        <ol>${STAGES.map((name) => `<li data-stage="${name}">${copy.stage[name]}</li>`).join("")}</ol>
      </div>
      <div class="hud-now" data-now data-verdict="queued">
        <p class="hud-now__top"><strong data-now-verdict></strong><span data-progress></span></p>
        <p class="hud-now__text"><mark data-now-text></mark></p>
        <p class="hud-now__reason" data-now-reason></p>
      </div>
    </section>
    <section class="hud-results" aria-label="${copy.resultsLabel}">
      <div class="hud-bin">
        <h2><span>${copy.index}</span><strong data-count="index">0</strong></h2>
        <ul class="hud-kinds">
          ${INDEX_KINDS.map((kind) => `<li data-row="${kind}"><span>${copy.indexRows[kind]}</span><i class="ticks" data-kind="${kind}"></i><strong data-count="${kind}">0</strong></li>`).join("")}
        </ul>
      </div>
      <div class="hud-bin hud-bin--out">
        <h2><span>${copy.out}</span><strong data-count="skip">0</strong></h2>
      </div>
      <div class="hud-bin hud-bin--queue">
        <h2><span>${copy.queue}</span><strong data-count="queue">0</strong></h2>
        <ol class="hud-queue" data-queue><li class="is-empty">${copy.queueEmpty}</li></ol>
      </div>
    </section>
    <p class="visually-hidden" data-live aria-live="polite"></p>
  `
  document.body.append(how, hud, play, speed)

  const need = <T extends HTMLElement = HTMLElement>(selector: string): T => {
    const el = hud.querySelector<T>(selector)
    if (!el) throw new Error(`Guide markup is missing ${selector}`)
    return el
  }
  const nowEl = need("[data-now]")
  const verdictEl = need("[data-now-verdict]")
  const progressEl = need("[data-progress]")
  const textEl = need("[data-now-text]")
  const reasonEl = need("[data-now-reason]")
  const queueEl = need("[data-queue]")
  const liveEl = need("[data-live]")

  const intro = createDialog({
    titleId: "guide-intro-title",
    html: `
      <h2 id="guide-intro-title">${copy.introTitle}</h2>
      <p class="guide-dialog__lead">${copy.introLead}</p>
      <ol class="intro-steps">
        ${STAGES.map(
          (name) => `<li>${sceneStep(name)}<div><h3>${copy.introSteps[name].title}</h3><p>${copy.introSteps[name].text}</p></div></li>`,
        ).join("")}
      </ol>
      <div class="guide-dialog__actions">
        <button type="button" class="guide-button guide-button--main" data-dismiss data-autofocus>${ICON_PLAY}<span>${copy.introStart}</span></button>
        <p>${copy.introHint}</p>
      </div>
    `,
    onOpen: handlers.onIntroOpen,
    onClose() {
      localStorage.setItem(INTRO_KEY, "1")
      handlers.onIntroClose()
    },
  })
  const finale = createFinale(copy, handlers.onReplay)

  const padPage = () => syncPagePad()
  const hudResize = new ResizeObserver(padPage)
  hudResize.observe(hud)
  window.addEventListener("resize", padPage)

  const setCount = (name: string, value: number) => {
    need(`[data-count="${name}"]`).textContent = String(value)
    hud.querySelector<HTMLElement>(`.ticks[data-kind="${name}"]`)?.style.setProperty("--n", String(value))
  }

  const render = () => {
    setCount("phrase", counts.phrase)
    setCount("identifier", counts.identifier)
    setCount("citation", counts.citation)
    setCount("index", counts.phrase + counts.identifier + counts.citation)
    setCount("queue", queue.length)
    setCount("skip", counts.skip)
    progressEl.innerHTML = `<span aria-hidden="true">${read.size}/${total}</span><span class="visually-hidden">${copy.progressLabel(read.size, total)}</span>`
    hud.style.setProperty("--done", String(read.size / total))
    const kept = read.size - counts.skip
    if (recap && kept > 0) {
      recap.textContent = copy.recapSummary(kept, counts.link, counts.identifier, counts.citation, counts.phrase)
    }
  }

  const show = (fragment: Fragment, verdict: Verdict) => {
    nowEl.dataset.verdict = verdict
    verdictEl.textContent = copy.verdict[verdict]
    textEl.dataset.kind = fragment.kind
    textEl.textContent = fragment.text
    textEl.parentElement?.classList.toggle("is-long", fragment.text.length > LONG_PIECE)
    if (verdict === "duplicate") reasonEl.textContent = copy.reasonDuplicate
    else if (fragment.kind === "skip") reasonEl.textContent = fragment.skip ? copy.reasonSkip[fragment.skip] : ""
    else reasonEl.textContent = copy.reason[fragment.kind]
    hud.querySelectorAll<HTMLElement>("[data-row]").forEach((row) => {
      row.classList.toggle("is-active", row.dataset.row === fragment.kind)
    })
  }

  /** Before and after the reading, the panel talks about an address instead of a piece. */
  const showAddress = (title: string, address: string, text: string) => {
    nowEl.dataset.verdict = "queued"
    verdictEl.textContent = title
    textEl.dataset.kind = "link"
    textEl.textContent = address
    textEl.parentElement?.classList.remove("is-long")
    reasonEl.textContent = text
  }

  const clearInspected = () => {
    inspected?.classList.remove("is-inspected")
    inspected = null
  }

  const syncPlay = () => {
    const done = stage === "follow"
    const label = done ? copy.replay : playing ? copy.pause : copy.play
    play.innerHTML = `${done ? ICON_REPLAY : playing ? ICON_PAUSE : ICON_PLAY}<span>${label}</span>`
    play.setAttribute("aria-label", label)
    play.classList.toggle("is-playing", playing && !done)
  }

  const onPageClick = (event: MouseEvent) => {
    const target = event.target instanceof Element ? event.target.closest<HTMLElement>("[data-scan-key]") : null
    const key = target?.dataset.scanKey
    const fragment = key ? fragmentFromKey(key) : null
    if (!target || !key || !fragment) return
    event.preventDefault()
    handlers.onInspect()
    clearInspected()
    inspected = target
    target.classList.add("is-inspected")
    show(fragment, verdicts.get(key) ?? "unread")
    liveEl.textContent = `${verdictEl.textContent}: ${fragment.text}. ${reasonEl.textContent}`
  }

  const app = document.querySelector<HTMLElement>("#app")
  app?.addEventListener("click", onPageClick)
  how.addEventListener("click", () => intro.open())
  play.addEventListener("click", handlers.onPlayToggle)
  speed.addEventListener("click", handlers.onSpeed)

  render()
  syncPlay()
  padPage()
  if (localStorage.getItem(INTRO_KEY) !== "1") intro.open()

  return {
    get introOpen() {
      return intro.isOpen
    },
    get allRead() {
      return read.size >= total
    },
    setAim(key) {
      if (key === lastAim) return
      lastAim = key
      if (!key) return
      const fragment = fragmentFromKey(key)
      if (!fragment) return
      clearInspected()
      show(fragment, "checking")
    },
    addKeep(key) {
      const fragment = read.has(key) ? null : fragmentFromKey(key)
      if (!fragment) return
      read.set(key, fragment)
      counts[fragment.kind] += 1
      let verdict: Verdict = "indexed"
      if (fragment.kind === "skip") verdict = "out"
      else if (fragment.kind === "link" && fragment.address) {
        const known = queue.includes(fragment.address)
        verdict = known ? "duplicate" : "queued"
        if (!known) {
          queue.push(fragment.address)
          addToQueue(queueEl, fragment.address)
          sendToQueue(elementFromKey(key), need(".hud-bin--queue h2"))
        }
      }
      verdicts.set(key, verdict)
      render()
      show(fragment, verdict)
    },
    isNew(key) {
      const fragment = fragmentFromKey(key)
      return Boolean(fragment && (fragment.kind === "skip" || counts[fragment.kind] === 0))
    },
    setStage(next) {
      stage = next
      const at = STAGES.indexOf(next)
      hud.querySelectorAll<HTMLElement>("[data-stage]").forEach((el, i) => {
        el.classList.toggle("is-done", i < at)
        if (i === at) el.setAttribute("aria-current", "step")
        else el.removeAttribute("aria-current")
      })
      hud.dataset.at = next
      if (next === "open") showAddress(copy.waiting, ADDRESS, copy.stageHint.open)
      if (next === "follow") {
        hud.querySelectorAll("[data-row]").forEach((row) => row.classList.remove("is-active"))
        showAddress(copy.nextPage, queue[0] ?? ADDRESS, copy.stageHint.follow)
      }
      liveEl.textContent = copy.stageHint[next]
      syncPlay()
    },
    setPlaying(next) {
      playing = next
      syncPlay()
    },
    setSpeed(value) {
      speed.textContent = `${value}×`
      speed.setAttribute("aria-label", copy.speed(value))
      speed.title = copy.speed(value)
    },
    openFinale() {
      finale.open({ read: [...read.values()], queue })
    },
    destroy() {
      app?.removeEventListener("click", onPageClick)
      window.removeEventListener("resize", padPage)
      hudResize.disconnect()
      for (const node of [how, hud, play, speed]) node.remove()
      intro.destroy()
      finale.destroy()
    },
  }
}

function button(className: string, html: string, label: string): HTMLButtonElement {
  const el = document.createElement("button")
  el.type = "button"
  el.className = className
  el.innerHTML = html
  el.setAttribute("aria-label", label)
  return el
}

function addToQueue(list: HTMLElement, address: string): void {
  list.querySelector(".is-empty")?.remove()
  const item = document.createElement("li")
  item.textContent = address
  list.append(item)
}

/** One small dot travels from a new link to the list, so the list visibly comes from the page. */
function sendToQueue(from: HTMLElement | null, to: HTMLElement): void {
  if (!from || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
  const a = from.getBoundingClientRect()
  const b = to.getBoundingClientRect()
  const dot = document.createElement("span")
  dot.className = "guide-courier"
  document.body.append(dot)
  const at = (x: number, y: number) => `translate(${x}px, ${y}px)`
  const flight = dot.animate(
    [
      { transform: at(a.left + a.width / 2, a.top + a.height / 2), opacity: 1 },
      { transform: at(b.left + 4, b.top + b.height / 2), opacity: 1, offset: 0.9 },
      { transform: at(b.left + 4, b.top + b.height / 2), opacity: 0 },
    ],
    { duration: 850, easing: "cubic-bezier(0.45, 0, 0.2, 1)" },
  )
  flight.onfinish = () => dot.remove()
  flight.oncancel = () => dot.remove()
}

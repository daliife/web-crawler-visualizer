import type { UiCopy } from "../i18n/ui"
import { createDialog } from "./dialog"
import { elementFromKey, type Fragment } from "./fragment"
import { ICON_REPLAY, ICON_SEARCH } from "./icons"
import { SPIDER_GLYPH } from "./illustrations"
import { esc as escapeHtml } from "../article/markup"

export type VisitResult = {
  read: Fragment[]
  queue: string[]
}

export type Finale = {
  open: (result: VisitResult) => void
  close: () => void
  destroy: () => void
}

const SNIPPET_SIDE = 58

/** The end of the visit: where the crawler goes next, and what the saved pieces are for. */
export function createFinale(copy: UiCopy, onReplay: () => void): Finale {
  const dialog = createDialog({
    titleId: "guide-finale-title",
    html: `
      <h2 id="guide-finale-title">${copy.finaleTitle}</h2>
      <p class="guide-dialog__lead" data-finale-lead></p>
      <div class="finale-body">
      <ol class="finale-path" data-finale-path></ol>
      <section class="finale-search">
        <h3>${copy.searchTitle}</h3>
        <p>${copy.searchLead}</p>
        <div class="finale-search__terms">
          ${copy.searchTerms.map((term) => `<button type="button" aria-pressed="false" data-term="${escapeHtml(term)}">${escapeHtml(term)}</button>`).join("")}
        </div>
        <div class="finale-search__engine">
          <p class="finale-search__box" aria-hidden="true">${ICON_SEARCH}<span data-finale-query></span></p>
          <div class="finale-search__result" data-finale-result aria-live="polite"></div>
        </div>
      </section>
      </div>
      <div class="guide-dialog__actions">
        <button type="button" class="guide-button guide-button--main" data-replay data-autofocus>${ICON_REPLAY}<span>${copy.finaleReplay}</span></button>
        <button type="button" class="guide-button" data-dismiss>${copy.finaleClose}</button>
      </div>
    `,
  })
  const { card } = dialog
  const leadEl = card.querySelector<HTMLElement>("[data-finale-lead]")
  const pathEl = card.querySelector<HTMLElement>("[data-finale-path]")
  const resultEl = card.querySelector<HTMLElement>("[data-finale-result]")
  const queryEl = card.querySelector<HTMLElement>("[data-finale-query]")
  if (!queryEl || !leadEl || !pathEl || !resultEl) throw new Error("Finale markup is incomplete")

  let read: Fragment[] = []

  const search = (term: string) => {
    queryEl.textContent = term
    card.querySelectorAll<HTMLElement>("[data-term]").forEach((button) => {
      button.setAttribute("aria-pressed", button.dataset.term === term ? "true" : "false")
    })
    const match = (fragment: Fragment) => fragment.text.toLowerCase().includes(term.toLowerCase())
    const hit = read.find((fragment) => fragment.kind !== "skip" && match(fragment))
    if (hit) {
      const title = document.querySelector(".page h1")?.textContent ?? ""
      resultEl.innerHTML = `
        <p class="finale-search__count">${copy.searchFound}</p>
        <p class="finale-search__title">${escapeHtml(title)}</p>
        <p class="finale-search__snippet">${snippet(hit, term)}</p>`
      return
    }
    const out = read.some((fragment) => fragment.kind === "skip" && match(fragment))
    resultEl.innerHTML = `<p class="finale-search__none">${out ? copy.searchOut : copy.searchUnread}</p>`
  }

  card.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) return
    const term = event.target.closest<HTMLElement>("[data-term]")?.dataset.term
    if (term) search(term)
    if (event.target.closest("[data-replay]")) onReplay()
  })

  return {
    open(result) {
      read = result.read
      const out = read.filter((fragment) => fragment.kind === "skip").length
      const saved = read.filter((fragment) => fragment.kind !== "skip" && fragment.kind !== "link").length
      leadEl.textContent = copy.finaleLead(saved, out, result.queue.length)
      pathEl.innerHTML = [
        `<li class="is-done"><span></span>${copy.finaleHere}</li>`,
        ...result.queue.map(
          (address, i) =>
            `<li class="${i === 0 ? "is-next" : ""}"><span>${i === 0 ? SPIDER_GLYPH : ""}</span>wiki.example${escapeHtml(address)}</li>`,
        ),
      ].join("")
      search(copy.searchTerms[0] ?? "")
      dialog.open()
    },
    close: dialog.close,
    destroy: dialog.destroy,
  }
}

function snippet(fragment: Fragment, term: string): string {
  const block = elementFromKey(fragment.key)?.closest("p, li, td")
  const text = (block?.textContent ?? fragment.text).replace(/\s+/g, " ").trim()
  const at = Math.max(0, text.toLowerCase().indexOf(term.toLowerCase()))
  const from = at <= SNIPPET_SIDE ? 0 : text.indexOf(" ", at - SNIPPET_SIDE) + 1
  const end = at + term.length
  const to = end + SNIPPET_SIDE >= text.length ? text.length : text.lastIndexOf(" ", end + SNIPPET_SIDE)
  return [
    from > 0 ? "… " : "",
    escapeHtml(text.slice(from, at)),
    `<mark>${escapeHtml(text.slice(at, end))}</mark>`,
    escapeHtml(text.slice(end, Math.max(end, to))),
    to < text.length ? " …" : "",
  ].join("")
}

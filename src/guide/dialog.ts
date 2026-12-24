export type Dialog = {
  readonly isOpen: boolean
  readonly card: HTMLElement
  open: () => void
  close: () => void
  destroy: () => void
}

type DialogOptions = {
  titleId: string
  html: string
  onOpen?: () => void
  onClose?: () => void
}

/** A modal card. Any element with `data-dismiss` closes it; `data-autofocus` gets focus. */
export function createDialog(options: DialogOptions): Dialog {
  const el = document.createElement("div")
  el.className = "guide-dialog"
  el.hidden = true
  el.innerHTML = `
    <div class="guide-dialog__backdrop" data-dismiss></div>
    <div class="guide-dialog__card board" role="dialog" aria-modal="true" aria-labelledby="${options.titleId}">${options.html}</div>
  `
  document.body.append(el)
  const card = el.querySelector<HTMLElement>(".guide-dialog__card")
  if (!card) throw new Error("Dialog markup is incomplete")

  let isOpen = false
  let returnTo: HTMLElement | null = null

  const close = () => {
    if (!isOpen) return
    isOpen = false
    el.hidden = true
    document.body.classList.remove("guide-dialog-open")
    if (returnTo?.isConnected) returnTo.focus({ preventScroll: true })
    options.onClose?.()
  }

  const open = () => {
    if (isOpen) return
    isOpen = true
    returnTo = document.activeElement instanceof HTMLElement ? document.activeElement : null
    el.hidden = false
    el.scrollTop = 0
    document.body.classList.add("guide-dialog-open")
    card.querySelector<HTMLElement>("[data-autofocus]")?.focus({ preventScroll: true })
    options.onOpen?.()
  }

  el.addEventListener("click", (event) => {
    if (event.target instanceof Element && event.target.closest("[data-dismiss]")) close()
  })
  el.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      event.preventDefault()
      close()
      return
    }
    if (event.key !== "Tab") return
    const items = [...card.querySelectorAll<HTMLElement>("button")]
    const first = items[0]
    const last = items[items.length - 1]
    if (!first || !last) return
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  })

  return {
    get isOpen() {
      return isOpen
    },
    card,
    open,
    close,
    destroy() {
      if (isOpen) document.body.classList.remove("guide-dialog-open")
      isOpen = false
      el.remove()
    },
  }
}

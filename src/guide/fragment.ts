export type FragmentKind = "link" | "citation" | "identifier" | "phrase" | "skip"
export type SkipReason = "menu" | "cookie" | "ad"

export type Fragment = {
  key: string
  text: string
  kind: FragmentKind
  /** Address a link adds to the queue, such as `/links`. */
  address: string | null
  skip: SkipReason | null
}

const KINDS = new Set<string>(["link", "citation", "identifier", "phrase", "skip"])
const SKIPS = new Set<string>(["menu", "cookie", "ad"])

export function elementFromKey(key: string): HTMLElement | null {
  return document.querySelector<HTMLElement>(`[data-scan-key="${CSS.escape(key)}"]`)
}

export function fragmentFromKey(key: string): Fragment | null {
  const el = elementFromKey(key)
  if (!el) return null
  const text = (el.textContent ?? "").replace(/\s+/g, " ").trim()
  if (!text) return null
  const kind = el.dataset.scanKind ?? ""
  const skip = el.dataset.skip ?? ""
  const href = el instanceof HTMLAnchorElement ? el.getAttribute("href") : null
  return {
    key,
    text,
    kind: KINDS.has(kind) ? (kind as FragmentKind) : "phrase",
    address: href ? `/${href.replace(/^#/, "")}` : null,
    skip: SKIPS.has(skip) ? (skip as SkipReason) : null,
  }
}

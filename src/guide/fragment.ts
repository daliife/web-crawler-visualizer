export type FragmentKind = "link" | "citation" | "identifier" | "phrase"

export type Fragment = {
  key: string
  text: string
  kind: FragmentKind
  href: string | null
}

const KINDS = new Set<FragmentKind>(["link", "citation", "identifier", "phrase"])

export function fragmentFromKey(key: string): Fragment | null {
  const el = document.querySelector<HTMLElement>(`[data-scan-key="${CSS.escape(key)}"]`)
  if (!el) return null
  const text = (el.textContent ?? "").replace(/\s+/g, " ").trim()
  if (!text) return null
  return {
    key,
    text,
    kind: kindOf(el),
    href: el instanceof HTMLAnchorElement ? el.getAttribute("href") : null,
  }
}

function kindOf(el: HTMLElement): FragmentKind {
  const raw = el.dataset.scanKind
  if (raw && KINDS.has(raw as FragmentKind)) return raw as FragmentKind
  if (el instanceof HTMLAnchorElement) return "link"
  if (el.classList.contains("cite")) return "citation"
  if (el.tagName === "CODE") return "identifier"
  return "phrase"
}

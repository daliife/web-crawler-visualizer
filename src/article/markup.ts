import type { SkipReason } from "../guide/fragment"

export function esc(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
}

export function link(text: string, href: string): string {
  return `<a href="${esc(href)}" data-scan data-scan-kind="link">${esc(text)}</a>`
}

export function cite(text: string): string {
  return `<span class="cite" data-scan data-scan-kind="citation">[${esc(text)}]</span>`
}

export function ident(text: string): string {
  return `<code data-scan data-scan-kind="identifier">${esc(text)}</code>`
}

export function phrase(text: string): string {
  return `<span data-scan data-scan-kind="phrase">${esc(text)}</span>`
}

/** Part of the page, but not of the article. The spider checks it and leaves it out. */
export function skip(reason: SkipReason, html: string): string {
  return `<span data-scan data-scan-kind="skip" data-skip="${reason}">${html}</span>`
}

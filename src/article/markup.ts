export function esc(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
}

export function link(text: string, href: string): string {
  return `<a href="${esc(href)}" data-scan>${esc(text)}</a>`
}

export function cite(text: string): string {
  return `<span class="cite" data-scan>${esc(text)}</span>`
}

export function ident(text: string): string {
  return `<code data-scan>${esc(text)}</code>`
}

export function phrase(text: string): string {
  return `<span data-scan>${esc(text)}</span>`
}

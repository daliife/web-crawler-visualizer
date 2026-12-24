import { esc } from "./markup"
import type { WikiCopy } from "./types"

const LOGO_WEB = "M20 3v34M3 20h34M8 8l24 24M32 8 8 32"

/** The mark of the made-up wiki: a globe that is also a web. */
export const LOGO = `
  <svg class="wiki-logo__mark" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true">
    <circle cx="20" cy="20" r="17"/><path d="${LOGO_WEB}"/>
    <path d="M20 13q3 3 5 2-1 3 2 5-3 2-2 5-3-1-5 2-2-3-5-2 1-3-2-5 3-2 2-5 2 1 5-2ZM20 7q5 5 9 4-1 4 4 9-5 5-4 9-4-1-9 4-5-5-9-4 1-4-4-9 5-5 4-9 4 1 9-4Z"/>
  </svg>`

/** A plain black diagram, the kind encyclopedias use. It stays on white in dark mode, as theirs do. */
export function crawlerFigure(copy: WikiCopy["figure"]): string {
  const label = (x: number, y: number, text: string, extra = "") => `<text x="${x}" y="${y}" ${extra}>${esc(text)}</text>`
  return `
    <svg class="infobox-figure" viewBox="0 0 280 214" role="img" aria-label="${esc(`${copy.web}, ${copy.list}, crawler, ${copy.index}`)}">
      <g fill="#fff" stroke="#000" stroke-width="1.4">
        <path d="M150 56c-14 4-24-3-25-11-12-1-16-15-5-20-2-12 14-19 24-12 8-10 28-10 34 0 12-6 30-1 29 11 14 1 17 18 4 23 0 11-18 15-27 8-8 8-27 8-34 1Z"/>
        <rect x="8" y="96" width="94" height="34"/>
        <rect x="142" y="96" width="98" height="34"/>
        <path d="M150 172v24c0 5 18 9 41 9s41-4 41-9v-24"/><ellipse cx="191" cy="172" rx="41" ry="9"/>
        <path fill="none" d="M191 61v28M102 113h33M191 130v26M142 122h-12v32H55v-17"/>
      </g>
      <path d="m191 96-4-10h8ZM142 113l-10-4v8ZM191 163l-4-10h8ZM55 130l-4 10h8Z"/>
      <g text-anchor="middle">
        ${label(166, 40, copy.web, 'font-size="13"')}
        ${label(55, 118, copy.list)}
        ${label(191, 118, "Crawler")}
        ${label(191, 196, copy.index)}
      </g>
      <g font-size="12" font-style="italic">
        ${label(198, 81, copy.page)}
        ${label(198, 147, copy.words)}
        ${label(68, 168, copy.links)}
      </g>
    </svg>`
}

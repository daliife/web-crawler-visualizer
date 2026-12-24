import type { Stage } from "../i18n/ui"

/** The same spider as the favicon (`public/favicon.svg`), centered on 0, facing down. */
const SPIDER = `
  <path class="art-leg" d="M-3-5-8-8V-13M-3-2-11-4V-9M-3 2-11 4V9M-3 5-8 8V13M3-5 8-8V-13M3-2 11-4V-9M3 2 11 4V9M3 5 8 8V13"/>
  <rect class="art-body" x="-5" y="-8" width="10" height="16" rx="1"/>
  <rect class="art-eye" x="-2" y="2" width="4" height="4"/>`

const spiderAt = (x: number, y: number, turn: number, scale: number, className = "") =>
  `<g class="${className}" transform="translate(${x} ${y}) rotate(${turn}) scale(${scale})">${SPIDER}</g>`

const smallPage = (y: number) =>
  `<rect class="art-page" x="584" y="${y}" width="50" height="50" rx="2"/>
   <path class="art-text" d="M593 ${y + 12}h20M593 ${y + 24}h32"/><path class="art-link" d="M605 ${y + 37}h20"/>
   <path class="art-thread" d="M625 ${y + 37}C680 ${y + 37} 690 ${y + 22} 762 ${y + 22}"/>`

/** One drawing, 762 wide. Each step shows its own third, so side by side they join into one picture. */
const SCENE = `
  <path class="art-thread" d="M0 90H300"/>
  <text class="art-label" x="112" y="78">wiki.example</text>
  ${spiderAt(74, 90, -90, 2.1)}

  <rect class="art-page" x="300" y="4" width="140" height="172" rx="3"/>
  <path class="art-title" d="M318 28h58"/>
  <path class="art-text" d="M318 52h28M318 74h104M318 96h48M372 118h12M318 162h84"/>
  <path class="art-phrase" d="M354 52h52"/>
  <path class="art-name" d="M376 96h44"/>
  <path class="art-link" d="M392 118h48M380 140h60"/>
  <path class="art-beam" d="m350 130 28-32"/>
  ${spiderAt(338, 138, -139, 1.6, "is-on-page")}

  <path class="art-thread" d="M440 118C490 118 500 29 584 29M440 140C500 140 510 90 584 90M440 140C500 142 510 151 584 151"/>
  ${smallPage(4)}${smallPage(65)}${smallPage(126)}
  ${spiderAt(535, 43, -121, 1.5)}`

const STEP_X: Record<Stage, number> = { open: 0, read: 254, follow: 508 }

export function sceneStep(stage: Stage): string {
  return `<svg class="art" viewBox="${STEP_X[stage]} 0 254 180" aria-hidden="true">${SCENE}</svg>`
}

export const SPIDER_GLYPH = `<svg class="guide-glyph" viewBox="-14 -14 28 28" aria-hidden="true">${SPIDER}</svg>`

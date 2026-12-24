import { getLocale } from "../i18n/locale"
import { ca } from "./ca"
import { en } from "./en"
import { es } from "./es"
import { esc, ident, link, phrase, skip } from "./markup"
import type { ArticleCopy } from "./types"

const COPY = { en, ca, es }

export function articleHtml(): string {
  const copy = COPY[getLocale()]
  return renderArticle(copy)
}

function renderArticle(copy: ArticleCopy): string {
  const pages = [
    ...copy.sections,
    {
      id: "notes",
      title: copy.referencesTitle,
      body: `<ol class="refs">${copy.references.map((item) => `<li>${item}</li>`).join("")}</ol>`,
    },
    {
      id: "recap",
      title: copy.recapTitle,
      body: `
        <div class="visit-recap">
          <p data-recap-summary>${esc(copy.recapIdle)}</p>
          <p>${esc(copy.recapSkip)}</p>
        </div>
      `,
    },
  ]

  return `
    <article class="page">
      <p class="hatnote">${esc(copy.hatnote)}</p>
      <h1>${esc(copy.title)}</h1>
      <aside class="skip-chrome" data-skip aria-label="${esc(copy.skipHeading)}">
        <p class="skip-chrome__label">${esc(copy.skipHeading)}</p>
        <nav class="skip-chrome__nav">
          ${copy.skipNav.map((item) => skip(item)).join(" · ")}
        </nav>
        <p class="skip-chrome__cookie">${skip(copy.skipCookie)}</p>
        <p class="skip-chrome__script">${skip(copy.skipScript)}</p>
        <p class="skip-chrome__note">${esc(copy.skipExplain)}</p>
      </aside>
      <table class="infobox">
        <caption>${esc(copy.caption)}</caption>
        <tbody>
          <tr>
            <th scope="row">${esc(copy.typeLabel)}</th>
            <td>${phrase(copy.typeValue)}</td>
          </tr>
          <tr>
            <th scope="row">${esc(copy.inputLabel)}</th>
            <td>${phrase(copy.inputUrl)} ${esc(copy.inputAnd)} ${phrase(copy.inputHeaders)}</td>
          </tr>
          <tr>
            <th scope="row">${esc(copy.keepsLabel)}</th>
            <td>${phrase(copy.keepsText)}, ${phrase(copy.keepsIds)}, ${link(copy.keepsLinks, "#links")}</td>
          </tr>
          <tr>
            <th scope="row">${esc(copy.skipsLabel)}</th>
            <td>${phrase(copy.skipsScripts)}, ${phrase(copy.skipsCookies)}</td>
          </tr>
          <tr>
            <th scope="row">${esc(copy.exampleLabel)}</th>
            <td>${ident(copy.exampleValue)}</td>
          </tr>
        </tbody>
      </table>
      <p class="lede">${esc(copy.lede)}</p>
      <nav class="toc" aria-label="${esc(copy.toc)}">
        <div class="toc-title">${esc(copy.toc)}</div>
        <ol>
          ${pages.map((section) => `<li><a href="#${section.id}">${esc(section.title)}</a></li>`).join("\n")}
        </ol>
      </nav>
      ${pages.map((section) => `<h2 id="${section.id}">${esc(section.title)}</h2>${section.body}`).join("\n")}
    </article>
  `
}

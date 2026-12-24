import { getLocale } from "../i18n/locale"
import { ca } from "./ca"
import { en } from "./en"
import { es } from "./es"
import { esc, ident, link, phrase, skip } from "./markup"
import { LOGO, crawlerFigure } from "./figure"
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

  const { wiki } = copy
  const words = (items: string[]) => items.map((item) => `<span>${esc(item)}</span>`).join(" ")
  const [opening, name, joining, otherName, rest] = copy.lede

  return `
    <div class="wiki">
      <header class="wiki-header" aria-hidden="true">
        <svg class="wiki-burger" viewBox="0 0 20 20" fill="currentColor"><path d="M1 3h18v2H1zM1 9h18v2H1zM1 15h18v2H1z"/></svg>
        <div class="wiki-logo">${LOGO}<div><b>Aranea</b><small>${esc(wiki.tagline)}</small></div></div>
        <div class="wiki-search">
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2"><circle cx="8" cy="8" r="5.5"/><path d="m12.5 12.5 6 6"/></svg>
          <span>${esc(wiki.searchHint)}</span><b>${esc(wiki.search)}</b>
        </div>
        <div class="wiki-account">${words(wiki.account)}</div>
      </header>
      <div class="wiki-body">
        <nav class="toc" aria-label="${esc(copy.toc)}">
          <div class="toc-title">${esc(copy.toc)}</div>
          <ul>
            <li><a href="#top" aria-current="true">${esc(wiki.top)}</a></li>
            ${pages.map((section) => `<li><a href="#${section.id}">${esc(section.title)}</a></li>`).join("\n")}
          </ul>
        </nav>
        <article class="page" id="top">
          <div class="page-title">
            <h1>${esc(copy.title)}</h1>
            <span class="page-languages" aria-hidden="true"><i>文A</i>${esc(wiki.languages)}</span>
          </div>
          <div class="page-tabs">
            ${skip("menu", words(wiki.tabs))}
            <div aria-hidden="true">${words(wiki.views)}</div>
          </div>
          <p class="page-from">${esc(wiki.from)}</p>
          <div class="page-notice">${skip("cookie", esc(copy.cookie))}<b aria-hidden="true">${esc(wiki.cookieOk)}</b></div>
          <p class="hatnote">${esc(copy.hatnote)}</p>
          <table class="infobox">
            <caption>${esc(copy.caption)}</caption>
            <thead><tr><td colspan="2">${crawlerFigure(wiki.figure)}<span>${esc(wiki.figureCaption)}</span></td></tr></thead>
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
                <td>${esc(copy.skipsScripts)}, ${esc(copy.skipsCookies)}</td>
              </tr>
              <tr>
                <th scope="row">${esc(copy.exampleLabel)}</th>
                <td>${ident(copy.exampleValue)}</td>
              </tr>
            </tbody>
          </table>
          <p class="lede">${esc(opening)} <b>${esc(name)}</b>${esc(joining)} <b>${esc(otherName)}</b>${esc(rest)}</p>
          <div class="page-ad"><small>${esc(wiki.adLabel)}</small>${skip("ad", esc(wiki.adText))}</div>
          ${pages
            .map(
              (section) =>
                `<h2 id="${section.id}">${esc(section.title)}<span class="edit" aria-hidden="true">[<i>${esc(wiki.edit)}</i>]</span></h2>${section.body}`,
            )
            .join("\n")}
          <div class="page-categories" aria-hidden="true">${esc(wiki.categoriesLabel)}: ${words(wiki.categories)}</div>
          <footer class="page-footer">${wiki.footer.map((line) => `<p>${esc(line)}</p>`).join("")}</footer>
        </article>
      </div>
    </div>
  `
}

/** Marks the section on screen in the contents column, as Wikipedia does. */
export function trackSection(): void {
  const links = document.querySelectorAll<HTMLAnchorElement>(".toc a")
  let current = "#top"
  document.querySelectorAll<HTMLElement>(".page h2[id]").forEach((heading) => {
    if (heading.getBoundingClientRect().top < window.innerHeight * 0.4) current = `#${heading.id}`
  })
  links.forEach((item) => {
    if (item.getAttribute("href") === current) item.setAttribute("aria-current", "true")
    else item.removeAttribute("aria-current")
  })
}

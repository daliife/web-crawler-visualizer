import { esc, ident, link, phrase } from "./markup"
import { references } from "./references"
import { sections, type Section } from "./sections"

export function articleHtml(): string {
  const pages: Section[] = [
    ...sections,
    {
      id: "notes",
      title: "References",
      body: `<ol class="refs">${references.map((item) => `<li>${item}</li>`).join("")}</ol>`,
    },
  ]

  return `
    <article class="page">
      <p class="hatnote">Scroll to watch the crawler scan this page.</p>
      <h1>How a crawler reads a page</h1>
      <table class="infobox">
        <caption>Web crawler</caption>
        <tbody>
          <tr>
            <th scope="row">Type</th>
            <td>${phrase("document reader")}</td>
          </tr>
          <tr>
            <th scope="row">Input</th>
            <td>${phrase("URL")} and ${phrase("response headers")}</td>
          </tr>
          <tr>
            <th scope="row">Keeps</th>
            <td>${phrase("text runs")}, ${phrase("identifiers")}, ${link("outgoing links", "#links")}</td>
          </tr>
          <tr>
            <th scope="row">Skips</th>
            <td>${phrase("scripts")}, ${phrase("session cookies")}</td>
          </tr>
          <tr>
            <th scope="row">Example</th>
            <td>${ident("visit-id: 7f20")}</td>
          </tr>
        </tbody>
      </table>
      <p class="lede">
        A crawler does not see a layout. It fetches a document, pulls out the
        pieces it was taught to trust, and follows whatever those pieces point
        to next. This page is the example. The spider in the middle is only
        the reading made visible.
      </p>
      <nav class="toc" aria-label="Contents">
        <div class="toc-title">Contents</div>
        <ol>
          ${pages.map((section) => `<li><a href="#${section.id}">${esc(section.title)}</a></li>`).join("\n")}
        </ol>
      </nav>
      ${pages.map((section) => `<h2 id="${section.id}">${esc(section.title)}</h2>${section.body}`).join("\n")}
    </article>
  `
}

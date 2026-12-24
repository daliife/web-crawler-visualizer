import { cite, ident, link, phrase } from "./markup"
import type { ArticleCopy } from "./types"

export const en: ArticleCopy = {
  hatnote: "This article is about the program. For the animal with eight legs, see Spider.",
  title: "Web crawler",
  caption: "Web crawler",
  typeLabel: "What it is",
  typeValue: "a program that visits pages",
  inputLabel: "What it gets",
  inputUrl: "a web address",
  inputAnd: "and",
  inputHeaders: "a short reply from the site",
  keepsLabel: "What it keeps",
  keepsText: "text",
  keepsIds: "names and codes",
  keepsLinks: "links",
  skipsLabel: "What it skips",
  skipsScripts: "scripts",
  skipsCookies: "cookie notices",
  exampleLabel: "This visit",
  exampleValue: "visit-id: 7f20",
  lede: [
    "A",
    "web crawler",
    ", also called a",
    "spider",
    ", is a program that visits web pages on its own. It opens a page, writes down the useful pieces, and follows the links to the next one. It does not see a finished design, only the pieces.",
  ],
  wiki: {
    tagline: "The example encyclopedia",
    searchHint: "Search Aranea",
    search: "Search",
    account: ["Create account", "Log in"],
    languages: "3 languages",
    tabs: ["Article", "Talk"],
    views: ["Read", "Edit", "View history"],
    from: "From Aranea, the example encyclopedia",
    top: "(Top)",
    edit: "edit",
    cookieOk: "OK",
    adLabel: "Advertisement",
    adText: "Shoes for spiders: buy eight, pay for four",
    figure: { web: "World Wide Web", list: "Addresses", index: "Index", page: "pages", words: "words", links: "links" },
    figureCaption: "How a web crawler works",
    categoriesLabel: "Categories",
    categories: ["Web", "Search engines", "Things with eight legs"],
    footer: ["This page was last edited on 24 December 2026.", "Original text, written for this demo. Aranea is not a real encyclopedia."],
  },
  toc: "Contents",
  cookie: "This site uses cookies to remember your visit.",
  recapTitle: "What this visit kept",
  recapIdle: "The recap fills in as the spider keeps pieces of the page.",
  recapSkip: "It skipped the menu, the cookie notice, and the ad, because those are not the article.",
  referencesTitle: "References",
  sections: [
    {
      id: "fetch",
      title: "Open the page",
      body: `
        <p>
          The visit starts with a simple request. The crawler asks for a
          ${phrase("web address")} and gets a reply. A ${ident("200")} means
          the page is there. A ${ident("404")} means it is missing. A
          ${ident("301")} means the page moved, so the crawler stores the new
          address.${cite("1")} This first step is only the envelope,
          not the article yet.
        </p>
        <p>
          The reply also carries short labels. ${phrase("Content-Type")} says
          whether the file is a web page. ${ident("ETag: crawl-18")} lets a
          later visit ask “has this changed?”
        </p>
      `,
    },
    {
      id: "parse",
      title: "Read the page, ignore the frame",
      body: `
        <p>
          The page arrives as a tree of parts. The crawler keeps parts that
          hold ${phrase("text")} or ${phrase("links")}, and drops the rest.
          A ${phrase("menu")} that repeats on every page is usually noise.
          The ${link("main article", "#text")} is what people came to read.${cite("2")}
        </p>
        <p>
          ${ident("<script>")} blocks are not run. Running them would mean
          acting like a browser on someone else's page.
        </p>
      `,
    },
    {
      id: "links",
      title: "Links are the next pages",
      body: `
        <p>
          Every ${phrase("link")} is a possible next visit. The crawler
          completes short addresses and treats
          ${ident("www.example.test")} and the bare name as the same site.
          ${link("Relative links", "#graph")} are filled in from the current
          page.
        </p>
        <p>
          Not every link is followed. ${phrase("mailto")} is an email, not a
          page. ${ident("rel=nofollow")} is a hint to leave that link out of
          the ${link("waiting list", "#frontier")}.${cite("3")}
        </p>
      `,
    },
    {
      id: "text",
      title: "Keep the words",
      body: `
        <p>
          The words are stored as pieces, not as one blob. A
          ${phrase("heading")} starts a new part. A ${phrase("paragraph")} is
          a unit. Later, a search can quote ${phrase("the sentence around a hit")}
          without inventing a break that was never there.
        </p>
        <p>
          Some text is present and still not useful. ${phrase("Alt text")} on
          a decorative image may only repeat a caption.
        </p>
      `,
    },
    {
      id: "ids",
      title: "Keep names and codes",
      body: `
        <p>
          Pages name the same work in several ways. ${ident("doi:10.1145/crawl.19")}
          is a stable code for a paper. ${ident("ISBN 978-1-4028-9460-2")} is a
          book. A path such as ${ident("/notes/frontier")} can change if
          someone renames the page.${cite("4")}
        </p>
        <p>
          ${ident("sha256:9f3a")} is a fingerprint of the page. If one comma
          changes, the fingerprint changes. That makes it a good check, not a
          good name.
        </p>
      `,
    },
    {
      id: "citations",
      title: "Keep where a claim came from",
      body: `
        <p>
          A citation is a link with a memory. The crawler keeps the
          ${phrase("words of the link")}, the ${phrase("sentence around it")},
          and the destination. Without that, a pile of links is just
          ${link("unlabeled arrows", "#graph")}.${cite("5")}
        </p>
      `,
    },
    {
      id: "skip",
      title: "Leave some things out",
      body: `
        <p>
          Cookie notices are not the article.
          Tracking pixels tell another site that the crawler
          passed by. A short skip list is safer than a
          long one: every extra rule can hide a real page.
        </p>
        <p>
          A ${phrase("PDF")} is noted and handled later. An ${phrase("image")}
          usually contributes its address and its short description, not the
          picture itself.
        </p>
      `,
    },
    {
      id: "polite",
      title: "Do not rush a site",
      body: `
        <p>
          A crawler that can open many pages still should not hammer one
          site. ${ident("429")} means “slow down.” ${link("Crawl-delay", "#fresh")}
          is the site asking for a pause.${cite("6")}
        </p>
        <p>
          The crawler should also say who it is. A nameless bot looks like
          traffic a site is already trying to block.
        </p>
      `,
    },
    {
      id: "render",
      title: "Some pages need a browser",
      body: `
        <p>
          Some pages are complete when the file arrives. Others stay empty
          until ${link("a script", "#parse")} fills them in. A crawler that never runs scripts can
          miss the article. A crawler that always opens a browser wastes time
          on pages that did not need one.
        </p>
      `,
    },
    {
      id: "graph",
      title: "A page is a map of links",
      body: `
        <p>
          After reading, the page is a point with arrows. Each arrow is a
          ${phrase("link")}, the ${phrase("words on that link")}, and the
          section where it was found. The ${link("waiting list", "#frontier")}
          is simply the arrows not followed yet.
        </p>
      `,
    },
    {
      id: "fresh",
      title: "Come back later",
      body: `
        <p>
          Pages change. News may change every day. A rule book may change a
          few times a year. ${ident("revisit: 36h")} can be right for one
          page and wasteful for another.
        </p>
        <p>
          If a page is missing twice, the crawler can retire it.
        </p>
      `,
    },
    {
      id: "frontier",
      title: "The visit, in short",
      body: `
        <p>
          A visit is small. Open the page. Read it. Keep the
          ${phrase("text")}, the ${phrase("names and codes")}, and the
          ${phrase("links")}. Put new links on the waiting list. Write down
          when to come back.
        </p>
        <p>
          The spider on this page does the middle of that job. It points at
          useful pieces and keeps them. Nothing is downloaded. Click any piece
          to see why it was kept.
        </p>
      `,
    },
  ],
  references: [
    `${phrase("Open the page first")}. The reply and the address are stored together.`,
    `${phrase("Drop the repeating frame")}. Menus are usually not the article.`,
    `${phrase("Not every link is followed")}. Email links are not pages.`,
    `${phrase("Prefer stable names")} such as ${ident("doi:10.1145/crawl.19")}.`,
    `${phrase("A citation keeps the words and the source")}.`,
    `${phrase("Slow down when the site asks")}.`,
  ],
}

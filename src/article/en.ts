import { cite, ident, link, phrase } from "./markup"
import type { ArticleCopy } from "./types"

export const en: ArticleCopy = {
  hatnote: "Watch the spider. It checks useful pieces of this page and keeps what a crawler would store.",
  title: "How a crawler reads a page",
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
  lede:
    "A web crawler does not see a finished design. It opens a page, writes down the useful pieces, and follows links to the next page. This page is the example. The spider is only the reading made visible.",
  toc: "Contents",
  skipHeading: "Things this crawler skips",
  skipNav: ["Home", "Topics", "Search"],
  skipCookie: "This site uses cookies to remember your visit.",
  skipScript: "<script>showAdBanner()</script>",
  skipExplain: "Menus, cookie notices, and scripts repeat on many pages. A crawler usually leaves them out so the stored page stays about the article.",
  recapTitle: "What this visit kept",
  recapIdle: "The recap fills in as the spider keeps pieces of the page.",
  recapSkip: "It skipped the menu, the cookie notice, and the script, because those are not the article.",
  referencesTitle: "Short notes",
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
          address. ${cite("Note 1")} This first step is only the envelope,
          not the article yet.
        </p>
        <p>
          The reply also carries short labels. ${phrase("Content-Type")} says
          whether the file is a web page. ${ident("ETag: crawl-18")} lets a
          later visit ask “has this changed?” ${cite("Note 2")}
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
          The ${link("main article", "#text")} is what people came to read.
          ${cite("Note 3")}
        </p>
        <p>
          ${ident("<script>")} blocks are not run. Running them would mean
          acting like a browser on someone else's page. ${cite("Note 4")}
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
          page. ${cite("Note 5")}
        </p>
        <p>
          Not every link is followed. ${phrase("mailto")} is an email, not a
          page. ${ident("rel=nofollow")} is a hint to leave that link out of
          the ${link("waiting list", "#frontier")}. ${cite("Note 6")}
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
          without inventing a break that was never there. ${cite("Note 7")}
        </p>
        <p>
          Some text is present and still not useful. ${phrase("Alt text")} on
          a decorative image may only repeat a caption. ${cite("Note 8")}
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
          someone renames the page. ${cite("Note 9")}
        </p>
        <p>
          ${ident("sha256:9f3a")} is a fingerprint of the page. If one comma
          changes, the fingerprint changes. That makes it a good check, not a
          good name. ${cite("Note 10")}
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
          ${link("unlabeled arrows", "#graph")}. ${cite("Note 11")}
        </p>
      `,
    },
    {
      id: "skip",
      title: "Leave some things out",
      body: `
        <p>
          ${phrase("Cookie notices")} are not the article.
          ${phrase("Tracking pixels")} tell another site that the crawler
          passed by. ${cite("Note 12")} A short skip list is safer than a
          long one: every extra rule can hide a real page.
        </p>
        <p>
          A ${phrase("PDF")} is noted and handled later. An ${phrase("image")}
          usually contributes its address and its short description, not the
          picture itself. ${cite("Note 13")}
        </p>
      `,
    },
    {
      id: "polite",
      title: "Do not rush a site",
      body: `
        <p>
          A crawler that can open many pages still should not hammer one
          site. ${ident("429")} means “slow down.” ${phrase("Crawl-delay")}
          is the site asking for a pause. ${cite("Note 14")}
        </p>
        <p>
          The crawler should also say who it is. A nameless bot looks like
          traffic a site is already trying to block. ${cite("Note 15")}
        </p>
      `,
    },
    {
      id: "render",
      title: "Some pages need a browser",
      body: `
        <p>
          Some pages are complete when the file arrives. Others stay empty
          until a script fills them in. A crawler that never runs scripts can
          miss the article. A crawler that always opens a browser wastes time
          on pages that did not need one. ${cite("Note 16")}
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
          is simply the arrows not followed yet. ${cite("Note 17")}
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
          page and wasteful for another. ${cite("Note 18")}
        </p>
        <p>
          If a page is missing twice, the crawler can retire it.
          ${cite("Note 19")}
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
          when to come back. ${cite("Note 20")}
        </p>
        <p>
          The spider on this page does the middle of that job. It points at
          useful pieces and keeps them. Nothing is downloaded. Scroll, and
          the set of pieces in view changes. ${cite("Note 21")}
        </p>
      `,
    },
  ],
  references: [
    `${cite("Note 1")}. ${phrase("Open the page first")}. The reply and the address are stored together.`,
    `${cite("Note 2")}. ${phrase("Keep the short labels")}. ${ident("ETag")} can skip a download later.`,
    `${cite("Note 3")}. ${phrase("Drop the repeating frame")}. Menus are usually not the article.`,
    `${cite("Note 4")}. ${phrase("Do not run scripts")} unless a later step asks for a browser.`,
    `${cite("Note 5")}. ${phrase("Complete every link")} before treating it as a page.`,
    `${cite("Note 6")}. ${phrase("Not every link is followed")}. Email links are not pages.`,
    `${cite("Note 7")}. ${phrase("Store text in pieces")} so a quote can keep its sentence.`,
    `${cite("Note 8")}. ${phrase("Skip repeated labels")} when the same words already appear.`,
    `${cite("Note 9")}. ${phrase("Prefer stable names")} such as ${ident("doi:10.1145/crawl.19")}.`,
    `${cite("Note 10")}. ${phrase("A fingerprint checks change")}. It is a poor name.`,
    `${cite("Note 11")}. ${phrase("A citation keeps the words and the source")}.`,
    `${cite("Note 12")}. ${phrase("Skip cookie notices and tracking pixels")}.`,
    `${cite("Note 13")}. ${phrase("Note a PDF")} and handle it later.`,
    `${cite("Note 14")}. ${phrase("Slow down when the site asks")}.`,
    `${cite("Note 15")}. ${phrase("Say who the crawler is")}.`,
    `${cite("Note 16")}. ${phrase("Use a browser only when the page is empty")}.`,
    `${cite("Note 17")}. ${phrase("A page is a map of links")}.`,
    `${cite("Note 18")}. ${phrase("Come back on a schedule that fits the page")}.`,
    `${cite("Note 19")}. ${phrase("Retire a page that stays missing")}.`,
    `${cite("Note 20")}. ${phrase("A visit keeps text, names, and links")}.`,
    `${cite("Note 21")}. ${phrase("This demo downloads nothing")}. It only shows the reading.`,
  ],
}

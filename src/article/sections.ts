import { cite, ident, link, phrase } from "./markup"

export type Section = {
  id: string
  title: string
  body: string
}

export const sections: Section[] = [
  {
    id: "fetch",
    title: "Fetch the document",
    body: `
      <p>
        The first request is ordinary. The crawler asks for a
        ${phrase("URL")}, receives bytes, and records the
        ${phrase("status line")} before it cares what the page is about.
        A ${ident("200")} means the body is worth parsing. A
        ${ident("301")} is a redirect to store beside the original address,
        and a ${ident("404")} is a dead end that should not be fetched again
        until the ${link("frontier", "#frontier")} says the URL has changed.
        ${cite("CR-1008")} describes that handshake as the whole of the visit:
        one request, one response, one note in the log.
      </p>
      <p>
        Headers travel with the body. ${phrase("Content-Type")} tells the
        parser whether it is holding HTML, and
        ${phrase("Last-Modified")} is a cheap hint about freshness.
        ${ident("ETag: crawl-18")} lets a later visit skip the download.
        None of this is the article. It is the envelope, and
        ${cite("CR-1014")} argues the envelope should be kept even when the
        body is thrown away.
      </p>
    `,
  },
  {
    id: "parse",
    title: "Parse, then ignore the chrome",
    body: `
      <p>
        HTML arrives as a tree. The crawler walks it from the
        ${phrase("document element")} down, keeping nodes that carry text
        or destinations and dropping the rest. A
        ${phrase("navigation bar")} repeats on every URL of the site, so it
        is noise. A ${phrase("cookie banner")} is noise. The
        ${link("main column", "#text")} is the document people came to read.
        ${cite("CR-1102")} calls this step boilerplate removal, and the
        usual implementation is a set of selectors rather than a model.
      </p>
      <p>
        Scripts are a special case. ${ident("<script>")} blocks are fetched
        as text and then skipped, because running them would mean executing
        someone else's page. ${phrase("Noscript fallbacks")} sometimes hold
        the only copy of a caption. ${ident("template")} contents stay
        inert until a script stamps them out, which is why a static fetch
        can miss a whole ${link("product grid", "#render")}.
        ${cite("CR-1119")} lists the tags that look like content and are not.
      </p>
    `,
  },
  {
    id: "links",
    title: "Links are the frontier",
    body: `
      <p>
        Every ${phrase("anchor")} with an href is a possible next visit.
        The crawler resolves it against the ${phrase("base URL")}, drops
        fragments used only for ${ident("#in-page")} jumps, and normalizes
        the host so ${ident("www.example.test")} and the bare host do not
        become two sites. ${link("Relative links", "#graph")} are completed.
        ${link("Protocol-relative links", "#graph")} inherit the scheme of
        the page that contained them. ${cite("CR-1206")} is the short rule:
        if it does not resolve, it is not a URL.
      </p>
      <p>
        Not every link deserves a fetch. ${phrase("mailto")} and
        ${phrase("javascript")} schemes are recorded and then ignored.
        A ${ident("rel=nofollow")} is a hint, not a law, but most crawlers
        still treat it as a reason to leave the target off the
        ${link("priority queue", "#frontier")}.
        ${ident("rel=ugc")} marks a comment. ${cite("CR-1220")} separates
        links the editor wrote from links a visitor pasted in.
      </p>
    `,
  },
  {
    id: "text",
    title: "Visible text",
    body: `
      <p>
        The words that survive parsing are stored as runs, not as a single
        blob. A ${phrase("heading")} marks a boundary. A
        ${phrase("paragraph")} is a unit. A ${phrase("list item")} is a unit.
        The crawler keeps the boundary because a later search should be able
        to quote ${phrase("the sentence around a hit")} without inventing a
        paragraph break that was never there. ${cite("CR-1303")} stores each
        run with the path of the element that held it.
      </p>
      <p>
        Some text is present and still useless. ${phrase("Alt text")} on a
        decorative image repeats the caption beside it.
        ${phrase("Placeholder copy")} in an empty form is not the article.
        A ${ident("aria-label")} can be the only name of a control, so it is
        kept when the visible label is missing and dropped when both exist.
        ${cite("CR-1318")} is blunt about duplicates: store one, remember
        where the other was.
      </p>
    `,
  },
  {
    id: "ids",
    title: "Identifiers",
    body: `
      <p>
        Pages name the same work in several codes, and the crawler collects
        the codes even when it does not yet know the work.
        ${ident("doi:10.1145/crawl.19")} is a stable handle.
        ${ident("ISBN 978-1-4028-9460-2")} is a book.
        ${ident("PMID 20441811")} is a paper. A slug in the path,
        ${ident("/notes/frontier")}, is only stable until someone renames it.
        ${link("Canonical links", "#fetch")} are how the site tells the
        crawler which of those names is the one to keep.
        ${cite("CR-1407")} prefers the identifier that still resolves in a
        year over the identifier that merely looks precise today.
      </p>
      <p>
        Hashes of the body are identifiers too. ${ident("sha256:9f3a")}
        changes when a comma changes, which makes it a poor name and a good
        freshness check. ${phrase("Simhash")} collapses near-duplicates so
        a mirrored article does not enter the index twice.
        ${ident("crawl-key: a91e")} is the local key this demo would write
        if it were storing the page instead of drawing on it.
        ${cite("CR-1422")} treats two documents as the same when their
        identifiers match, even if the templates around them do not.
      </p>
    `,
  },
  {
    id: "citations",
    title: "Citations and provenance",
    body: `
      <p>
        A citation is a link with a memory. The crawler keeps the
        ${phrase("anchor text")}, the ${phrase("surrounding sentence")}, and
        the destination, because the words around the link are often the
        only abstract it will ever have. ${cite("CR-1502")} calls that triple
        the provenance of the edge. Without it, a graph of URLs is just a
        pile of ${link("unlabeled arrows", "#graph")}.
      </p>
      <p>
        Quotes need the same care. A ${phrase("blockquote")} may be the heart
        of the page or a pull quote repeated from the first paragraph. The
        crawler marks it as quoted so a later summary does not present it as
        the site's own claim. ${ident("cite=source")} on the element, when
        present, is a better origin than guessing from the nearest link.
        ${cite("CR-1516")} says: store the claim and the place it was lifted
        from, or do not store the claim.
      </p>
    `,
  },
  {
    id: "skip",
    title: "What the crawler skips",
    body: `
      <p>
        ${phrase("Session cookies")} are not content.
        ${phrase("Tracking pixels")} are requests dressed up as images, and
        fetching them tells a third party that the crawler passed by.
        ${ident("display:none")} subtrees are usually menus, but sometimes
        they hide the real article from a naive reader, so the skip is a
        policy, not a law of HTML. ${cite("CR-1604")} keeps a denylist short
        on purpose: every extra rule is a page that will be silently wrong.
      </p>
      <p>
        Binary formats are deferred. A ${phrase("PDF link")} is recorded and
        fetched by a different worker. An ${phrase("image")} contributes its
        URL and its alt text, not its pixels, unless a later job asks for
        them. ${ident("video/mp4")} is noted and left alone.
        ${link("Robots rules", "#polite")} can veto the fetch before any of
        this runs. ${cite("CR-1621")} puts that veto first, ahead of curiosity.
      </p>
    `,
  },
  {
    id: "polite",
    title: "Politeness",
    body: `
      <p>
        A crawler that can fetch a thousand pages a second still should not
        fetch them from one host. ${phrase("Crawl-delay")} in a robots file
        is a request to wait. ${ident("429")} is the host asking in the only
        language the protocol has. The queue spreads work across sites so a
        slow ${link("origin", "#frontier")} does not stall the others, and so
        a fast origin is not punished for being easy to read.
        ${cite("CR-1703")} frames politeness as scheduling, not as manners
        added at the end.
      </p>
      <p>
        Identity matters as much as speed. The request carries a
        ${phrase("user-agent")} that names the bot and a page where a person
        can read what it collects. ${ident("From: crawler@example.test")} is
        optional and still worth sending. ${phrase("Retry-After")} is obeyed
        even when the delay is longer than the scheduler likes.
        ${cite("CR-1719")} notes that a bot with no name is indistinguishable
        from the traffic a site is already trying to block.
      </p>
    `,
  },
  {
    id: "render",
    title: "Rendering versus source",
    body: `
      <p>
        Some documents are finished when the HTML arrives. Others are a shell
        plus a ${phrase("client render")} that fills in the text after
        scripts run. A crawler that only reads the source will index the
        shell and miss the article. A crawler that always renders will spend
        its budget on pages that never needed a browser.
        ${ident("render-policy: auto")} is the compromise: render when the
        source is short and the template promises a
        ${link("main landmark", "#parse")}. ${cite("CR-1808")} measures the
        waste as rendered pages that gained no new text.
      </p>
      <p>
        Rendering also changes what "visible" means. A
        ${phrase("collapsed accordion")} holds text a person can open. A
        ${phrase("modal")} holds text most visits never show. The static
        tree contains both, and the render contains whichever the script
        decided to mount. ${ident("dom-depth: 14")} on this kind of page is
        common, and most of that depth is layout. ${cite("CR-1824")} keeps
        the source and the render as two snapshots of one URL, not as two
        documents.
      </p>
    `,
  },
  {
    id: "graph",
    title: "A page is a graph",
    body: `
      <p>
        After the parse, the page is no longer a file. It is a node with
        edges. Each edge is a ${phrase("resolved URL")}, an
        ${phrase("anchor phrase")}, and the section it was found in. Edges
        that stay on the same host are the site's own map. Edges that leave
        are citations to the rest of the web. ${link("The frontier", "#frontier")}
        is just the set of edges not yet followed.
        ${cite("CR-1901")} draws the same picture this demo draws: a reader
        in the middle, and a line to every fragment it is currently willing
        to trust.
      </p>
      <p>
        Weights can wait. A first crawler treats every new URL as equal and
        learns later that a ${phrase("sitewide footer link")} is worth less
        than a link inside the article. ${ident("edge-weight: 1")} is an
        honest starting value. ${phrase("Link position")} is stored so the
        weight can be revised without fetching the page again.
        ${cite("CR-1916")} warns against scoring edges before the log is
        large enough to show which scores were superstition.
      </p>
    `,
  },
  {
    id: "fresh",
    title: "Freshness",
    body: `
      <p>
        The web edits itself. A crawler returns on a schedule built from the
        ${phrase("change rate")} it has already observed, not from a single
        interval applied to every URL. News moves daily. A specification
        moves a few times a year. ${ident("revisit: 36h")} might be right for
        one and wasteful for the other. ${link("Conditional requests", "#fetch")}
        make the short interval cheap when nothing changed.
        ${cite("CR-2005")} fits the interval from the last handful of visits
        instead of from the content type.
      </p>
      <p>
        Deletion is a kind of change. A URL that ${phrase("404s twice")} is
        retired. A URL that starts redirecting into a
        ${phrase("soft-404")} page is retired even though the status said
        success. ${ident("gone-after: 2")} is the local threshold.
        ${cite("CR-2018")} keeps the last good snapshot so the index does not
        pretend the document still says what it said.
      </p>
    `,
  },
  {
    id: "frontier",
    title: "The frontier, in practice",
    body: `
      <p>
        Put together, a visit is small. Fetch the envelope. Parse the tree.
        Keep the ${phrase("text runs")}, the ${phrase("identifiers")}, and the
        ${phrase("outgoing links")}. Schedule the links. Write down how long
        to wait before coming back. ${ident("visit-id: 7f20")} would be the
        row this page produced. The spider you see does the middle of that
        job and none of the rest: it points at the fragments a crawler would
        pick up, and it lets go of them as they leave the screen.
        ${cite("CR-2104")}
      </p>
      <p>
        Scroll, and the set changes. A line that was below the fold becomes
        a target. A line that scrolled away is dropped, and the leg eases
        toward something still in view. Nothing is fetched. The
        ${link("field notes", "#notes")} underneath are here so the page
        stays dense enough to read the same way all the way down.
        ${cite("CR-2111")}
      </p>
    `,
  },
]

# Project context

Read this before changing the design, the spider, or the example article.

## The story comes first

The demo explains a crawler as **Open → Read → Follow → repeat**, to people who have never heard of one. The intro, the panel, and the ending all use those three steps, so keep the words and drawings the same in all of them. The panel must always show the piece the beam is on.

## Scope of v1

- **One example page**, with original text. It borrows Wikipedia's layout, never its name, logo, or text.
- **No** loading of other addresses, embedded sites, proxy, or script for other pages.
- **Large screens only.** The demo needs the page and the panel side by side. Below the width in `src/viewport.ts`, a message (`.big-screen`) is shown and nothing else runs. There are no phone or tablet layouts to maintain.

## Two looks, never mixed

- **The page** copies Wikipedia's layout and values (`src/style.css`, `src/article/`).
- **The teaching layer** is one flat green board (`--board`), the same in both themes, for the panel and the dialogs (`src/hud.css`). It must never look like part of the wiki, or like old hardware or paper.
- One typeface on the board: Recursive (`--ui`), in four sizes, `--t1` to `--t4`, and two weights. The top of `src/hud.css` says what each is for. `index.html` loads only those two weights.
- One button style: outlined with a hard lower edge, filled with the accent for the main action, cream when selected. Anything clickable on the board uses it, and nothing else looks like it.
- One spider mark for the favicon, the panel, and the drawings (`public/favicon.svg`, `SPIDER` in `src/guide/illustrations.ts`). Change both together, then export the PNG, ICO, and `og-image.png` again.
- Progress is the spider walking its thread from Open to Follow. The same thread runs through the intro drawing and the ending.
- A piece has the same highlighter color on the page and on the board. That is the color key, so there is no legend.
- Sort with size and space, not boxes. Avoid cards in a row, pills, and icon tiles. If something new goes on the board, something else should leave.

## The spider

Seen from above, calm, and clearly not part of the page.

- **Body:** a dark upright rectangle with a light outline. The eye is at the lower end, because the spider faces down the page.
- **Legs:** exactly eight, four on each side, with three bones of fixed length. Bones never stretch. Neighboring legs never lift together.
- **Feet** stay planted on the page and ride with the scroll. A foot steps only when it is too far from its resting place.
- **Movement:** the beam does the reading. The body stays still while it can see the line, then takes a short walk. It waits at the left edge of the article, off the sentence being read.
- **Turning:** it turns only when the next piece is outside its view, and a piece counts as read only once the spider faces it.
- **Beam:** thin, cyan, and separate from the legs. It rests on each piece for a moment, longer on the first of each kind, so a person can read the panel.
- **Marks** are flat highlighter colors behind the text, and stay after the piece leaves the screen. Pieces left out turn gray and are crossed out.

The spider's colors and line widths are all in `src/style.css`. Timing and sizes are in `src/crawler/config.ts`.

The first idea came from [`docs/reference/web-crawler-reference.mp4`](reference/web-crawler-reference.mp4) (17 s). Use it as a reference for legs and movement only; where it differs from this page or the code, the clip is out of date.

## Where things are

| Area | Path |
| --- | --- |
| The visit, from address to ending | `src/main.ts` |
| Animation loop, body movement, turning | `src/crawler/index.ts` |
| Pieces on screen; which one is next; reading time | `src/crawler/measure.ts`, `select.ts`, `aim.ts` |
| Leg shape, resting pose, steps | `src/crawler/limb.ts`, `rig.ts`, `track.ts` |
| Drawing the spider, the beam, and the marks | `src/crawler/scene.ts` |
| Panel, intro, ending | `src/guide/index.ts`, `dialog.ts`, `finale.ts` |
| Automatic scrolling | `src/guide/playback.ts` |

Readable pieces are elements with `data-scan`. Each gets a `data-scan-key` when the visit starts.

## Before calling a change done

1. `npm run build` passes.
2. A full visit ends at 63/63, in all three languages and with reduced motion on. (63 is the number of pieces; update it here if the article changes.)
3. Pause, scroll, click a piece, change language and theme, and replay all work.
4. Text and marks are readable in light and dark.
5. The panel fits at 1101×760, and the small-screen message shows below 1101 px.

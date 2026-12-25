# Project context

Use this document when changing the crawler demo or the example article. The **visual target** is the reference clip in the repo, not a generic “spider on a page” idea.

## The story comes first

The demo explains a crawler as **Open → Read → Follow → repeat**. The intro, the panel, and the ending all use those three steps, so keep the words and icons the same in all of them. The panel must always show the piece the beam is on. `src/main.ts` runs the visit; `src/guide/` draws it.

Where the notes below differ from the current look (green spider, thin cyan beam, solid marks without glitch), the code is right. The clip is still the reference for legs and movement.

## Two looks, never mixed

- **The page** copies Wikipedia's layout and values (`src/style.css`, `src/article/`). No Wikipedia name, logo, or text.
- **The teaching layer** is one flat green board (`--board`), the same in both themes, for the panel and the dialogs (`src/hud.css`). It must never look like part of the wiki, or like old hardware or paper.
- One typeface on the board: Recursive (`--ui`), in four sizes, `--t1` to `--t4`, and two weights. The top of `src/hud.css` says what each is for. Do not add sizes in between.
- One button style: outlined with a hard lower edge, filled with the accent for the main action, cream when selected. Anything clickable on the board uses it, and nothing else looks like it.
- One spider mark for the favicon, the panel, and the drawings (`public/favicon.svg`, `SPIDER` in `src/guide/illustrations.ts`). Change both together, then export the PNG, ICO, and `og-image.png` again.
- Progress is the spider walking its thread from Open to Follow. The same thread runs through the intro drawing and the ending.
- A piece has the same highlighter color on the page and on the board. That is the color key, so there is no legend.
- Sort with size and space, not boxes. Avoid cards in a row, pills, and icon tiles. If something new goes on the board, something else should leave.

## Large screens only

The demo needs the page and the panel side by side. Below the width in `src/viewport.ts`, `src/main.ts` shows a message (`.big-screen`) and nothing else runs. There are no phone or tablet layouts to maintain.

## Reference video

| | |
|---|---|
| **File** | [`docs/reference/web-crawler-reference.mp4`](reference/web-crawler-reference.mp4) |
| **Duration** | ~16.7 s |
| **Size** | 460×460, 30 fps |
| **Codec** | AV1 (+ Opus audio) |

Open the file locally while iterating. Compare leg count, highlight strength, aim line, and **where the body sits** on screen.

## What we are building

A **scroll-driven visualization** of how a web crawler “reads” a page: many small inline targets (links, citation markers, identifiers, short phrases) get picked up as the user scrolls. A spider overlay shows that process—where it looks next, what it has already “touched,” and how those touches relate to DOM fragments.

This is **not** a real crawler. Nothing is fetched over the network in v1. The article is static HTML; the overlay measures `getClientRects()` and animates SVG/HTML layers on top.

## v1 product scope (do not expand without an explicit decision)

- **One hosted example page** (Wikipedia-*style* light article, original prose—not Wikipedia content or branding).
- **No** arbitrary URL loader, iframe embed of third-party sites, proxy, or drop-in script for external pages.
- Targets are elements marked with `data-scan` (and `data-scan-key` at runtime).

## Visual language (match the reference)

### Spider body

- **Elongated vertical rectangle** (dark fill, light stroke, small cyan “eye” near the top)—not a round cartoon spider.
- The body moves with **scroll** (nudge + walk toward nearby targets), not the mouse. **Eight legs** are always drawn: scanned tags (`held`), optional nearby **rest** poses, or **idle** rig angles (`rig.ts`). Scan **gaze line** is visual only.

### Legs (exactly eight)

- **Eight** legs only. The **gaze line** is **not** a leg.
- Each leg: **two straight segments of fixed length** (`LEG_L1`, `LEG_L2` in `config.ts`)—segments do not stretch; IK places the knee and clamps the foot if the anchor is out of reach until the body walks closer.
- **Circles** at shoulder (body attach), knee, and foot; **warm red** stroke for all limbs; **mint green** joint fills (CSS vars `--spider-leg`, `--spider-joint-fill`; updated by light/dark theme).
- Feet attach only after a target has been “gazed”. Planted tags use the same **spider mark** tone as the limbs (`SPIDER_MARK` / `--spider-mark`), not a rainbow per leg.

### Aim / gaze

- **Yellow/cyan gaze line** (`--gaze-line` / `--gaze-core`) with a halo under-stroke, plus a **circle** at the tip—visually separate from red legs.
- The target under the gaze gets **`is-gazing`** (yellow wash + cyan ring) before a foot lands.
- The tip **dwells** on the target briefly, then that key enters the gazed set and may receive a leg and `is-held` highlight.
- **Scan radius:** the gaze ray may cross most of the viewport (`SCAN_RADIUS`). It aims at an unread tag in the scroll direction, preferring a long shot over the fragment sitting next to the body (`MIN_GAZE`). Scrolling up looks back at skipped fragments; tags already gazed stay marked. The body stays on a short leash either way.

### Highlights (analyzed tags)

- Foot targets should read like **solid highlighter bars** on the phrase (saturated color, high opacity)—similar to the reference’s cyan/magenta/green/blue blocks on citations and links.
- While **analyzing** (`.scan-analyze` during gaze dwell): stepped glitch—skew, hue flicker, diagonal color stripes (`glitch.ts` seeds per tag). After scan (`.scan-marked` + `.is-held`): lighter repeating stripe/jitter like the reference.
- Highlights sit **behind** article text (`#app` above boxes) so glyphs stay readable.
- Resting a foot should **emphasize the underlying `[data-scan]` element** (background on the text node), not only a detached overlay box.

### Motion while scrolling

- Scroll changes which nodes are in view; legs drop far-off targets and ease toward new ones.
- Respect `prefers-reduced-motion: reduce` (snap instead of ease).

## Code map (where behavior lives)

| Area | Path |
|------|------|
| Animation loop, body motion | `src/crawler/index.ts` |
| Constants (leg count, reach, timing) | `src/crawler/config.ts` |
| Target picking, aim selection | `src/crawler/select.ts`, `src/crawler/aim.ts` |
| DOM measurement | `src/crawler/measure.ts` |
| SVG legs, boxes, aim drawing | `src/crawler/scene.ts` |
| Leg easing | `src/crawler/track.ts` |
| Example article | `src/article/` |
| Article + overlay CSS | `src/style.css` |

## Checklist before calling a spider change “done”

1. At most **8** visible leg paths; gaze line separate (yellow/cyan vs red legs).
2. Leg paths use straight segments only, fixed segment lengths (no rubber-banding).
3. Body **translate** changes meaningfully when scroll/aim moves to another region (not always viewport center).
4. Gazed / footed tags look like **strong** highlighter bars on the text.
5. White aim line visible on the light article (halo stroke).
6. `npm run build` (or `tsc --noEmit`) passes.

## Inspiration note

The reference clip shows a crawler metaphor over a dense references list (dark theme). This demo uses a **light, Wikipedia-like article** by product choice, but the **overlay behavior** (eight legs, aim line, solid marks, roaming body) should still track the video.

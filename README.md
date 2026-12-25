# Web crawler visualizer

An interactive demo that explains **what a web crawler is** to someone who has never heard of one. In English, Catalan, and Spanish.

A crawler does three things, over and over: it **opens** a page, **reads** it, and **follows** its links to the next one. The demo plays one such visit on an example article, with a spider as the crawler.

Try it:

- **Live:** [https://daliife.github.io/web-crawler-visualizer/](https://daliife.github.io/web-crawler-visualizer/)
- **Local:** `npm install` then `npm run dev`, then open `http://127.0.0.1:5173/`

It needs a **large screen**: a window at least 1101 px wide. On phones and small tablets it shows a short message instead.

Press **Play** to watch the visit, or scroll and the spider reads what you show it. Click any marked piece to see why it was kept or left out.

This is **not** a real crawler. Nothing is fetched. The article is static HTML; the overlay measures DOM boxes (`getClientRects`) and draws SVG on top.

## What you are looking at

| On screen | Meaning |
| --- | --- |
| **The page** | A made-up wiki, *Aranea*, laid out like Wikipedia. |
| **The green panel** | The piece being read, what the crawler has collected, and the controls. |
| **Intro** | What a crawler is, in three illustrated steps. |
| **Open / Read / Follow** | Where the visit is right now. A small spider walks the line as pieces are read. |
| **Cyan beam** | The piece being read. The panel shows the same piece, the decision, and the reason. |
| **Solid marks** | Kept. Green for words, yellow for names and codes, purple for sources, blue for links. |
| **Dashed and struck through** | Left out: the menu, the cookie notice, the ad. |
| **Pages to visit next** | New links, in the order they were found. |
| **Ending** | The next page in the list, and a small search over what was kept. |

## What this is not

- Not a URL loader, proxy, or embeddable script for other sites.
- Not a parser of live HTML from the network.
- Not Wikipedia. The layout follows its look so the page feels familiar, but the name, logo, and text are original.

v1 is **one hosted example page**.

## Run locally

Needs Node.js 18+ (22 is what CI uses).

```bash
npm install
npm run dev
```

Open the URL Vite prints. Scan targets are elements with `data-scan` in the markup; the overlay assigns `data-scan-key` at startup.

```bash
npm run build      # typecheck + production bundle in dist/
npm run preview    # serve that bundle locally
```

## Deploy

Pushes to `main` run [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml): install, build with `base=/web-crawler-visualizer/`, publish `dist` to **GitHub Pages**.

One-time on the GitHub repo: **Settings → Pages → Build and deployment → Source → GitHub Actions**.

## Project layout

| Path | Role |
| --- | --- |
| `src/main.ts` | The visit: open, read, follow, replay |
| `src/article/` | Example article in three languages, markup helpers |
| `src/crawler/` | Spider overlay: measure, aim, legs, marks |
| `src/crawler/config.ts` | Timing, reach, leg lengths |
| `src/guide/` | Intro, panels, playback, ending |
| `src/i18n/` | Interface copy and language switch |
| `src/style.css`, `src/hud.css` | The page and spider; the panels and dialogs |
| `src/theme.ts` | Light / dark toggle |
| `docs/PROJECT_CONTEXT.md` | Visual brief and file map for changing the spider |
| `docs/reference/web-crawler-reference.mp4` | Motion reference (~17 s) |

The overlay is plain TypeScript, DOM, and SVG (Vite 6). There is no React.

## Accessibility

If the OS asks for reduced motion (`prefers-reduced-motion: reduce`), legs, beam, and scrolling **snap** instead of easing. The reading pace stays the same.

## Changing the spider

Open the reference clip and `docs/PROJECT_CONTEXT.md` while you edit. Checklist there: eight legs, long gaze separate from limbs, strong highlighter bars, `npm run build` still passes.

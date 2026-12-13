# Web crawler visualizer

An interactive demo of **how a web crawler sees a page**.

A crawler does not see a finished layout. It sees fragments: links, citations, identifiers, and short text runs. This page is a Wikipedia-style article with those fragments marked up. As you scroll, a spider overlay **looks**, **marks**, and **holds on** to what is still on screen.

Try it:

- **Live:** [https://daliife.github.io/web-crawler-visualizer/](https://daliife.github.io/web-crawler-visualizer/)
- **Local:** `npm install` then `npm run dev`, then open `http://127.0.0.1:5173/`

Scroll down, then scroll up. Use **Dark mode** / **Light mode** in the corner.

This is **not** a real crawler. Nothing is fetched. The article is static HTML; the overlay measures DOM boxes (`getClientRects`) and draws SVG on top.

## What you are looking at

| On screen | Meaning |
| --- | --- |
| **Body** | The “reader” sitting in the viewport. It leans toward what it is scanning; it does not chase the mouse. |
| **Long gaze ray** | “I am analyzing this fragment.” The ray prefers a tag a fair distance away, not always the next word. |
| **Highlighter bars** | Fragments already “read.” They stay marked while they remain visible. |
| **Eight legs** | Connections from the body to nearby marked fragments. The gaze line is not a ninth leg. |

Scrolling **down** looks further through unread fragments. Scrolling **up** looks back at fragments the long ray skipped. Already-read tags are not unmarked: that is the index.

## What this is not

- Not a URL loader, proxy, or embeddable script for other sites.
- Not a parser of live HTML from the network.
- Not Wikipedia content or branding. The article is original prose written for the demo.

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
| `src/article/` | Sample article (sections, references, markup helpers) |
| `src/crawler/` | Overlay: measure, aim, legs, gait, glitch highlights |
| `src/crawler/config.ts` | Timing, reach, leg lengths |
| `src/theme.ts` | Light / dark toggle |
| `docs/PROJECT_CONTEXT.md` | Visual brief and file map for changing the spider |
| `docs/reference/web-crawler-reference.mp4` | Motion reference (~17 s) |

The overlay is plain TypeScript, DOM, and SVG (Vite 6). There is no React.

## Accessibility

If the OS asks for reduced motion (`prefers-reduced-motion: reduce`), legs and the gaze tip **snap** instead of easing.

## Changing the spider

Open the reference clip and `docs/PROJECT_CONTEXT.md` while you edit. Checklist there: eight legs, long gaze separate from limbs, strong highlighter bars, `npm run build` still passes.

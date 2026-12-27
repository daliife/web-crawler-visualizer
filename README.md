# Web crawler visualizer

An interactive demo that explains **what a web crawler is** to someone who has never heard of one. In English, Catalan, and Spanish.

**[Open the demo](https://daliife.github.io/web-crawler-visualizer/)** on a computer. It needs a window at least 1101 px wide; smaller screens get a short message instead.

[![A green spider reads a wiki article with a thin beam. The pieces it has read are highlighted, and a green panel lists what it saved.](docs/screenshot.png)](https://daliife.github.io/web-crawler-visualizer/)

## How it works

A crawler does three things, over and over: it **opens** a page, **reads** it, and **follows** its links to the next one. The demo plays one of those visits, with a spider as the crawler.

- **Watch:** the visit starts when you close the intro. The button at the bottom of the panel pauses it, and the one beside it doubles the speed.
- **Scroll:** take over at any time, and the spider reads what you show it.
- **Click** any piece it can read to see why it is kept or left out.
- **Search:** at the end, try a few words to see what the saved pieces are for.

| On the page | Meaning |
| --- | --- |
| Cyan beam | The piece being read now |
| Green | Words, saved |
| Yellow | Names and codes, saved |
| Purple | Sources, saved |
| Blue | Links, added to the pages to visit next |
| Crossed out | Left out: the menu, the cookie notice, the ad |

This is **not a real crawler**: it does not visit or download other pages. The article is an original text on an invented wiki, *Aranea*. Its layout follows Wikipedia's so that it feels familiar, but it has no connection with Wikipedia.

## Run it locally

You need Node.js 22, the version the deploy uses.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type check, then build into dist/
npm run preview    # serve that build
```

Every push to `main` is built and published to GitHub Pages by [`deploy.yml`](.github/workflows/deploy.yml). In a fork, first set **Settings → Pages → Source** to **GitHub Actions**, and change the site address in `index.html`.

## Inside the project

It is plain TypeScript, CSS, and SVG, built with Vite. It has no runtime dependencies.

| Path | What it does |
| --- | --- |
| `src/main.ts` | Runs the visit: open, read, follow, replay |
| `src/article/` | The example article, in three languages |
| `src/crawler/` | The spider: finds the pieces on screen, picks the next one, moves the body and legs |
| `src/guide/` | The intro, the panel, automatic scrolling, and the ending |
| `src/i18n/` | Interface text and the language switch |
| `src/style.css` | The wiki page, the marks, and the spider |
| `src/hud.css` | The green panel and dialogs |

**To add a readable piece,** use the helpers in `src/article/markup.ts` (`phrase`, `ident`, `cite`, `link`, `skip`). The spider and the panel pick it up from there.

**To change the design or the spider,** read [`docs/PROJECT_CONTEXT.md`](docs/PROJECT_CONTEXT.md) first. It has the design rules and a list of checks.

## Accessibility

- The visit can be paused at any time, and every button works from the keyboard.
- With reduced motion turned on in the system, the spider and the page jump into place instead of gliding.
- Light and dark themes.

# Web crawler visualizer

A small interactive demo that explains **how a crawler sees a web page**—not as a finished layout, but as hundreds of inline fragments: links, citation markers, identifiers, and short text runs. As you scroll a sample article, a spider overlay scans what is visible, marks what it has “read,” and shows where it will look next.

The look and motion are inspired by a reference recording bundled in this repo (see below). The goal is a clear visual metaphor for indexing: gaze → mark → connect with a leg → move on as the viewport changes.

## What this is (and is not)

**In scope for v1**

- A self-contained **example article** styled like a light-mode Wikipedia page (original text, no Wikipedia branding).
- A **fixed overlay**: colored highlights, eight jointed legs, and a white aim line driven by real DOM geometry (`getClientRects`).
- **Scroll-driven** retargeting: elements leave the pool when they scroll away; new ones become candidates.

**Out of scope for v1**

- Loading arbitrary URLs, iframes, proxies, or an embeddable script for third-party sites.
- Actually fetching or parsing the network—this demo only *shows* the idea on one page.

## Visual reference

The design target is the clip committed at:

**[`docs/reference/web-crawler-reference.mp4`](docs/reference/web-crawler-reference.mp4)** (~17 s, 460×460)

When you change the spider or highlights, open that file and compare:

- **Eight** straight, segmented legs with square joints—not a fan of extra limbs or curved paths.
- A **white aim line** (plus dark halo on light backgrounds) toward the next item before a foot lands there.
- **Solid, saturated** bars on analyzed inline tags (like a highlighter on links and cites).
- A **square body** that **moves** around the screen with the cluster being scanned, instead of staying fixed in the middle.

For iteration notes, behavior checklist, and file map, see **[`docs/PROJECT_CONTEXT.md`](docs/PROJECT_CONTEXT.md)**.

## Run locally

```bash
npm install
npm run dev
```

Open the URL Vite prints (for example `http://127.0.0.1:5173/`) and scroll the article. Scan targets are elements with `data-scan` in the markup; the crawler assigns `data-scan-key` at startup.

Build for production:

```bash
npm run build
```

## GitHub Pages

Merging into `main` triggers [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml), which builds with Vite and publishes the `dist` folder to GitHub Pages.

Live site (after the first successful deploy):

**https://daliife.github.io/web-crawler-visualizer/**

One-time repo setup: **Settings → Pages → Build and deployment → Source → GitHub Actions**.

## Accessibility

With **`prefers-reduced-motion: reduce`**, legs and the aim tip snap to targets instead of easing.

## Stack

Vite 6, TypeScript, plain DOM + SVG—no React. The overlay updates every animation frame from measured rects, which keeps the implementation straightforward for this use case.

<div align="center">

<img src="req/img/fav/favicon.svg" width="60" height="60" alt="PS monogram">

# Prabhat Singh

**A portfolio that reads like a request trace.**

Full Stack Engineer · MERN &amp; GenAI · Mumbai, IN

[![live](https://img.shields.io/badge/live-pra1233.github.io-7c5cff?style=flat&labelColor=0e0d1a)](https://pra1233.github.io)
[![stack](https://img.shields.io/badge/stack-vanilla%20HTML%20%C2%B7%20CSS%20%C2%B7%20JS-7c5cff?style=flat&labelColor=0e0d1a)](#02--the-engineering)
[![build](https://img.shields.io/badge/build-none-7c5cff?style=flat&labelColor=0e0d1a)](#04--run-it-locally)
[![license](https://img.shields.io/badge/license-MIT-7c5cff?style=flat&labelColor=0e0d1a)](LICENSE)

<br>

**[Open the live site →](https://pra1233.github.io)**

[Concept](#00--the-concept) · [Engineering](#01--the-engineering) · [Layout](#02--repository-layout) · [Run it](#03--run-it-locally) · [Make it yours](#04--make-it-your-own)

</div>

---

## 00 · The concept

Every section speaks the language of a request pipeline, because that's what the work actually is — RAG chatbots, LLM extraction, and full-stack platforms that live or die on whether a request makes it through cleanly:

```
prabhat@local:~$ npm run deploy -- --env=production

  ✓ build      compiling the build graph
  ✓ index      embedding & indexing context
  ✓ retrieve   retrieving the nearest match
  ✓ respond    generating a grounded response

  ✓ response streamed · ready
```

| # | Section | Rendered as |
|:--|:--|:--|
| `boot` | Preloader | A four-stage deploy with a progress ticker and a curtain reveal |
| `01` | `whoami` | Identity card with 3D tilt, a manifesto, and three operating principles |
| `02` | `experience.log` | Roles as releases, CereLabs → Mindstack, plus a by-the-numbers strip |
| `03` | `ls -la projects/` | Four shipped projects — ValuPro, LLM extraction, Queryfic 2.0, MoveAI |
| `04` | `cat stack.config.js` | The toolchain as an annotated JS config, cross-linked to three cards |
| `05` | `core.strengths()` | Three strengths and an education record |
| `06` | `POST /contact` | Email, LinkedIn and GitHub, plus a terminal line that copies the address |

The hero's background is a live canvas mesh — service nodes wired into a sparse network, with small packets travelling the edges. The foreground graph traces one real request through the stack this site is built on: `client → POST /chat → embed query → qdrant.search() → context ready → response · 200 OK`.

## 01 · The engineering

No framework. No build step. No `node_modules`. What you see is what ships.

| Layer | Choice |
|:--|:--|
| Markup | One semantic `index.html` |
| Styles | One hand-written stylesheet; design tokens (CSS custom properties) drive both themes |
| Behaviour | Three deferred vanilla-JS files: `preloader.js`, `main.js`, `cursor.js` |
| Motion | [Lenis](https://github.com/darkroomengineering/lenis) 1.1.14 via jsDelivr, the only third-party library. It's optional: without it, anchors fall back to native smooth scrolling |
| Type | Space Grotesk + JetBrains Mono, self-hosted variable `woff2`, preloaded, `font-display: swap` |
| Hosting | GitHub Pages, straight from `main` |

**Built to degrade gracefully**

- `prefers-reduced-motion` skips the decode/scramble text, the preloader animation, the custom cursor, and the canvas's own motion — it renders one still frame instead.
- A watchdog forces the preloader to finish if anything stalls.
- The canvas is frugal: device-pixel ratio capped at 1.5, particle count scales with viewport area, resizes are debounced, and the render loop stops while the tab is hidden.
- Accessible by structure: skip link, `role="status"` loader with `aria-live`, scroll-spy driven `aria-current`, an `aria-expanded` menu toggle that closes with `Esc`, decorative layers marked `aria-hidden`.
- Findable: JSON-LD `Person`/`ProfilePage` graph, Open Graph and Twitter cards, a canonical URL, `rel="me"` identity links, `robots.txt` + `sitemap.xml`.

## 02 · Repository layout

```text
.
├── index.html              # the whole site: one page
├── req/
│   ├── css/styles.css      # tokens + every component, both themes
│   ├── js/
│   │   ├── preloader.js    # the deploy sequence
│   │   ├── main.js         # nav · theme · clock · decode · reveals · hero canvas
│   │   └── cursor.js       # action-labelled cursor
│   ├── fonts/              # Space Grotesk + JetBrains Mono (variable woff2)
│   └── img/                # profile photo + favicon set + generator script
├── robots.txt
├── sitemap.xml
└── LICENSE
```

## 03 · Run it locally

Nothing to install, nothing to build:

```bash
git clone https://github.com/Pra1233/<this-repo>.git
cd <this-repo>
python3 -m http.server 8000    # or: npx serve
```

Open `http://localhost:8000`. Serve it rather than double-clicking `index.html`, so the self-hosted fonts load in every browser.

## 04 · Make it your own

1. **Content.** Every word lives in `index.html`: hero, whoami, experience log, projects, stack, strengths/education, and contact.
2. **Identity.** Replace `req/img/profile.jpg` / `.webp`, then regenerate the favicon set with `python3 req/img/fav/make_favicons.py` — it draws the monogram from vector strokes, so no font is needed.
3. **Look.** Retune the tokens at the top of `req/css/styles.css`. Light-theme overrides live in `:root[data-theme="light"]`.
4. **Voice.** The deploy log lines are the `plan` array in `req/js/preloader.js`. The hero's trace labels are the `data-cursor` attributes on the SVG nodes in `index.html`.
5. **Metadata.** Update the `<title>`, description, Open Graph/Twitter tags, JSON-LD, and `rel="me"` links in `<head>`.
6. **Domain.** `robots.txt`, `sitemap.xml`, and the canonical/OG URLs assume `https://pra1233.github.io` — update them if the site is deployed elsewhere.

<details>
<summary><b>Design tokens at a glance</b></summary>

<br>

| Token | Night | Day |
|:--|:--|:--|
| `--bg` | ![](https://placehold.co/12x12/0a0912/0a0912.png) `#0a0912` | ![](https://placehold.co/12x12/f6f5fb/f6f5fb.png) `#f6f5fb` |
| `--ink` | ![](https://placehold.co/12x12/f3f0fc/f3f0fc.png) `#f3f0fc` | ![](https://placehold.co/12x12/120f24/120f24.png) `#120f24` |
| `--accent` | ![](https://placehold.co/12x12/7c5cff/7c5cff.png) `#7c5cff` | ![](https://placehold.co/12x12/5b3df0/5b3df0.png) `#5b3df0` |

- **Type:** Space Grotesk (`--font-sans`) and JetBrains Mono (`--font-mono`).
- **Motion:** `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`; durations 140 / 220 / 320 / 520 ms.

</details>

## Credits

This site's architecture — the deploy-themed preloader, the reveal/stagger system, the custom cursor, and the card ↔ code cross-highlight — started as a fork of [aradhyapuneeth/aradhyapuneeth.github.io](https://github.com/aradhyapuneeth/aradhyapuneeth.github.io) by Puneeth Aradhya (MIT licensed), redesigned around a different concept, palette, and content for this profile. See [LICENSE](LICENSE) for both copyright notices.

- **Smooth scroll:** [Lenis](https://github.com/darkroomengineering/lenis) by darkroom.engineering (MIT).
- **Type:**
  - [Space Grotesk](https://github.com/floriankarsten/space-grotesk) by Florian Karsten (SIL OFL 1.1).
  - [JetBrains Mono](https://github.com/JetBrains/JetBrainsMono) by JetBrains (SIL OFL 1.1).

## License

The code is [MIT](LICENSE). The **personal content** (photo, name, résumé details) is not part of the license — please swap in your own if you fork this.

---

<div align="center">

<sub><code>status: operational</code></sub>

[Website](https://pra1233.github.io) · [LinkedIn](https://www.linkedin.com/in/iamprabhat-singh/) · [GitHub](https://github.com/Pra1233) · [Email](mailto:prabhatsingh5725@gmail.com)

</div>

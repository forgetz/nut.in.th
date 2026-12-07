# Nebula — nut.in.th

Portfolio site for **nut.in.th**, built with [Astro](https://astro.build) as plain static HTML and uploaded to the host over FTP.
The old PHP site in the repository root is kept only as a backup and is not part of this build.

## Commands (run inside `nebula/`)

| Command | What it does |
| --- | --- |
| `npm install` | Install dependencies (once) |
| `npm run dev` | Local dev server at http://localhost:4321 |
| `npm run build` | Build the static site into `dist/` |
| `npm run preview` | Serve `dist/` locally to check the build |
| `npm run deploy` | Build, then upload `dist/` over FTP (settings in `.env`) |
| `npm run deploy -- --skip-build` | Upload the existing `dist/` without rebuilding |

## Pages

Every page exists in Thai (`/th/…`) and English (`/en/…`). `/` sends visitors to their language (Thai by default, remembers the last choice).

- `/th/` `/en/` — home: hero, selected work, latest gallery images, about, contact
- `/…/work/` and `/…/work/<slug>/` — projects
- `/…/gallery/` — ComfyUI images
- `/…/sites/` — links to sub-sites (nebula.nut.in.th, lunax.nut.in.th, …)
- `/…/terms/` — terms of service
- `/…/privacy/` — privacy policy (PDPA)
- `/404.html`, `sitemap-index.xml`, `robots.txt`, `.htaccess`

## Editing content

| What | Where |
| --- | --- |
| Name, contact email (encoded `emailCode`, revealed on click), GitHub/LinkedIn, hero credit | `src/i18n/ui.ts` → `site` |
| All UI text (both languages) | `src/i18n/ui.ts` → `ui.th` / `ui.en` |
| Projects | `src/content/projects/th/<slug>.md` + `en/<slug>.md` (same file name in both) |
| Sub-site links | `src/data/sites.ts` |
| Terms / privacy | `src/content/legal/{th,en}/{terms,privacy}.md` (update `updated:` when you change them) |
| Hero scenes | put images in `src/assets/hero/` (jpg/png/webp), each with an optional seamless loop `<same-name>.mp4`. One is picked at random per visit |
| Colours, spacing, type | `src/styles/tokens.css` |

Anything marked **PLACEHOLDER** should be replaced with real details. The legal pages are a reasonable template for a personal portfolio, not legal advice.

### Projects

```md
---
title: Project name
summary: One line on what it is and the result
year: 2025
role: Front-end development
stack: [Astro, TypeScript]
link: https://example.com       # optional
cover: ./cover.png              # optional, path relative to the .md file
coverAlt: Screenshot of …       # optional
featured: true                  # shown on the home page
---

Longer write-up in Markdown.
```

### Gallery (ComfyUI)

Drop images into `nebula/gallery/` and build. See `gallery/README.md` for captions.
Images are re-encoded to WebP at build time, which also strips the ComfyUI prompt/workflow metadata embedded in the PNGs.

## Deploying

1. Copy `.env.example` to `.env` (git-ignored) and fill in `FTP_HOST`, `FTP_PORT`, `FTP_USER`, `FTP_PASS`, `FTP_DIR`, `FTP_SECURE`. nut.in.th is behind Cloudflare, which does not pass FTP: use the FTP host name from the hosting panel.
2. `npm run deploy`.

The upload adds and overwrites files; it never deletes anything on the server. If old PHP files (e.g. `index.php`) are still in the web root, the included `.htaccess` sets `DirectoryIndex index.html` so the new site wins. Remove the old files from the server when you no longer need them.

Manual alternative: run `npm run build` and upload the **contents** of `dist/` (including the hidden `.htaccess`) to the web root with any FTP client.

## Design

The UI follows the [unslop](https://github.com/heydamir/unslop) rules: one ink neutral ramp, three text roles, one teal accent, a 4px spacing scale, IBM Plex Sans/Sans Thai/Mono (self-hosted), no gradients, glows or looping motion. "Nebula" lives in the name and in one real photograph in the hero. The rest of the interface stays quiet.

## Images and video

- Hero: random scene from `src/assets/hero/` (photo + optional `<name>.mp4` loop, crossfaded so the seam never shows; skipped only for data saver). Loop jobs: `scripts/comfy/examples/hero-videos.json`
- Sub-site cards: `src/assets/sites/<id>.jpg` + optional seamless `<id>.mp4` loop (plays on its own while on screen, every device; data saver keeps the still)
- Gallery: `gallery/<name>.jpg` + optional `<name>.mp4`
- About: `src/assets/about.jpg`; NebulaStudio page: `src/assets/nebula-studio.jpg`; 404: `src/assets/404.jpg`; share image: `public/og.jpg`

Generated images and clips were made with ComfyUI (Qwen Image 2.1 and MiniMax H3 image-to-video).
- ComfyUI helper scripts: `scripts/comfy/` (see its README)

## Notes (blog)

- Write `src/content/notes/th/<slug>.md` and `en/<slug>.md` (same slug). Frontmatter: `title`, `summary`, `date`, optional `tags`, `cover`, `coverAlt`, `draft`
- `draft: true` keeps a post out of the build. Preview drafts locally with `SHOW_DRAFTS=1 npm run dev`
- The Notes page and its menu link appear automatically once one post is published

## Work page and gallery

- Work page: type filter chips come from each project's `kind`; project pages link to the previous/next project
- Gallery: `gallery/order.txt` sets the order; the gallery page has an All / Images / Videos filter; swipe left/right in the viewer on phones

## Auto-deploy

`.github/workflows/deploy.yml` builds and uploads on every push to master that touches `nebula/`. Add these repository secrets first:
`FTP_HOST`, `FTP_PORT`, `FTP_USER`, `FTP_PASS`, `FTP_DIR` (and optionally `FTP_SECURE`). Without them the job only builds.
You can also run it by hand from the Actions tab (Run workflow).

## Social sharing and SEO

- Every page gets its own 1200×630 share image, generated at build time by `src/pages/og/[...slug].ts`
  (layout in `src/lib/og.ts`, satori + resvg, Thai uses the site's own fonts). URLs: `/og/<lang>/<page>.jpg`
- `BaseLayout` props: `image`, `imageAlt`, `type="article"`, `published`, `tags`, `jsonLd`, `noindex`
- JSON-LD (schema.org) helpers in `src/lib/seo.ts`: WebSite + Person (home), CreativeWork (projects),
  BlogPosting (notes), BreadcrumbList (sub pages), WebApplication (NebulaStudio)
- RSS: `/th/notes/rss.xml`, `/en/notes/rss.xml`; sitemap: `/sitemap-index.xml`
- To check how a link looks when shared: Facebook Sharing Debugger, LinkedIn Post Inspector, or opengraph.xyz

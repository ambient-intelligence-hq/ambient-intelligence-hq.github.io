# Ambient site

The marketing site, blog, and developer docs for **Ambient** — the
open-source video engine for AI agents. *Any video in. Any outcome out.*

Built with [Astro](https://astro.build). The landing page is an Astro page;
**blog posts are Markdown** in a content collection, and the **developer docs
are MDX** rendered by [Starlight](https://starlight.astro.build).

Design: a near-black (or off-white) canvas inside a hairline-framed column with
"+" marks where the lines cross, Geist for text, Geist Mono for small
uppercase labels, and one orange accent used sparingly. The landing page is
dark; the blog opens in light mode with a light/dark toggle the reader's
browser remembers; the docs and the replay gallery follow the OS setting.

## Structure

```
site/
├── astro.config.mjs          # site URL + base path config
├── package.json
├── src/
│   ├── layouts/Site.astro     # shared shell: <head>, nav, footer, theme toggle
│   ├── content.config.ts      # blog + docs collection schemas
│   ├── content/blog/          # ← blog posts (.md / .mdx, or a folder with images)
│   │   └── introducing-ambient.md
│   ├── content/docs/docs/     # ← developer docs (Starlight), one .mdx per page
│   ├── assets/docs/           # docs screenshots (optimized at build time)
│   ├── styles/starlight.css   # Ambient theme for the docs (dark + light)
│   ├── styles/blog.css        # blog list, post header, prose
│   ├── styles/report.css      # research-report layout (format: report posts)
│   ├── lib/blog.ts            # post listing, reading time, date format
│   ├── plugins/               # remark-reading-time
│   └── pages/
│       ├── index.astro        # landing page
│       ├── blog/index.astro   # post listing (generated from the collection)
│       ├── blog/[...slug].astro   # renders each Markdown post
│       └── rss.xml.js         # RSS feed
└── public/assets/             # css, js, images, videos
    ├── css/site.css            # design system: tokens (dark + light), frame, nav, footer
    ├── css/landing.css         # landing-page-only styles
    └── js/{site,landing,demo}.js  # shared interactions, demo sandbox, Calendly popup
```

## Develop

```bash
cd site
npm install
npm run dev        # http://localhost:4321
```

`npm run build` outputs static files to `site/dist/`; `npm run preview` serves
that build.

## Writing a blog post

Add a Markdown (`.md`) or MDX (`.mdx`) file to `src/content/blog/`. The name
becomes the URL slug (`my-post.mdx` → `/blog/my-post/`). If the post has
images, make it a folder instead and keep the images next to it:

```
src/content/blog/my-post/
├── index.mdx      # → /blog/my-post/
├── cover.jpg
└── diagram.png
```

Frontmatter:

```markdown
---
title: My post title
description: One-line summary for the card + <meta> + RSS.
date: 2026-10-01
tag: Engineering         # shown as the card pill
cover: ./cover.jpg       # optional; also used as the social preview image
coverAlt: What the cover shows
draft: false             # true: visible in `npm run dev`, left out of builds
---

Write the body in **Markdown**. Headings, lists, `inline code`, and
blockquotes are all styled to match the site.

![Alt text](./diagram.png)
```

- **Reading time** is calculated at build time (`src/plugins/remark-reading-time.mjs`).
  Set `readingTime: 5 min read` in the frontmatter only to override it.
- **Images** referenced with a relative path (`./diagram.png`) and the `cover`
  are optimized by Astro (`astro:assets`): resized, converted to WebP, and lazy-loaded.
- **MDX** posts can import and use components, e.g. a video embed or an
  interactive demo, alongside Markdown.

The listing, the post page, and the RSS feed pick it up automatically — no code
changes. To manage posts through a web UI instead of editing Markdown directly,
a git-based CMS such as [Keystatic](https://keystatic.com) or
[Decap](https://decapcms.org) can be layered on top (it commits to
`src/content/blog/`).

## Writing docs

Docs are [Starlight](https://starlight.astro.build) pages: MDX files under
`src/content/docs/docs/`. The path becomes the URL
(`sdk/quickstart.mdx` → `/docs/sdk/quickstart/`). Each page needs a `title` and
`description` in its frontmatter. To add a page, create the file and add its
slug to the `sidebar` in `astro.config.mjs`.

- Use Starlight's components (`Steps`, `Tabs`, `Aside`, `CardGrid`, `LinkCard`)
  from `@astrojs/starlight/components`.
- Give code fences a title: ```` ```bash title="Terminal" ````.
- **Link between docs pages with relative paths** (`../operations/`) so links
  keep working when the site is served under a `BASE_PATH`.
- Put screenshots in `src/assets/docs/` and reference them relatively; Astro
  optimizes them at build time.

Search (Pagefind), the sidebar, the on-page table of contents, and
prev/next links are generated; there's nothing to maintain by hand.

### Docs for AI agents

- **`public/agents/setup.md`** is the setup guide coding agents follow when a
  user pastes the "Set up with your coding agent" prompt (Quickstart page and
  homepage). It's served as-is at `/agents/setup.md`. Keep its commands, flags,
  and expected output in sync with `install/install.sh` and `ambientctl`, and
  bump `version`/`updated` in its frontmatter when you change it. When an agent
  gets stuck in practice, add the case to its Troubleshooting table.
- **`/llms.txt`, `/llms-full.txt`, `/llms-small.txt`** are generated from the
  docs by `starlight-llms-txt` (configured in `astro.config.mjs`). Pages marked
  `draft: true` are left out.

## Editing pages

- **Landing** — edit `src/pages/index.astro`.
- **Nav / footer** — `src/layouts/Site.astro`.
- **Design tokens** — CSS variables at the top of `public/assets/css/site.css`
  (dark on `:root`, light on `:root[data-theme="light"]`). The docs mirror them
  in `src/styles/starlight.css`, the replay app in `replay/src/globals.css`.
- **Blog theme** — pages pass `theme="light" themeToggle` to `Site.astro`.

## Deploying to GitHub Pages

`.github/workflows/pages.yml` builds the site and publishes `site/dist/` on every
push to `main` that touches `site/`.

One-time setup: **Repo → Settings → Pages → Source: GitHub Actions.**

If you deploy to a **project page** (`your-org.github.io/<repo>/`) rather than a
user/org page or custom domain, set `base: "/<repo>"` in `astro.config.mjs` so
asset and link paths resolve. (Markdown post links written as `/docs/...` should
then include the base too.)

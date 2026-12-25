# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Commands

Requires Node >= 22.23.4.

- `npm run build`: static build to `dist/`. This is the only automated check; it validates blog frontmatter against the collection schema.
- `npm run preview`: serve the built `dist/` locally.
- `npm run astro -- <command>`: run the Astro CLI, e.g. `npm run astro -- dev --background` (`astro` is not necessarily on PATH).

No test runner, linter or formatter is configured. `astro check` needs `@astrojs/check` and `typescript`, which are not in `package.json`.

## Deployment

The site is fully static: there is no Astro adapter, and `wrangler.jsonc` serves `./dist` as Cloudflare Workers static assets (Worker name `astropages`). Build before deploying. `wrangler` is not a project dependency.

`site` in `astro.config.mjs` must match the deployed URL, because canonical URLs, the sitemap and RSS links are derived from it.

## Architecture

An Astro blog, still largely the content of the official `blog` starter template.

- **Blog posts**: Markdown/MDX files in `src/content/blog/` are loaded by the `blog` collection in `src/content.config.ts`, which defines the frontmatter schema. The file's collection `id` becomes its URL (`/blog/<id>/`). The collection is consumed by `src/utils/posts.ts` (newest first; used by the blog index and tag pages), `src/pages/blog/[...slug].astro` (post pages) and `src/pages/rss.xml.js`. Check all of them when changing the schema.
- **`heroImage`** uses the `image()` schema helper, so it is a path relative to the post file (e.g. `../../assets/x.jpg`), not a `public/` URL.
- **`src/layouts/BlogPost.astro`** takes the collection's `data` type as its props. `src/pages/about.astro` also uses it directly and passes those props by hand, so new required schema fields must be added there too.
- **Page shell**: there is no shared base layout. The home page, the blog index, the tag page and `BlogPost.astro` each assemble `<html>`, `BaseHead`, `Header` and `Footer` themselves, so shell-level changes must be repeated in all four.
- **`src/components/BaseHead.astro`** imports `global.css` and sets up the font and SEO metadata, so every page needs it. Its `image` prop (the OG image) falls back to a placeholder; `BlogPost.astro` does not currently pass `heroImage` to it.
- **Font**: Atkinson is declared through the `fonts` option in `astro.config.mjs` and exposed as `--font-atkinson`. The files live in `src/assets/fonts/`.
- **Colours** in `global.css`: the `--black` and `--gray*` variables are bare RGB triplets, used as `rgb(var(--gray))`; `--accent*` are ordinary hex values.
- The site title and description come from `src/consts.ts`.
- **Post sidebar**: `[...slug].astro` passes `PostSidebar.astro` to the `sidebar` slot of `BlogPost.astro`, only when the post has headings or linked posts. `src/utils/postLinks.ts` finds links in both directions by scanning the raw Markdown for `/blog/<id>/` URLs. From 1100px it is a right-hand column; below that it is a popover drawer. The breakpoint is repeated in both `.astro` files.
- **Tags**: optional `tags` frontmatter. `src/utils/tags.ts` turns a tag into a slug, and tags with the same slug (e.g. `Astro` and `astro`) are treated as one. Pages are generated at `/blog/tags/<slug>/`, so do not create a `tags/` folder in `src/content/blog/`.

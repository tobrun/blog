# Blog

A static [Astro 6](https://astro.build) blog. Posts are Markdown files in this repo. Every push to
`main` deploys to Vercel, and every pull request gets a preview URL.

**Built in:** tag pages, a paginated archive, full-text search (Pagefind), RSS with full content, a
sitemap, generated Open Graph images, Giscus comments, share links, light and dark colourways, reading time, a table
of contents that follows your place, copy buttons on code and Vercel Web Analytics.

## Quick start

Requires Node 24 (see `engines` in `package.json`).

```bash
git clone <this-repo> blog && cd blog
npm ci
npm run dev          # http://localhost:4321, drafts included
```

| Command           | What it does                                                 |
| ----------------- | ------------------------------------------------------------ |
| `npm run dev`     | Local dev server with hot reload. Shows drafts.              |
| `npm run build`   | Production build to `dist/` plus the Pagefind search index.  |
| `npm run preview` | Serves `dist/` locally. Use it to test search (needs build). |
| `npm run check`   | Type-checks `.astro`/`.ts` files and validates frontmatter.  |
| `npm run lint`    | ESLint.                                                      |
| `npm run format`  | Prettier (`format:check` is used in CI).                     |

## Writing a post

1. Create a folder named after the URL slug and copy the template into it:

   ```bash
   mkdir src/content/blog/my-new-post
   cp templates/post.md src/content/blog/my-new-post/index.md
   ```

   The post will live at `/blog/my-new-post/`.

   `post.md` is a blank starting point. The other templates add a structure and writing prompts
   for a specific type of post. The prompts are HTML comments: answer them in your own words and
   delete them as you go.

   | Template             | Use it when you want to                                 |
   | -------------------- | ------------------------------------------------------- |
   | `idea.md`            | Explain one concept so the reader can think with it     |
   | `opinion.md`         | Take a position and argue for it                        |
   | `build-log.md`       | Show what you built, the decisions and what you learned |
   | `deep-dive.md`       | Explain how something works under the hood              |
   | `lessons-learned.md` | Look back on an experience and pull out what transfers  |

2. Fill in the frontmatter. Keep `draft: true` while you write.
3. Put images in the same folder and reference them relatively, e.g. `![Alt text](./diagram.png)`.
   They are converted to responsive WebP at build time.
4. Preview with `npm run dev`, or push a branch and open a PR to get a Vercel preview URL.
5. Set `draft: false` and merge to `main`. Within about two minutes the post is live on the home
   page, archive, tag pages, RSS, sitemap and search, with comments and a social card.

### Frontmatter

An invalid field fails the build with a clear error, so mistakes never reach production.

| Field          | Required | Notes                                                           |
| -------------- | -------- | --------------------------------------------------------------- |
| `title`        | yes      | ≤ 100 characters                                                |
| `description`  | yes      | 50–160 characters; used in search results, RSS and social cards |
| `pubDate`      | yes      | `2026-12-03`                                                    |
| `updatedDate`  | no       | Shows an "Updated" label                                        |
| `tags`         | no       | Lowercase kebab-case, e.g. `['web-dev', 'astro']`               |
| `draft`        | no       | `true` hides the post from production, RSS, sitemap and search  |
| `heroImage`    | no       | Relative path, e.g. `./hero.jpg`                                |
| `heroImageAlt` | no       | Alt text for the hero image                                     |
| `ogImage`      | no       | 1200×630 image that replaces the generated social card          |
| `canonicalURL` | no       | For posts cross-posted from elsewhere                           |
| `comments`     | no       | `false` turns off Giscus for this post                          |

A table of contents is added automatically when a post has 3 or more `##`/`###` headings.

## Configuration

Site-wide settings live in [`src/site.config.ts`](src/site.config.ts): URL, title, author, social
links and Giscus IDs. The URL there also drives `astro.config.mjs`, canonical links, RSS, the
sitemap and `robots.txt`.

Other places to customise:

- Design system: the Console look lives in `src/styles/tokens.css` (colour,
  type, space, with the graphite dark and the paper light colourway) and `src/styles/global.css`
  (buttons, panels, the post trail and the prose). Amber marks a person (the author, the current
  heading, the main action) and cool blue marks a time. Change colours in `tokens.css` only.
- Typefaces: Host Grotesk and Atkinson Hyperlegible Mono, self-hosted through `@fontsource`
- Avatar: `public/avatar.png`; favicon: `public/favicon.svg`
- Social card design: `src/utils/og.ts`

### Comments (Giscus)

Comments stay hidden until `GISCUS.repoId` and `GISCUS.categoryId` are set.

1. Use a **public** repo with Discussions enabled. If this repo is private, create a separate public
   repo (e.g. `blog-comments`) just for Giscus.
2. Install the [Giscus app](https://github.com/apps/giscus) on that repo.
3. Pick a Discussions category with the **Announcement** type, so only Giscus can create threads.
   The built-in **Announcements** category works; this blog uses it.
4. On [giscus.app](https://giscus.app), enter the repo, choose mapping **pathname**, pick the
   category, and copy `data-repo-id` and `data-category-id` into `src/site.config.ts`.

## Deploying to Vercel

1. In Vercel, choose **Add New → Project** and import this repo. The Astro preset is detected, and
   `vercel.json` sets the build command (`npm run build`, which includes Pagefind) and the output
   directory (`dist`). The Node version comes from `engines` in `package.json`.
2. **Project → Settings → Domains**: add `blog.<your-domain>`.
3. At your DNS provider, add a `CNAME` record for `blog` pointing to the target Vercel shows. Copy
   it from the dashboard rather than hard-coding a value. Vercel issues the TLS certificate
   automatically.
4. `vercel.json` 301-redirects the project's `.vercel.app` host to the custom domain so search
   engines see only one host. If you rename the project or change domains, update the `host` value
   and `destination` there. Preview URLs are not affected.
5. **Project → Analytics**: enable Web Analytics.

## CI

`.github/workflows/ci.yml` runs on every PR and push to `main`: `npm ci`, `astro check`, ESLint,
Prettier, the full build including Pagefind, and a Lychee check of internal links and anchors.

### Pre-commit hook

`.githooks/pre-commit` runs `astro check`, ESLint and Prettier before every commit, so a post whose
frontmatter breaks the content schema (for example a `description` over 160 characters) is rejected
locally instead of failing the deploy.
`npm install` activates it by pointing `core.hooksPath` at `.githooks`.

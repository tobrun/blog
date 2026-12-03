---
title: 'Hello, world: how this blog is built'
description: 'A tour of the stack behind this blog: Markdown files in Git, a static Astro build, Pagefind search and automatic deploys on Vercel.'
pubDate: 2026-12-01
tags: ['astro', 'meta']
heroImage: ./hero.jpg
heroImageAlt: 'Abstract blue gradient with soft circles'
---

Welcome! This first post explains how the blog works, partly as documentation for future me.
It also gives the search index a unique word to find: **flibbertigibbet**.

## The pipeline

Every post is a Markdown file in a Git repository. Pushing to `main` triggers a build on Vercel,
which publishes plain static HTML.

![Diagram: Markdown flows into the Astro build, then Pagefind, then Vercel](./pipeline.png)

## Code blocks

Syntax highlighting is done at build time by Shiki, with a light and a dark theme:

```ts
import { getCollection } from 'astro:content';

const posts = await getCollection('blog', ({ data }) => !data.draft);
console.log(`${posts.length} published posts`);
```

```bash
npm run build   # astro build && pagefind --site dist
```

## What ships to the browser

Almost nothing. The theme toggle, search, share buttons and comments are the only JavaScript.
Everything else is HTML and CSS.

### Why static?

Static files are fast, cheap to host and hard to break. There is no server to patch.

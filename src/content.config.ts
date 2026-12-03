import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const kebab = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const blog = defineCollection({
  // Each post lives in its own folder: src/content/blog/<slug>/index.md
  loader: glob({
    base: './src/content/blog',
    pattern: '*/index.md',
    generateId: ({ entry }) => entry.replace(/\/index\.md$/, ''),
  }),
  schema: ({ image }) =>
    z.object({
      title: z.string().max(100),
      description: z.string().min(50).max(160),
      pubDate: z.coerce.date(),
      updatedDate: z.coerce.date().optional(),
      tags: z
        .array(z.string().regex(kebab, 'Tags must be lowercase kebab-case, e.g. "web-dev"'))
        .default([]),
      draft: z.boolean().default(false),
      heroImage: image().optional(),
      heroImageAlt: z.string().optional(),
      ogImage: image().optional(),
      canonicalURL: z.url().optional(),
      comments: z.boolean().default(true),
    }),
});

export const collections = { blog };

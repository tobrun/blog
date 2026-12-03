import type { MarkdownHeading } from 'astro';
import { getCollection, render, type CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'blog'>;

/** All posts, newest first. Drafts are visible in `astro dev` only. */
export async function getPosts(): Promise<Post[]> {
  const posts = await getCollection('blog', ({ data }) => import.meta.env.DEV || !data.draft);
  return posts.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

/** Map of tag → posts, sorted by tag name. */
export async function getTags(): Promise<Map<string, Post[]>> {
  const tags = new Map<string, Post[]>();
  for (const post of await getPosts()) {
    for (const tag of post.data.tags) {
      tags.set(tag, [...(tags.get(tag) ?? []), post]);
    }
  }
  return new Map([...tags].sort(([a], [b]) => a.localeCompare(b)));
}

export const postUrl = (post: Post) => `/blog/${post.id}/`;
export const tagUrl = (tag: string) => `/tags/${tag}/`;
export const ogUrl = (post: Post) => `/og/${post.id}.png`;

export function formatDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

/** ISO calendar date, the form the theme sets in its measured face: 2026-12-01. */
export const isoDate = (date: Date) => date.toISOString().slice(0, 10);

const renderCache = new Map<string, Promise<{ minutes: number; headings: MarkdownHeading[] }>>();

/** One render per post, shared by every list that needs its reading time or its headings. */
function getRendered(post: Post) {
  let rendered = renderCache.get(post.id);
  if (!rendered) {
    rendered = render(post).then(({ remarkPluginFrontmatter, headings }) => ({
      minutes: Number(remarkPluginFrontmatter.minutes) || 1,
      headings,
    }));
    renderCache.set(post.id, rendered);
  }
  return rendered;
}

/** Whole minutes to read a post, from the remark plugin's count of the rendered text. */
export const getMinutes = async (post: Post) => (await getRendered(post)).minutes;

/** The post's h2 headings, for the contents shown with the latest post. */
export const getHeadings = async (post: Post) =>
  (await getRendered(post)).headings.filter((h) => h.depth === 2);

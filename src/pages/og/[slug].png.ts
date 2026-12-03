import type { APIRoute, GetStaticPaths } from 'astro';
import { renderOgImage } from '../../utils/og';
import { formatDate, getPosts, type Post } from '../../utils/posts';
import { SITE } from '../../site.config';

export const getStaticPaths = (async () => {
  const posts = (await getPosts()).filter((post) => !post.data.ogImage);
  return [
    ...posts.map((post) => ({ params: { slug: post.id }, props: { post } })),
    { params: { slug: 'default' }, props: { post: undefined } },
  ];
}) satisfies GetStaticPaths;

export const GET: APIRoute<{ post: Post | undefined }> = async ({ props }) => {
  const { post } = props;
  const png = await renderOgImage(
    post
      ? { title: post.data.title, subtitle: formatDate(post.data.pubDate) }
      : { title: SITE.tagline, subtitle: SITE.title },
  );
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};

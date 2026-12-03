import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { render } from 'astro:content';
import sanitizeHtml from 'sanitize-html';
import { SITE, AUTHOR } from '../site.config';
import { getPosts, postUrl } from '../utils/posts';

export async function GET(context: APIContext) {
  const site = context.site!;
  const container = await AstroContainer.create();
  const posts = await getPosts();

  const items = await Promise.all(
    posts.map(async (post) => {
      const { Content } = await render(post);
      const html = await container.renderToString(Content);
      // Make root-relative links and image URLs absolute so they work in feed readers.
      const absolute = html.replace(/(href|src)="\/(?!\/)/g, `$1="${site.origin}/`);
      return {
        title: post.data.title,
        description: post.data.description,
        pubDate: post.data.pubDate,
        link: postUrl(post),
        categories: post.data.tags,
        // RSS 2.0 <author> must be an email address; dc:creator takes a name.
        customData: `<dc:creator><![CDATA[${AUTHOR.name}]]></dc:creator>`,
        content: sanitizeHtml(absolute, {
          allowedTags: sanitizeHtml.defaults.allowedTags.concat(['img']),
          allowedAttributes: {
            ...sanitizeHtml.defaults.allowedAttributes,
            img: ['src', 'alt', 'width', 'height'],
          },
        }),
      };
    }),
  );

  return rss({
    title: SITE.title,
    description: SITE.tagline,
    site,
    items,
    trailingSlash: true,
    customData: `<language>${SITE.lang}</language><atom:link href="${new URL('rss.xml', site).href}" rel="self" type="application/rss+xml"/>`,
    xmlns: { atom: 'http://www.w3.org/2005/Atom', dc: 'http://purl.org/dc/elements/1.1/' },
  });
}

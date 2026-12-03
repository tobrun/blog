// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { unified } from '@astrojs/markdown-remark';
import rehypeSlug from 'rehype-slug';
import rehypeAutolinkHeadings from 'rehype-autolink-headings';
import { SITE } from './src/site.config.ts';
import { remarkReadingTime } from './src/plugins/remark-reading-time.mjs';

export default defineConfig({
  site: SITE.url,
  output: 'static',
  trailingSlash: 'always',
  build: {
    // Styles are small; inlining removes a render-blocking request.
    inlineStylesheets: 'always',
  },
  integrations: [
    sitemap({
      filter: (page) => !/\/(search|404)\/?$/.test(page),
    }),
  ],
  markdown: {
    processor: unified({
      remarkPlugins: [remarkReadingTime],
      rehypePlugins: [
        rehypeSlug,
        [
          rehypeAutolinkHeadings,
          {
            behavior: 'append',
            properties: { className: ['heading-anchor'], ariaLabel: 'Link to this section' },
            content: {
              type: 'element',
              tagName: 'svg',
              properties: {
                viewBox: '0 0 24 24',
                fill: 'none',
                stroke: 'currentColor',
                strokeWidth: 2,
                strokeLinecap: 'round',
                ariaHidden: 'true',
              },
              children: [
                {
                  type: 'element',
                  tagName: 'path',
                  properties: { d: 'M9 3 7 21M17 3l-2 18M4 9h17M3 15h17' },
                  children: [],
                },
              ],
            },
          },
        ],
      ],
    }),
    // Code colours come from the site's tokens (--astro-code-* in global.css), so both colourways follow.
    shikiConfig: { theme: 'css-variables', wrap: false },
  },
  image: {
    layout: 'constrained',
    responsiveStyles: true,
  },
  vite: {
    plugins: [tailwindcss()],
  },
});

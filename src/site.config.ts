// Single source of truth for site-wide settings.
// Every value marked TODO is an Owner input; replace it before going live.

export const SITE = {
  // Final production URL (no trailing slash). Drives canonical links, OG, RSS, sitemap and robots.txt.
  url: 'https://blog.tobrun.com',
  // TODO: blog title, tagline and language
  title: 'My Blog',
  tagline: 'Notes on software, tools and the craft of building things.',
  lang: 'en',
  locale: 'en_US',
  postsPerPage: 10,
};

export const AUTHOR = {
  // TODO: author details. Put the avatar image at public/avatar.png (square, ≥ 256px).
  name: 'Your Name',
  bio: 'Software engineer. I write about the things I build and the things I learn.',
  avatar: '/avatar.png',
  // X handle without @, used for twitter:creator. Leave empty to omit.
  twitter: '',
};

// TODO: social profile URLs. Empty strings are hidden in the footer.
// Every non-empty URL is also emitted as <link rel="me"> for verification.
export const SOCIALS = {
  github: 'https://github.com/your-handle',
  linkedin: '',
  x: '',
  bluesky: '',
  mastodon: '',
};

// TODO: Giscus settings. Copy these from https://giscus.app after installing
// the Giscus app on a public repo with Discussions enabled.
// Comments are disabled site-wide until repoId and categoryId are filled in.
export const GISCUS = {
  repo: 'your-handle/blog-comments' as `${string}/${string}`,
  repoId: '',
  category: 'Comments',
  categoryId: '',
  mapping: 'pathname',
  reactionsEnabled: '1',
  inputPosition: 'top',
  lang: 'en',
};

export const SOCIAL_LABELS: Record<keyof typeof SOCIALS, string> = {
  github: 'GitHub',
  linkedin: 'LinkedIn',
  x: 'X',
  bluesky: 'Bluesky',
  mastodon: 'Mastodon',
};

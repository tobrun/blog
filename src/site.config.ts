// Single source of truth for site-wide settings.

export const SITE = {
  // Final production URL (no trailing slash). Drives canonical links, OG, RSS, sitemap and robots.txt.
  url: 'https://blog.tobrun.com',
  title: 'Tobrun Van Nuland',
  tagline: 'Notes on AI engineering, platform architecture and the craft of building software.',
  lang: 'en',
  locale: 'en_US',
  postsPerPage: 10,
};

export const AUTHOR = {
  // Avatar lives at public/avatar.png (square, ≥ 256px).
  name: 'Tobrun Van Nuland',
  bio: 'Staff Engineer at Mapbox and founder of Nurbot. I write about AI engineering, platform architecture and developer experience.',
  avatar: '/avatar.png',
  // X handle without @, used for twitter:creator. Leave empty to omit.
  twitter: '',
};

// Social profile URLs. Empty strings are hidden in the footer.
// Every non-empty URL is also emitted as <link rel="me"> for verification.
export const SOCIALS = {
  github: 'https://github.com/tobrun',
  linkedin: 'https://www.linkedin.com/in/tobrun',
  huggingface: 'https://huggingface.co/tobrun',
  x: '',
  bluesky: '',
  mastodon: '',
};

// Giscus comments, backed by GitHub Discussions on this repo.
// Comments are disabled site-wide until categoryId is filled in: enable Discussions on
// tobrun/blog, install the Giscus app, create an Announcement category called
// Comments, then copy its data-category-id from https://giscus.app.
export const GISCUS = {
  repo: 'tobrun/blog' as `${string}/${string}`,
  repoId: 'R_kgDOWFTNSg',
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
  huggingface: 'Hugging Face',
  x: 'X',
  bluesky: 'Bluesky',
  mastodon: 'Mastodon',
};

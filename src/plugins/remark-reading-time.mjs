import getReadingTime from 'reading-time';
import { toString } from 'mdast-util-to-string';

/** Adds `minutesRead` ("4 min read") and `minutes` (4) to each Markdown file's frontmatter. */
export function remarkReadingTime() {
  return function (tree, { data }) {
    const readingTime = getReadingTime(toString(tree));
    data.astro.frontmatter.minutesRead = readingTime.text;
    data.astro.frontmatter.minutes = Math.max(1, Math.ceil(readingTime.minutes));
  };
}

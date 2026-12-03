import fs from 'node:fs/promises';
import { createRequire } from 'node:module';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import { SITE } from '../site.config';

const require = createRequire(import.meta.url);
const fontPath = (weight: 400 | 700) =>
  require.resolve(`@fontsource/inter/files/inter-latin-${weight}-normal.woff`);

let fonts: Promise<{ regular: Buffer; bold: Buffer }> | undefined;
const loadFonts = () =>
  (fonts ??= Promise.all([fs.readFile(fontPath(400)), fs.readFile(fontPath(700))]).then(
    ([regular, bold]) => ({ regular, bold }),
  ));

type Node = { type: string; props: Record<string, unknown> };
const h = (type: string, style: Record<string, unknown>, children?: unknown): Node => ({
  type,
  props: { style, children },
});

/** Renders a 1200×630 social card PNG. */
export async function renderOgImage({ title, subtitle }: { title: string; subtitle: string }) {
  const { regular, bold } = await loadFonts();
  const host = new URL(SITE.url).host;

  const tree = h(
    'div',
    {
      width: '100%',
      height: '100%',
      boxSizing: 'border-box',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      padding: '72px 80px',
      background: '#09090b',
      color: '#fafafa',
      fontFamily: 'Inter',
      borderTop: '16px solid #3b82f6',
    },
    [
      h('div', { display: 'flex', fontSize: 30, color: '#a1a1aa' }, SITE.title),
      h(
        'div',
        {
          display: 'flex',
          fontSize: title.length > 60 ? 60 : 72,
          fontWeight: 700,
          lineHeight: 1.15,
        },
        title,
      ),
      h(
        'div',
        { display: 'flex', justifyContent: 'space-between', fontSize: 28, color: '#a1a1aa' },
        [h('div', { display: 'flex' }, subtitle), h('div', { display: 'flex' }, host)],
      ),
    ],
  );

  const svg = await satori(tree as Parameters<typeof satori>[0], {
    width: 1200,
    height: 630,
    fonts: [
      { name: 'Inter', data: regular, weight: 400, style: 'normal' },
      { name: 'Inter', data: bold, weight: 700, style: 'normal' },
    ],
  });
  return new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } }).render().asPng();
}

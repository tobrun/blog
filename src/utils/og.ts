import fs from 'node:fs/promises';
import { createRequire } from 'node:module';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import { AUTHOR, SITE } from '../site.config';

const require = createRequire(import.meta.url);
const face = (pkg: string, name: string, weight: 400 | 500) =>
  require.resolve(`@fontsource/${pkg}/files/${name}-latin-${weight}-normal.woff`);

// Console, graphite. satori cannot read CSS variables, so these are the tokens in sRGB.
const COLOR = {
  paper: '#0d1013',
  paper2: '#15191c',
  ink: '#eceff2',
  muted: '#9da2a8',
  rule: '#2d3135',
  accent: '#f7b83d',
  cool: '#6ebcfc',
};

let fonts: Promise<{ sans: Buffer; sansMedium: Buffer; mono: Buffer }> | undefined;
const loadFonts = () =>
  (fonts ??= Promise.all([
    fs.readFile(face('host-grotesk', 'host-grotesk', 400)),
    fs.readFile(face('host-grotesk', 'host-grotesk', 500)),
    fs.readFile(face('atkinson-hyperlegible-mono', 'atkinson-hyperlegible-mono', 400)),
  ]).then(([sans, sansMedium, mono]) => ({ sans, sansMedium, mono })));

type Node = { type: string; props: Record<string, unknown> };
const h = (type: string, style: Record<string, unknown>, children?: unknown): Node => ({
  type,
  props: { style, children },
});

/** Renders a 1200×630 social card PNG: the post as a record on a graphite ground. */
export async function renderOgImage({ title, date }: { title: string; date?: string }) {
  const { sans, sansMedium, mono } = await loadFonts();
  const host = new URL(SITE.url).host;

  const tree = h(
    'div',
    {
      width: '100%',
      height: '100%',
      boxSizing: 'border-box',
      display: 'flex',
      padding: 40,
      background: COLOR.paper,
      color: COLOR.ink,
      fontFamily: 'Host Grotesk',
    },
    [
      h(
        'div',
        {
          width: '100%',
          height: '100%',
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '48px 56px',
          background: COLOR.paper2,
          border: `1px solid ${COLOR.rule}`,
          borderRadius: 10,
        },
        [
          h(
            'div',
            { display: 'flex', fontSize: 30, fontWeight: 500, color: COLOR.muted },
            SITE.title,
          ),
          h(
            'div',
            {
              display: 'flex',
              fontSize: title.length > 60 ? 62 : 76,
              fontWeight: 500,
              lineHeight: 1.05,
              letterSpacing: '-0.03em',
            },
            title,
          ),
          h(
            'div',
            {
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              paddingTop: 28,
              borderTop: `1px solid ${COLOR.rule}`,
              fontSize: 26,
            },
            [
              h('div', { display: 'flex', gap: 28 }, [
                h('div', { display: 'flex', color: COLOR.accent, fontWeight: 500 }, AUTHOR.name),
                date
                  ? h(
                      'div',
                      { display: 'flex', color: COLOR.cool, fontFamily: 'Atkinson Mono' },
                      date,
                    )
                  : h('div', {}, ''),
              ]),
              h('div', { display: 'flex', color: COLOR.muted, fontFamily: 'Atkinson Mono' }, host),
            ],
          ),
        ],
      ),
    ],
  );

  const svg = await satori(tree as Parameters<typeof satori>[0], {
    width: 1200,
    height: 630,
    fonts: [
      { name: 'Host Grotesk', data: sans, weight: 400, style: 'normal' },
      { name: 'Host Grotesk', data: sansMedium, weight: 500, style: 'normal' },
      { name: 'Atkinson Mono', data: mono, weight: 400, style: 'normal' },
    ],
  });
  return new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } }).render().asPng();
}

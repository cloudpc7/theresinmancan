/** @jest-environment node */
import { existsSync, readFileSync } from 'node:fs';

// The fonts come from the site itself (public/fonts), so a visitor's browser doesn't have to contact Google first.
const read = (path) => readFileSync(path, 'utf8');
const theme = read('src/theme/theme.css');
const indexHtml = read('index.html');
const getValue = (css, name) => css.match(new RegExp(`${name}:\\s*([^;]+);`))?.[1].replace(/["']/g, '').trim();

const FONTS = [...read('src/theme/fonts.css').matchAll(/@font-face\s*{([^}]*)}/g)].map(([, css]) => ({
  family: getValue(css, 'font-family'),
  weights: getValue(css, 'font-weight').split(' ').map(Number),
  display: getValue(css, 'font-display'),
  url: css.match(/url\(['"]?([^'")]+)/)[1],
}));
const hasWeight = ({ weights }, weight) => weight >= weights[0] && weight <= weights.at(-1);

test('nothing asks Google for fonts', () => {
  [theme, indexHtml, read('src/theme/global.css'), read('src/theme/fonts.css')].forEach((text) => {
    expect(text).not.toMatch(/fonts\.(googleapis|gstatic)\.com/);
  });
});

test.each([
  ['--font-body', 400],
  ['--font-body', 600],
  ['--font-display', 600],
])('the font of %s has a file for weight %i', (token, weight) => {
  const family = getValue(theme, token).split(',')[0];
  const font = FONTS.find((item) => item.family === family && hasWeight(item, weight));
  expect(font).toBeDefined();
  expect(existsSync(`public${font.url}`)).toBe(true);
});

test('text shows in another font until its own has loaded', () => {
  expect(FONTS.map(({ display }) => display)).toEqual(FONTS.map(() => 'swap'));
});

// A preload without crossorigin, or of another file, makes the browser load the font twice.
test('index.html loads every font early, and only once', () => {
  const preloads = [...indexHtml.matchAll(/<link\s[^>]*rel="preload"[^>]*>/g)].map(([tag]) => tag);
  expect(preloads.map((tag) => tag.match(/href="([^"]+)"/)[1]).toSorted()).toEqual(FONTS.map(({ url }) => url).toSorted());
  preloads.forEach((tag) => {
    expect(tag).toMatch(/as="font"/);
    expect(tag).toMatch(/type="font\/woff2"/);
    expect(tag).toMatch(/\scrossorigin/);
  });
});

test.each(['DM-Sans', 'Manuale'])('the license of %s is next to its file, which hosting it requires', (name) => {
  expect(read(`public/fonts/OFL-${name}.txt`)).toMatch(/SIL Open Font License, Version 1\.1/);
});

import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { Provider } from 'react-redux';
import { StaticRouter } from 'react-router';
import App from './App.jsx';
import { PAGES } from './constants/pages.js';
import { setupStore } from './store/store.js';
import { getFullUrl } from './utils/siteUrl.js';

// Only "npm run build" uses this, through scripts/prerender.js. It turns every page into HTML, so search engines and
// apps that show a preview of a link can read it without running any JavaScript.

const EMPTY_ROOT = '<div id="root"></div>';

const getFileName = ({ path }) => {
  if (path === '/') return 'index.html';
  return path === '*' ? '404.html' : `${path.slice(1)}/index.html`;
};

// React puts the tags for the head before the page itself, which starts with the layout's <div>.
function renderPage({ path }) {
  const location = (import.meta.env.BASE_URL ?? '/') + (path === '*' ? '404' : path.slice(1));
  const html = renderToString(
    <StrictMode>
      <Provider store={setupStore()}>
        <App Router={StaticRouter} location={location} />
      </Provider>
    </StrictMode>,
  );
  const start = html.indexOf('<div');
  return { head: html.slice(0, start).replace(/<(title|meta|link)\b/g, '<$1 data-prerendered'), body: html.slice(start) };
}

function fillTemplate(template, page) {
  if (!template.includes(EMPTY_ROOT)) throw new Error('index.html already has a page in it. Use "npm run build", which starts over.');
  const { head, body } = renderPage(page);
  return template
    .replace('</head>', () => `${head}</head>`)
    .replace(EMPTY_ROOT, () => `<div id="root" data-page="${page.path}">${body}</div>`);
}

const getRobots = () => {
  const sitemap = getFullUrl('/sitemap.xml');
  return `User-agent: *\nAllow: /\n${sitemap ? `Sitemap: ${sitemap}\n` : ''}`;
};

const getSitemap = () => {
  const urls = Object.values(PAGES).filter(({ hidden }) => !hidden).map(({ path }) => `  <url><loc>${getFullUrl(path)}</loc></url>`);
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>
`;
};

// The name and content of every file to write. template: the index.html that Vite built.
export const getFiles = (template) => [
  ...Object.values(PAGES).map((page) => [getFileName(page), fillTemplate(template, page)]),
  ['robots.txt', getRobots()],
  ...(getFullUrl('/') ? [['sitemap.xml', getSitemap()]] : []),
];

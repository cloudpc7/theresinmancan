/**
 * @jest-environment jsdom
 * @jest-environment-options {"customExportConditions": ["node", "node-addons"]}
 */
// "npm run build" writes every page out as HTML, and the browser takes that over.
import { readFileSync } from 'node:fs';
import { Provider } from 'react-redux';
import { act, screen, waitFor } from '@testing-library/react';
import App from '../App.jsx';
import { getFiles } from '../entry-server.jsx';
import { setupStore } from '../store/store.js';
import { mountApp } from '../utils/mountApp.js';

const TEMPLATE = readFileSync('index.html', 'utf8');
const DOMAIN = 'https://example.com';
const build = () => Object.fromEntries(getFiles(TEMPLATE));
// Without a domain, like the .env file.
const FILES = build();
const parse = (html) => new DOMParser().parseFromString(html, 'text/html');

afterEach(() => {
  delete process.env.VITE_SITE_URL;
});

describe('the files', () => {
  test('there is one for each page, one for wrong addresses, and robots.txt', () => {
    expect(Object.keys(FILES)).toEqual(['index.html', 'catalogs/index.html', 'cart/index.html', '404.html', 'robots.txt']);
  });

  test.each([
    ['index.html', 'The Resin Man Can | One-of-a-kind resin art', /that catches the light/, 'Beauty, wonder and illumination'],
    ['catalogs/index.html', 'Catalog | The Resin Man Can', /Find the piece/, 'Oceanic Fantasy'],
    ['cart/index.html', 'Cart | The Resin Man Can', /Your cart/, 'Your cart is empty'],
    ['404.html', 'Page not found | The Resin Man Can', /Page not found/, 'Go to the home page'],
  ])('%s has its title, description and text before any JavaScript runs', (name, title, heading, text) => {
    const page = parse(FILES[name]);
    expect([...page.head.querySelectorAll('title')].map((tag) => tag.textContent)).toEqual([title]);
    expect(page.head.querySelectorAll('meta[name="description"]')).toHaveLength(1);
    expect(page.body.querySelectorAll('title, meta, link')).toHaveLength(0);
    expect(page.querySelectorAll('h1')).toHaveLength(1);
    expect(page.querySelector('h1').textContent).toMatch(heading);
    expect(page.querySelector('main').textContent).toContain(text);
  });

  test('it stops when index.html has no empty place for the page', () => {
    expect(() => getFiles(FILES['index.html'])).toThrow(/npm run build/);
  });
});

describe('robots.txt and the sitemap', () => {
  test('without a domain there is no sitemap, and search engines can read the request not to list the site', () => {
    expect(FILES['robots.txt']).toBe('User-agent: *\nAllow: /\n');
    expect(FILES['sitemap.xml']).toBeUndefined();
  });

  test('with a domain, the sitemap has the full address of every page that can be listed', () => {
    process.env.VITE_SITE_URL = DOMAIN;
    const files = build();
    expect(files['robots.txt']).toContain(`Sitemap: ${DOMAIN}/sitemap.xml`);
    const sitemap = new DOMParser().parseFromString(files['sitemap.xml'], 'application/xml');
    expect(sitemap.querySelector('parsererror')).toBeNull();
    expect([...sitemap.querySelectorAll('loc')].map((tag) => tag.textContent)).toEqual([`${DOMAIN}/`, `${DOMAIN}/catalogs`]);
  });
});

describe('the browser takes the page over', () => {
  let app;
  let errors;
  // Opens an address with the HTML that the hosting answers for it, then starts the app.
  const open = async (address, file, files = FILES) => {
    const page = parse(files[file]);
    document.head.innerHTML = page.head.innerHTML;
    document.body.innerHTML = page.body.innerHTML;
    window.history.pushState(null, '', address);
    const heading = document.querySelector('h1');
    errors = [];
    await act(async () => {
      app = mountApp(document.getElementById('root'), <Provider store={setupStore()}><App /></Provider>, {
        onRecoverableError: (error) => errors.push(error.message),
      });
    });
    return { heading };
  };
  let scrollTo;
  beforeEach(() => {
    scrollTo = jest.spyOn(window, 'scrollTo').mockImplementation(() => {});
  });
  afterEach(async () => {
    await act(async () => app.unmount());
    scrollTo.mockRestore();
  });

  test.each([
    ['/', 'index.html'],
    ['/?utm_source=instagram', 'index.html'],
    ['/catalogs', 'catalogs/index.html'],
    ['/cart', 'cart/index.html'],
    ['/catalgs', '404.html'],
  ])('%s keeps what is already on screen', async (address, file) => {
    const { heading } = await open(address, file);
    expect(errors).toEqual([]);
    expect(heading).toBeInTheDocument();
    expect(document.querySelectorAll('title')).toHaveLength(1);
    expect(document.querySelectorAll('meta[name="description"]')).toHaveLength(1);
  });

  test('a link to a collection opens it', async () => {
    await open('/catalogs?collection=oceanic-fantasy', 'catalogs/index.html');
    expect(errors).toEqual([]);
    await waitFor(() => expect(screen.getByRole('dialog', { name: /Oceanic Fantasy/ })).toBeInTheDocument());
  });

  test('a page built last year shows this year in the footer', async () => {
    expect(FILES['index.html']).not.toContain(`© ${new Date().getFullYear()}`);
    await open('/', 'index.html');
    expect(screen.getByRole('contentinfo')).toHaveTextContent(`© ${new Date().getFullYear()} TheResinManCan`);
  });

  // Some hosting answers every address with the home page.
  test.each([
    ['/catalogs', 'Catalog | The Resin Man Can', 'Find the piece'],
    ['/catalgs', 'Page not found | The Resin Man Can', 'Page not found'],
  ])('%s still shows the right page when the hosting sends the home page', async (address, title, heading) => {
    await open(address, 'index.html');
    expect(errors).toEqual([]);
    expect(document.title).toBe(title);
    expect(document.querySelectorAll('title')).toHaveLength(1);
    expect(document.querySelectorAll('meta[name="description"]')).toHaveLength(1);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(heading);
  });

  // GitHub Pages puts the site in a folder. Vite passes that folder on as BASE_URL.
  describe('when the site is in a folder', () => {
    beforeEach(() => {
      process.env.BASE_URL = '/theresinmancan/';
    });
    afterEach(() => {
      delete process.env.BASE_URL;
    });

    test('every link on a page stays in the folder', () => {
      const links = [...parse(build()['catalogs/index.html']).querySelectorAll('a[href^="/"]')].map((link) => link.getAttribute('href'));
      expect(links).toEqual(expect.arrayContaining(['/theresinmancan/', '/theresinmancan/catalogs', '/theresinmancan/cart']));
      expect(links.filter((href) => !href.startsWith('/theresinmancan/'))).toEqual([]);
    });

    test.each([
      ['/theresinmancan/', 'index.html', 'that catches the light'],
      ['/theresinmancan/catalogs/', 'catalogs/index.html', 'Find the piece'],
      ['/theresinmancan/catalgs', '404.html', 'Page not found'],
    ])('%s keeps what is already on screen', async (address, file, text) => {
      const { heading } = await open(address, file, build());
      expect(errors).toEqual([]);
      expect(heading).toBeInTheDocument();
      expect(heading).toHaveTextContent(text);
    });
  });
});

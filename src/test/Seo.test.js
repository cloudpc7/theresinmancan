import { existsSync } from 'node:fs';
import { Provider } from 'react-redux';
import { render, screen, userEvent, within } from '@test-utils';
import App from '../App.jsx';
import { SHARE_IMAGE } from '../constants/pages.js';
import { setupStore } from '../store/store.js';

// Longer texts are cut off in search results.
const MAX_LENGTH = { title: 60, description: 155 };
const LISTED = ['/', '/catalogs'];
const HIDDEN = ['/cart', '/an-address-without-a-page'];
const ALL = [...LISTED, ...HIDDEN];
const DOMAIN = 'https://example.com';

const renderApp = (path) => {
  window.history.pushState(null, '', path);
  return render(<Provider store={setupStore()}><App /></Provider>);
};
const getMeta = (name) => {
  const tags = document.querySelectorAll(`meta[name="${name}"], meta[property="${name}"]`);
  expect(tags.length).toBeLessThanOrEqual(1);
  return tags[0]?.content;
};
const getCanonical = () => document.querySelector('link[rel="canonical"]')?.href;
const getStructuredData = () => {
  const script = document.querySelector('script[type="application/ld+json"]');
  return script && JSON.parse(script.textContent)['@graph'];
};

let scrollTo;
beforeEach(() => {
  scrollTo = jest.spyOn(window, 'scrollTo').mockImplementation(() => {});
});
afterEach(() => {
  scrollTo.mockRestore();
  delete process.env.VITE_SITE_URL;
});

test.each(['title', 'description'])('every page has its own %s, short enough for search results', (name) => {
  const texts = ALL.map((path) => {
    const { unmount } = renderApp(path);
    const text = name === 'title' ? document.title : getMeta(name);
    unmount();
    return text;
  });
  expect(new Set(texts).size).toBe(ALL.length);
  texts.forEach((text) => {
    expect(text).toBeTruthy();
    expect(text.length).toBeLessThanOrEqual(MAX_LENGTH[name]);
  });
});

// A bookmark is named after the title.
test('the title is the name of the piece while its details are open', async () => {
  renderApp('/catalogs/oceanic-fantasy/silver-surfer-turtle');
  expect(document.title).toBe('Silver Surfer Turtle | The Resin Man Can');
  await userEvent.setup().click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Close' }));
  expect(document.title).toBe('Catalog | The Resin Man Can');
});

test('a shared link shows the title and description of its page', () => {
  renderApp('/catalogs');
  expect(getMeta('og:title')).toBe(document.title);
  expect(getMeta('og:description')).toBe(getMeta('description'));
});

test('they change when moving to another page, without leaving the old ones behind', async () => {
  process.env.VITE_SITE_URL = DOMAIN;
  renderApp('/');
  await userEvent.setup().click(within(screen.getByRole('navigation', { name: 'Main' })).getByRole('link', { name: 'Catalog' }));
  expect(document.title).toBe('Catalog | The Resin Man Can');
  expect(document.querySelectorAll('title')).toHaveLength(1);
  expect(document.querySelectorAll('link[rel="canonical"]')).toHaveLength(1);
  expect(getCanonical()).toBe(`${DOMAIN}/catalogs`);
  expect(getMeta('og:url')).toBe(`${DOMAIN}/catalogs`);
  expect(getMeta('description')).toBe(getMeta('og:description'));
});

describe('without a domain', () => {
  test.each(ALL)('%s asks search engines not to list it, and has no made-up address', (path) => {
    renderApp(path);
    expect(getMeta('robots')).toBe('noindex');
    expect(getCanonical()).toBeUndefined();
    expect(getMeta('og:url')).toBeUndefined();
    expect(getMeta('og:image')).toBeUndefined();
    expect(getStructuredData()).toBeNull();
  });
});

describe('with a domain', () => {
  test.each([DOMAIN, `${DOMAIN}/`, 'example.com', ' example.com '])('it may be written as "%s"', (domain) => {
    process.env.VITE_SITE_URL = domain;
    renderApp('/catalogs');
    expect(getCanonical()).toBe(`${DOMAIN}/catalogs`);
  });

  test.each(LISTED)('%s can be listed, with its full address and the share picture', (path) => {
    process.env.VITE_SITE_URL = DOMAIN;
    renderApp(path);
    expect(getMeta('robots')).toBeUndefined();
    expect(getCanonical()).toBe(DOMAIN + path);
    expect(getMeta('og:url')).toBe(DOMAIN + path);
    expect(getMeta('og:image')).toBe(`${DOMAIN}${SHARE_IMAGE.path}`);
    expect(getMeta('og:image:alt')).toBe(SHARE_IMAGE.alt);
    expect(getMeta('twitter:card')).toBe('summary_large_image');
  });

  // They open over the catalog page, so search engines only need that one.
  test.each(['/catalogs?utm_source=instagram', '/catalogs/oceanic-fantasy', '/catalogs/oceanic-fantasy/silver-surfer-turtle'])(
    '%s counts as the catalog',
    (path) => {
      process.env.VITE_SITE_URL = DOMAIN;
      renderApp(path);
      expect(getCanonical()).toBe(`${DOMAIN}/catalogs`);
    },
  );

  test.each(HIDDEN)('%s still stays out of search results', (path) => {
    process.env.VITE_SITE_URL = DOMAIN;
    renderApp(path);
    expect(getMeta('robots')).toBe('noindex');
    expect(getCanonical()).toBeUndefined();
  });

  test('the home page tells search engines who the shop is', () => {
    process.env.VITE_SITE_URL = DOMAIN;
    renderApp('/');
    const [site, shop] = getStructuredData();
    expect(site).toMatchObject({ '@type': 'WebSite', name: 'The Resin Man Can', url: `${DOMAIN}/` });
    expect(site.publisher['@id']).toBe(shop['@id']);
    expect(shop).toMatchObject({
      '@type': 'OnlineStore',
      name: 'The Resin Man Can',
      url: `${DOMAIN}/`,
      email: 'theresinmancan@gmail.com',
      founder: { '@type': 'Person', name: 'Jose Antonio Covarrubias' },
      sameAs: ['https://www.instagram.com/theresinmancan'],
    });
    expect(shop.logo).toMatch(new RegExp(`^${DOMAIN}/`));
  });
});

test('the share picture is there', () => {
  expect(existsSync(`public${SHARE_IMAGE.path}`)).toBe(true);
});

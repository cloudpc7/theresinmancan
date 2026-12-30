// Checks the rules in firebase.json against a running site. "npm run test:hosting" does that in the Firebase emulator.
// To check the site online: SITE=https://resinmancan.web.app node --test scripts/hosting.check.js
import assert from 'node:assert/strict';
import { test } from 'node:test';

const SITE = process.env.SITE ?? 'http://localhost:5000';
const open = (path, options) => fetch(SITE + path, { redirect: 'manual', ...options });
const getHeader = async (path, name) => (await open(path)).headers.get(name);

for (const [path, title] of [
  ['/', 'The Resin Man Can | One-of-a-kind resin art'],
  ['/catalogs', 'Catalog | The Resin Man Can'],
  ['/catalogs/oceanic-fantasy', 'Catalog | The Resin Man Can'],
  ['/catalogs/oceanic-fantasy/silver-surfer-turtle', 'Catalog | The Resin Man Can'],
  ['/cart', 'Cart | The Resin Man Can'],
]) {
  test(`${path} opens its own page`, async () => {
    const response = await open(path);
    assert.equal(response.status, 200);
    assert.match(await response.text(), new RegExp(`<title[^>]*>${title.replace('|', '\\|')}</title>`));
  });
}

for (const path of ['/catalogs/', '/catalogs/index.html']) {
  test(`${path} leads to /catalogs, so every page has one address`, async () => {
    const response = await open(path);
    assert.equal(response.status, 301);
    assert.equal(new URL(response.headers.get('location'), SITE).pathname, '/catalogs');
  });
}

for (const path of ['/catalgs', '/catalogs/oceanic-fantasy/silver-surfer-turtle/more']) {
  test(`${path} does not exist, so it answers with status 404 and "Page not found"`, async () => {
    const response = await open(path);
    assert.equal(response.status, 404);
    assert.match(await response.text(), /<h1[^>]*>Page not found<\/h1>/);
  });
}

// The site must never thank someone for an order that nobody received.
test('an order is not accepted while there is no backend', async () => {
  const response = await open('/api/orders/create', { method: 'POST', body: '{}' });
  assert.ok(response.status >= 400, `answered with ${response.status}`);
});

test('pages are always checked for a newer version, and files with a version in their name are kept', async () => {
  const [script] = (await (await open('/')).text()).match(/\/assets\/index-[^"]+\.js/);
  for (const path of ['/', '/catalogs', '/robots.txt']) assert.equal(await getHeader(path, 'cache-control'), 'no-cache', path);
  assert.equal(await getHeader(script, 'cache-control'), 'public, max-age=31536000, immutable');
  assert.equal(await getHeader('/share.jpg', 'cache-control'), 'public, max-age=86400');
  assert.equal(await getHeader('/fonts/dm-sans-latin.woff2', 'cache-control'), 'public, max-age=86400');
});

// Without this, browsers block the inventory and the site only shows the pieces it was built with.
test('the site may read the inventory database, and connect to nothing else', async () => {
  const policy = await getHeader('/', 'content-security-policy');
  assert.equal(policy.match(/connect-src [^;]*/)[0], "connect-src 'self' https://firestore.googleapis.com");
});

test('every page has the security headers', async () => {
  for (const path of ['/', '/catalogs', '/catalgs']) {
    const { headers } = await open(path);
    assert.equal(headers.get('x-content-type-options'), 'nosniff', path);
    assert.equal(headers.get('x-frame-options'), 'DENY', path);
    assert.equal(headers.get('referrer-policy'), 'strict-origin-when-cross-origin', path);
    assert.match(headers.get('permissions-policy'), /camera=\(\)/, path);
    assert.match(headers.get('strict-transport-security'), /max-age=\d+/, path);
    assert.match(headers.get('content-security-policy'), /default-src 'self'/, path);
  }
});

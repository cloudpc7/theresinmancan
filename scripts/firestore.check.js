// Checks firestore.rules and scripts/inventory.js in the Firebase emulator, on this computer. Run "npm run test:firestore".
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { before, test } from 'node:test';
import { promisify } from 'node:util';
import { fromDocument } from '../src/utils/firestore.js';

const { FIRESTORE_EMULATOR_HOST: HOST, GCLOUD_PROJECT: PROJECT } = process.env;
if (!HOST) throw new Error('This check is only for the emulator. Run "npm run test:firestore".');

const DOCUMENTS = `http://${HOST}/v1/projects/${PROJECT}/databases/(default)/documents`;
const PIECE = 'pieces/the-happy-frog';
const file = (await readFile('src/data/collections.json', 'utf8')).replaceAll('\r\n', '\n');
const data = JSON.parse(file);

// The emulator believes an unsigned token, so this is someone who is signed in to the site.
const encode = (part) => Buffer.from(JSON.stringify(part)).toString('base64url');
const SIGNED_IN = `Bearer ${encode({ alg: 'none' })}.${encode({ sub: 'buyer', user_id: 'buyer', aud: PROJECT, iss: `https://securetoken.google.com/${PROJECT}` })}.`;
const ADMIN = 'Bearer owner';

const send = (path, { method = 'GET', fields, as } = {}) =>
  fetch(`${DOCUMENTS}/${path}`, {
    method,
    headers: as ? { Authorization: as } : {},
    body: fields && JSON.stringify({ fields }),
  });
const run = (...options) => promisify(execFile)(process.execPath, ['scripts/inventory.js', ...options]);
const upload = () => run('upload');
const markFrog = (sold) => send(`${PIECE}?updateMask.fieldPaths=sold`, { method: 'PATCH', fields: { sold: { booleanValue: sold } }, as: ADMIN });

// Reads a whole collection like the site does, without signing in.
const readAll = async (name) => {
  const { documents = [] } = await (await send(`${name}?pageSize=300`)).json();
  return documents.map(fromDocument);
};
const byId = (a, b) => (a.id < b.id ? -1 : 1);

before(upload);

test('the database has every piece, with everything the site shows about it', async () => {
  assert.deepEqual((await readAll('pieces')).sort(byId), data.pieces.toSorted(byId));
});

test('the database has every collection, and remembers their order', async () => {
  const collections = (await readAll('collections')).sort((a, b) => a.order - b.order);
  assert.deepEqual(collections, data.collections.map((collection, order) => ({ ...collection, order })));
});

test('a second upload changes nothing, so a piece marked as sold stays sold', async () => {
  assert.equal((await markFrog(true)).status, 200);
  await assert.rejects(upload(), /already has pieces or collections.*Nothing was changed/s);
  assert.equal((await readAll('pieces')).find(({ id }) => id === 'the-happy-frog').sold, true);
  await markFrog(false);
});

test('a download gives back the same file, with only the changes from the database', async () => {
  const folder = await mkdtemp(join(tmpdir(), 'inventory-'));
  const download = async () => {
    await run('download', join(folder, 'collections.json'));
    return readFile(join(folder, 'collections.json'), 'utf8');
  };
  try {
    assert.equal(await download(), file);
    await markFrog(true);
    const frog = (text) => JSON.parse(text).pieces.find(({ id }) => id === 'the-happy-frog');
    const changed = await download();
    assert.deepEqual(frog(changed), { ...frog(file), sold: true });
    assert.equal(changed.split('\n').filter((line, index) => line !== file.split('\n')[index]).length, 1);
  } finally {
    await markFrog(false);
    await rm(folder, { recursive: true });
  }
});

for (const [who, as] of [['a visitor', undefined], ['someone who is signed in', SIGNED_IN]]) {
  test(`${who} can't change a price, add a piece or remove one`, async () => {
    const fields = { price: { integerValue: 1 } };
    assert.equal((await send(`${PIECE}?updateMask.fieldPaths=price`, { method: 'PATCH', fields, as })).status, 403);
    assert.equal((await send('pieces?documentId=new-piece', { method: 'POST', fields, as })).status, 403);
    assert.equal((await send(PIECE, { method: 'DELETE', as })).status, 403);
    assert.equal((await send('collections/pyramids', { method: 'DELETE', as })).status, 403);
  });

  test(`${who} can't open anything else, such as orders`, async () => {
    assert.equal((await send('orders', { as })).status, 403);
    assert.equal((await send('orders/1', { as })).status, 403);
    assert.equal((await send('orders?documentId=1', { method: 'POST', fields: {}, as })).status, 403);
  });
}

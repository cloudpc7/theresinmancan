// Copies the pieces and collections between src/data/collections.json and the inventory database.
//
// "npm run inventory:download" brings the file up to date with the database. Anyone can do that.
// "npm run inventory:upload" fills an empty database with the file, as the Google account that gcloud is signed in with.
// It writes everything or nothing, and never changes a database that already has them: the sold pieces there are newer.
//
// In the Firebase emulator, which sets FIRESTORE_EMULATOR_HOST, both use the test database instead.
import { execSync } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';
import { fromDocument } from '../src/utils/firestore.js';

const DATA_FILE = new URL('../src/data/collections.json', import.meta.url);
// The fields in the order that the file has them, so a download only changes the lines that are different.
const FIELDS = {
  collections: ['id', 'name', 'description', 'group', 'photo', 'photoAlt', 'pieces'],
  pieces: ['id', 'name', 'price', 'sold', 'thumb', 'photo', 'photoAlt', 'size', 'light', 'about', 'description'],
};

const readJson = async (file) => JSON.parse(await readFile(file, 'utf8'));

const emulator = process.env.FIRESTORE_EMULATOR_HOST;
const project = emulator ? process.env.GCLOUD_PROJECT : (await readJson(new URL('../.firebaserc', import.meta.url))).projects.default;
const api = `${emulator ? `http://${emulator}` : 'https://firestore.googleapis.com'}/v1`;
const documents = `projects/${project}/databases/(default)/documents`;

// Firestore wants to know the type of every value.
const toValue = (value) => {
  if (value === null) return { nullValue: null };
  if (Array.isArray(value)) return { arrayValue: { values: value.map(toValue) } };
  if (typeof value === 'boolean') return { booleanValue: value };
  if (typeof value === 'number') return Number.isInteger(value) ? { integerValue: value } : { doubleValue: value };
  return { stringValue: value };
};

// The id becomes the document's name, so it isn't repeated inside.
const toWrite = (name, { id, ...item }) => ({
  update: {
    name: `${documents}/${name}/${id}`,
    fields: Object.fromEntries(Object.entries(item).map(([key, value]) => [key, toValue(value)])),
  },
  currentDocument: { exists: false },
});

async function upload() {
  const { pieces, collections } = await readJson(DATA_FILE);
  const token = emulator ? 'owner' : execSync('gcloud auth print-access-token', { encoding: 'utf8' }).trim();
  const response = await fetch(`${api}/${documents}:commit`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      writes: [
        ...pieces.map((piece) => toWrite('pieces', piece)),
        // A database has no order of its own, so each collection gets its place on the page.
        ...collections.map((collection, order) => toWrite('collections', { ...collection, order })),
      ],
    }),
  });
  if (response.status === 409) throw new Error(`${project} already has pieces or collections from this file. Nothing was changed.`);
  if (!response.ok) throw new Error(`Nothing was added to ${project}: ${(await response.json()).error.message}`);
  return `Added ${pieces.length} pieces and ${collections.length} collections to ${project}.`;
}

// Every document in one of the database's collections. 300 is the most that Firestore gives at once.
async function readAll(name) {
  const response = await fetch(`${api}/${documents}/${name}?pageSize=300`);
  const answer = await response.json();
  if (!answer.documents) throw new Error(`Nothing was changed: ${answer.error?.message ?? `${project} has no ${name}.`}`);
  return answer.documents.map(fromDocument);
}

async function download(file = DATA_FILE) {
  const [pieces, collections] = await Promise.all([readAll('pieces'), readAll('collections')]);
  collections.sort((a, b) => a.order - b.order);
  const pick = (name, items) =>
    items.map((item) => Object.fromEntries(FIELDS[name].filter((field) => field in item).map((field) => [field, item[field]])));
  const data = { collections: pick('collections', collections), pieces: pick('pieces', pieces) };
  await writeFile(file, `${JSON.stringify(data, null, 2)}\n`);
  return `Copied ${pieces.length} pieces and ${collections.length} collections from ${project}.`;
}

const [command, file] = process.argv.slice(2);
const action = { upload, download }[command];
if (!action) throw new Error('Use "npm run inventory:download" or "npm run inventory:upload".');

try {
  console.log(await action(file));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}

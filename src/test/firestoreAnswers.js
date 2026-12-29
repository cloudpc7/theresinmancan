import data from '../data/collections.json';

// Stands in for the inventory database. scripts/firestore.check.js checks that the real one answers like this.
const toValue = (value) => {
  if (value === null) return { nullValue: null };
  if (Array.isArray(value)) return { arrayValue: value.length ? { values: value.map(toValue) } : {} };
  if (typeof value === 'boolean') return { booleanValue: value };
  if (typeof value === 'number') return Number.isInteger(value) ? { integerValue: String(value) } : { doubleValue: value };
  return { stringValue: value };
};
const toDocument = (collection, { id, ...item }) => ({
  name: `projects/resinmancan/databases/(default)/documents/${collection}/${id}`,
  fields: Object.fromEntries(Object.entries(item).map(([key, value]) => [key, toValue(value)])),
});
// An empty collection is answered with {}.
const toList = (collection, items) => (items.length ? { documents: items.map((item) => toDocument(collection, item)) } : {});

// The part of a response that the site uses. jsdom has no real one.
export const respond = (body, status = 200) => Promise.resolve({ ok: status < 400, status, json: () => Promise.resolve(body) });

// The database as it is now: the pieces and collections of data/collections.json, with some changes.
// pieces, collections: { id: { field: value } }. A new id adds one, and null removes one.
const change = (items, changes) => [
  ...items.filter(({ id }) => changes[id] !== null).map((item) => ({ ...item, ...changes[item.id] })),
  ...Object.entries(changes).filter(([id, item]) => item && !items.some((old) => old.id === id)).map(([id, item]) => ({ id, ...item })),
];

export function answerWithInventory({ pieces = {}, collections = {} } = {}) {
  const answers = {
    pieces: toList('pieces', change(data.pieces, pieces)),
    // Firestore sorts by id, so the order on the page has to come from the order field.
    collections: toList('collections', change(data.collections.map((item, order) => ({ ...item, order })), collections)
      .sort((a, b) => (a.id < b.id ? -1 : 1))),
  };
  globalThis.fetch = jest.fn((address) => respond(answers[new URL(address).pathname.split('/').at(-1)]));
}

// Every request that reached the network, as [method, address].
export const getRequests = () => fetch.mock.calls.map(([request, { method = 'GET' } = request]) => [method, request.url ?? request]);

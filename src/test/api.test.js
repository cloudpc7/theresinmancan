/** @jest-environment node */
import { ordersApi } from '../store/api/ordersApi.js';
import { setupStore } from '../store/store.js';

const { createOrder, getOrder, listOrders, searchOrders, updateOrder } = ordersApi.endpoints;

const respond = (body, status = 200) =>
  Promise.resolve(new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } }));

// Returns the requests that reached the network as [method, address].
const requests = () => fetch.mock.calls.map(([request]) => [request.method, request.url]);

beforeEach(() => {
  globalThis.fetch = jest.fn(() => respond({ ok: true, data: { id: '42' }, requestId: 'r1' }));
});

test('unwraps the data from a successful response', async () => {
  const { data } = await setupStore().dispatch(getOrder.initiate('42'));
  expect(data).toEqual({ id: '42' });
  expect(requests()).toEqual([['GET', 'http://localhost/api/orders?orderId=42']]);
});

test('unwraps the error from a failed response', async () => {
  const error = { code: 'NOT_FOUND', message: 'No such order' };
  fetch.mockImplementation(() => respond({ ok: false, error, requestId: 'r1' }, 404));
  const result = await setupStore().dispatch(getOrder.initiate('42'));
  expect(result.error).toEqual(error);
});

test('reports an error when the network is down', async () => {
  fetch.mockImplementation(() => Promise.reject(new TypeError('Failed to fetch')));
  const result = await setupStore().dispatch(getOrder.initiate('42'));
  expect(result.error).toMatchObject({ status: 'FETCH_ERROR' });
});

test.each([
  ['lists orders with filters', () => listOrders.initiate({ filters: { status: 'paid' }, limit: 5 }), 'list?status=paid&limit=5'],
  ['searches orders', () => searchOrders.initiate({ q: 'ann' }), 'search?q=ann'],
  ['searches orders with a limit', () => searchOrders.initiate({ q: 'ann', limit: 5 }), 'search?q=ann&limit=5'],
])('%s', async (_, request, path) => {
  await setupStore().dispatch(request());
  expect(requests()).toEqual([['GET', `http://localhost/api/orders/${path}`]]);
});

describe('creating an order', () => {
  afterEach(() => {
    delete process.env.DEV;
  });

  test('sends the pieces to the backend', async () => {
    const { data } = await setupStore().dispatch(createOrder.initiate({ productIds: ['a', 'b'] }));
    expect(requests()).toEqual([['POST', 'http://localhost/api/orders/create']]);
    expect(await fetch.mock.calls[0][0].json()).toEqual({ productIds: ['a', 'b'] });
    expect(data).toEqual({ id: '42' });
  });

  // Without a backend, the live site must never answer with an order that nobody received.
  test('fails when there is no backend', async () => {
    fetch.mockImplementation(() => respond({}, 404));
    const result = await setupStore().dispatch(createOrder.initiate({ productIds: ['a'] }));
    expect(result.data).toBeUndefined();
    expect(result.error).toBeDefined();
  });

  test('while developing, makes a test order and sends nothing', async () => {
    process.env.DEV = 'true';
    const { data } = await setupStore().dispatch(createOrder.initiate({ productIds: [] }));
    expect(data).toMatchObject({ orderId: 'TEST', productIds: [] });
    expect(fetch).not.toHaveBeenCalled();
  });
});

test('updating an order sends the change and reloads that order', async () => {
  const store = setupStore();
  await store.dispatch(getOrder.initiate('42'));
  const sent = [];
  fetch.mockImplementation(async (request) => {
    if (request.method === 'POST') sent.push(await request.clone().json());
    return respond({ ok: true, data: { id: '42' }, requestId: 'r2' });
  });
  await store.dispatch(updateOrder.initiate({ orderId: '42', status: 'shipped' }));
  await Promise.all(store.dispatch(ordersApi.util.getRunningQueriesThunk()));
  expect(sent).toEqual([{ orderId: '42', status: 'shipped' }]);
  expect(requests()).toEqual([
    ['GET', 'http://localhost/api/orders?orderId=42'],
    ['POST', 'http://localhost/api/orders/update'],
    ['GET', 'http://localhost/api/orders?orderId=42'],
  ]);
});

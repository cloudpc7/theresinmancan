import { Provider } from 'react-redux';
import { act, render, renderWithProviders, screen, waitFor, within, userEvent, expectNoA11yViolations } from '@test-utils';
import App from '../App.jsx';
import CartPage from '../app/pages/cart/page.jsx';
import CatalogPage from '../app/pages/catalogs/Page.jsx';
import HomePage from '../app/pages/home/Page.jsx';
import { ordersApi } from '../store/api/ordersApi.js';
import { setupStore } from '../store/store.js';
import { answerWithInventory, getRequests, respond } from './firestoreAnswers.js';

// All three are for sale in data/collections.json. The turtle and the elephant are on the home page.
const FROG = { id: 'the-happy-frog', name: 'The Happy Frog' };
const TURTLE = { id: 'green-turtle-over-turquoise-waters', name: 'Green Turtle over Turquoise Waters' };
const ELEPHANT = { id: 'elephant-in-front-of-crystal-boulder-mountain', name: 'Elephant in front of Crystal Boulder Mountain' };
const FLOWERS = { id: 'natural-flowers-wildlife-and-more-collection', name: 'Natural Flowers, Wildlife and More' };
const FLOWER_PIECES = ['the-happy-frog', 'gargantuan-industrial-bulb-lotus'];

const NEW_PIECE = {
  name: 'Red Fox Pyramid', price: 120.5, sold: false, thumb: null, photo: null, photoAlt: 'A red fox in a clear resin pyramid',
  size: null, light: null, about: 'New this week.',
};

const realFetch = globalThis.fetch;
let scrollTo;
beforeEach(() => {
  scrollTo = jest.spyOn(window, 'scrollTo').mockImplementation(() => {});
});
afterEach(() => {
  scrollTo.mockRestore();
  globalThis.fetch = realFetch;
});

const openFlowers = `/catalogs/${FLOWERS.id}`;
const openFrog = `${openFlowers}/${FROG.id}`;
const panel = () => within(screen.getByRole('dialog'));
const row = (name) => within(panel().getByRole('button', { name: `View details: ${name}` }).closest('li'));
const collectionNames = () =>
  within(screen.getByRole('list', { name: 'Collections' })).getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent);
// Waits until the database has answered, and the page has had the chance to show it.
const settle = async () => {
  await waitFor(() => expect(fetch.mock.calls.length).toBeGreaterThanOrEqual(2));
  await act(() => new Promise((resolve) => setTimeout(resolve, 20)));
};

function renderApp(path = '/') {
  window.history.pushState(null, '', path);
  return { user: userEvent.setup(), ...render(<Provider store={setupStore()}><App /></Provider>) };
}

test('asks the database once, however many parts of the page show pieces and after going to another page', async () => {
  answerWithInventory();
  const { user } = renderApp('/');
  await settle();
  await user.click(screen.getByRole('link', { name: 'Shop sculptures' }));
  const documents = 'https://firestore.googleapis.com/v1/projects/resinmancan/databases/(default)/documents';
  expect(getRequests()).toEqual([
    ['GET', `${documents}/pieces?pageSize=300`],
    ['GET', `${documents}/collections?pageSize=300`],
  ]);
});

describe('the catalog', () => {
  test('shows the price, text and sold mark from the database, also when the piece is already open', async () => {
    answerWithInventory({ pieces: { [FROG.id]: { price: 199.5, sold: true, about: 'Now with a hat.' } } });
    renderWithProviders(<CatalogPage />, { route: openFrog });
    expect(panel().getByText('$222')).toBeInTheDocument();
    expect(await panel().findByText('$199.50')).toBeInTheDocument();
    expect(panel().getByText('Sold')).toBeInTheDocument();
    expect(panel().getByText('Now with a hat.')).toBeInTheDocument();
    expect(panel().queryByRole('button', { name: /cart/ })).not.toBeInTheDocument();
  });

  test('counts and sorts the pieces again when one is sold', async () => {
    answerWithInventory({ pieces: { [FROG.id]: { sold: true } } });
    renderWithProviders(<CatalogPage />, { route: openFlowers });
    const available = () => Number(screen.getByRole('article', { name: FLOWERS.name }).textContent.match(/(\d+) available/)[1]);
    const before = available();
    await waitFor(() => expect(available()).toBe(before - 1));
    const names = panel().getAllByRole('button', { name: /^View details/ }).map((button) => button.textContent);
    const status = names.map((name) => Boolean(row(name).queryByText('Sold')));
    expect(status).toEqual(status.toSorted());
    expect(row(FROG.name).getByText('Sold')).toBeInTheDocument();
  });

  test('shows a new piece and a new collection, in the order that the database gives', async () => {
    answerWithInventory({
      pieces: { 'red-fox-pyramid': NEW_PIECE },
      collections: {
        [FLOWERS.id]: { pieces: ['red-fox-pyramid', ...FLOWER_PIECES] },
        'aaa-foxes': { name: 'Foxes', description: 'Only foxes.', group: 'garden', photo: 'catalog-pyramids.webp', photoAlt: 'A fox', pieces: ['red-fox-pyramid'], order: 8.5 },
      },
    });
    renderWithProviders(<CatalogPage />, { route: openFlowers });
    expect(await panel().findByText(NEW_PIECE.name)).toBeInTheDocument();
    expect(row(NEW_PIECE.name).getByText('$120.50')).toBeInTheDocument();
    expect(collectionNames().at(0)).toBe(FLOWERS.name);
    expect(collectionNames().at(-1)).toBe('Foxes');
  });

  test('"Available now" leaves out a piece as soon as the database says it is sold', async () => {
    answerWithInventory({ pieces: { [FROG.id]: { sold: true } } });
    const { user } = renderWithProviders(<CatalogPage />);
    await user.click(screen.getByRole('button', { name: 'Available now' }));
    await waitFor(() => expect(screen.queryByRole('article', { name: FROG.name })).not.toBeInTheDocument());
    expect(screen.getByRole('article', { name: TURTLE.name })).toBeInTheDocument();
  });

  test('a link to a new collection opens it once the database has answered', async () => {
    answerWithInventory({
      collections: { foxes: { name: 'Foxes', description: 'Only foxes.', group: 'garden', photo: 'catalog-pyramids.webp', photoAlt: 'A fox', pieces: [], order: 9 } },
    });
    renderWithProviders(<CatalogPage />, { route: '/catalogs/foxes' });
    expect(await screen.findByRole('dialog', { name: 'Foxes' })).toBeInTheDocument();
  });
});

describe('the home page', () => {
  const card = (name) => within(screen.getByRole('article', { name }));

  test('a featured piece that is sold says so, and can no longer be added to the cart', async () => {
    answerWithInventory({ pieces: { [TURTLE.id]: { sold: true } } });
    const { container } = renderWithProviders(<HomePage />);
    expect(card(TURTLE.name).getAllByRole('button').length).toBeGreaterThan(0);
    expect(await card(TURTLE.name).findByText('Sold')).toBeInTheDocument();
    expect(card(TURTLE.name).queryByRole('button')).not.toBeInTheDocument();
    expect(card(ELEPHANT.name).getAllByRole('button').length).toBeGreaterThan(0);
    await expectNoA11yViolations(container);
  });

  test('a featured piece that is gone, or lost its photo, is left out', async () => {
    answerWithInventory({ pieces: { [TURTLE.id]: null, [ELEPHANT.id]: { photo: null } } });
    renderWithProviders(<HomePage />);
    await waitFor(() => expect(screen.queryByRole('article', { name: TURTLE.name })).not.toBeInTheDocument());
    expect(screen.queryByRole('article', { name: ELEPHANT.name })).not.toBeInTheDocument();
    expect(screen.getAllByRole('article')).toHaveLength(1);
  });

  // It only shows photos of past work, and needs three to go around.
  test('the carousel keeps its three sculptures when one is gone', async () => {
    answerWithInventory({ pieces: { [TURTLE.id]: null } });
    const { user } = renderWithProviders(<HomePage />);
    await settle();
    const carousel = within(screen.getByRole('region', { name: 'Explore the catalog' }));
    expect(carousel.getByText(/, sculpture 1 of 3$/)).toBeInTheDocument();
    // The turtle is the last one. It has no details to open any more.
    await user.click(carousel.getByRole('button', { name: 'Previous sculpture' }));
    expect(carousel.getByText(TURTLE.name)).toHaveTextContent('sculpture 3 of 3');
    expect(carousel.queryByRole('link', { name: /^View details/ })).not.toBeInTheDocument();
  });
});

describe('the cart', () => {
  const placeOrder = jest.fn();
  beforeAll(() => ordersApi.enhanceEndpoints({ endpoints: { createOrder: { queryFn: (order) => placeOrder(order) } } }));
  beforeEach(() => placeOrder.mockReset().mockResolvedValue({ error: { status: 'FETCH_ERROR' } }));

  const renderCart = (...pieces) =>
    renderWithProviders(<CartPage />, { preloadedState: { cart: { productIds: pieces.map(({ id }) => id) } }, route: '/cart' });
  const line = (name) => within(screen.getByText(name).closest('li'));
  const summary = () => within(screen.getByRole('region', { name: 'Order summary' }));

  test('uses the price from the database', async () => {
    answerWithInventory({ pieces: { [FROG.id]: { price: 10 }, [TURTLE.id]: { price: 5.5 } } });
    renderCart(FROG, TURTLE);
    await waitFor(() => expect(summary().getByRole('definition')).toHaveTextContent('$15.50'));
    expect(line(FROG.name).getByText('$10')).toBeInTheDocument();
  });

  test('a piece that was sold in the meantime says so, and is not part of the total or the order', async () => {
    answerWithInventory({ pieces: { [FROG.id]: { sold: true }, [TURTLE.id]: { price: 50 } } });
    const { container, user } = renderCart(FROG, TURTLE);
    expect(await line(FROG.name).findByText('Sold')).toBeInTheDocument();
    expect(summary().getByRole('definition')).toHaveTextContent('$50');
    await user.click(summary().getByRole('button', { name: 'Checkout' }));
    expect(placeOrder.mock.calls).toEqual([[{ productIds: [TURTLE.id] }]]);
    const email = decodeURIComponent((await screen.findByRole('link', { name: 'Order by email' })).getAttribute('href'));
    expect(email).toContain(TURTLE.name);
    expect(email).not.toContain(FROG.name);
    await expectNoA11yViolations(container);
  });

  test('with only sold pieces there is nothing to check out, but they can be removed', async () => {
    answerWithInventory({ pieces: { [FROG.id]: { sold: true } } });
    const { user } = renderCart(FROG);
    await waitFor(() => expect(summary().getByRole('button', { name: 'Checkout' })).toBeDisabled());
    await user.click(screen.getByRole('button', { name: `Remove: ${FROG.name}` }));
    expect(screen.getByText('Your cart is empty')).toBeInTheDocument();
  });

  test('a piece that is gone from the database leaves the cart', async () => {
    answerWithInventory({ pieces: { [FROG.id]: null } });
    renderCart(FROG);
    expect(await screen.findByText('Your cart is empty')).toBeInTheDocument();
  });
});

describe('the search', () => {
  const searchFor = async (user, text) => {
    await user.click(screen.getByRole('button', { name: 'Search' }));
    await user.type(screen.getByRole('searchbox'), text);
  };

  test('finds a new piece and opens its details', async () => {
    answerWithInventory({ pieces: { 'red-fox-pyramid': NEW_PIECE }, collections: { [FLOWERS.id]: { pieces: ['red-fox-pyramid'] } } });
    const { user } = renderApp('/');
    await settle();
    await searchFor(user, 'red fox');
    await user.click(await screen.findByRole('link', { name: NEW_PIECE.name }));
    expect(panel().getByRole('heading', { name: NEW_PIECE.name })).toBeInTheDocument();
  });

  test('marks a piece as sold when the database answers after the search', async () => {
    answerWithInventory({ pieces: { [FROG.id]: { sold: true } } });
    const answer = fetch;
    let release;
    const held = new Promise((resolve) => { release = resolve; });
    globalThis.fetch = jest.fn((request) => held.then(() => answer(request)));
    const { user } = renderApp('/');
    await searchFor(user, 'happy frog');
    expect(await screen.findByRole('link', { name: FROG.name })).toBeInTheDocument();
    await act(async () => release());
    expect(await screen.findByRole('link', { name: `${FROG.name} Sold` })).toBeInTheDocument();
  });

  // There is no page that could show it.
  test('leaves out a piece that is in no collection', async () => {
    answerWithInventory({ pieces: { 'red-fox-pyramid': NEW_PIECE } });
    const { user } = renderApp('/');
    await settle();
    await searchFor(user, 'red fox');
    expect(await screen.findByText('No sculptures found.')).toBeInTheDocument();
  });
});

describe('when the database has no good answer, the site shows the pieces it was built with', () => {
  test.each([
    ['it cannot be reached', () => Promise.reject(new TypeError('Failed to fetch'))],
    ["the day's free reads are used up", () => respond({ error: { code: 429, status: 'RESOURCE_EXHAUSTED' } }, 429)],
    ['it is empty', () => respond({})],
    ['something else answers', () => Promise.resolve({ ok: true, status: 200, json: () => Promise.reject(new SyntaxError('Unexpected token <')) })],
    ['only the pieces arrive', (address) => (address.includes('/pieces') ? respond({ documents: [] }) : respond({}, 500))],
  ])('%s', async (_, answer) => {
    globalThis.fetch = jest.fn(answer);
    renderWithProviders(<CatalogPage />, { route: openFrog });
    await settle();
    expect(panel().getByText('$222')).toBeInTheDocument();
    expect(collectionNames()).toHaveLength(9);
  });

  // The Firebase console lets you save a price as text, or forget a field.
  test('a piece with a mistake in it keeps what the site was built with, and a new one is left out', async () => {
    answerWithInventory({
      pieces: { [FROG.id]: { price: '99', about: 'Changed.' }, 'red-fox-pyramid': { ...NEW_PIECE, price: null }, [TURTLE.id]: { price: 1 } },
      collections: { [FLOWERS.id]: { pieces: ['red-fox-pyramid', 'no-such-piece', FROG.id, TURTLE.id] } },
    });
    renderWithProviders(<CatalogPage />, { route: openFlowers });
    expect(await panel().findByText('$1')).toBeInTheDocument();
    expect(row(FROG.name).getByText('$222')).toBeInTheDocument();
    expect(panel().getAllByRole('button', { name: /^View details/ })).toHaveLength(2);
  });

  test('a collection with a mistake in it keeps what the site was built with, and a new one is left out', async () => {
    answerWithInventory({
      collections: {
        [FLOWERS.id]: { photo: 'no-such-photo.webp', name: 'Changed' },
        pyramids: { name: 'Only pyramids' },
        foxes: { name: 'Foxes', order: 9 },
      },
    });
    renderWithProviders(<CatalogPage />);
    await waitFor(() => expect(collectionNames()).toContain('Only pyramids'));
    expect(collectionNames()).toContain(FLOWERS.name);
    expect(collectionNames()).toHaveLength(9);
  });
});

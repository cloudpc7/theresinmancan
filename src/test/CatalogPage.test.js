import { renderWithProviders, screen, within, expectNoA11yViolations } from '@test-utils';
import CatalogPage from '../app/pages/catalogs/Page.jsx';
import data from '../data/collections.json';
import { BUILT_IN_INVENTORY, getCatalogLink } from '../utils/inventory.js';
import { getPhoto } from '../utils/photos.js';

const { products: PRODUCTS, catalogs: CATALOGS } = BUILT_IN_INVENTORY;

const FLOWERS = 'Natural Flowers, Wildlife and More';
const PYRAMIDS = 'Pyramids, Pyramids and More Pyramids';
const OCEANIC = 'Oceanic Fantasy';
const JEWELS = 'Butterflies, Jewels and Flowers';
const DANDELION = 'Dandelion Gardens Fantasy';
const DRAGONFLY = 'Dragonfly Dreams';
const BUTTERFLY = 'Butterfly Fantasy';
const SEASHELL = 'Seashell Symphony';
const MARBLE = 'Marble Dreams';
const ALL = [FLOWERS, PYRAMIDS, OCEANIC, JEWELS, DANDELION, DRAGONFLY, BUTTERFLY, SEASHELL, MARBLE];

const shown = () =>
  within(screen.getByRole('region', { name: 'Shop by collection' }))
    .queryAllByRole('heading', { level: 3 })
    .map((heading) => heading.textContent);
const card = (name) => within(screen.getByRole('article', { name }));
const filter = (name) => screen.getByRole('button', { name });
const field = () => screen.getByRole('combobox', { name: 'Search catalogs' });

async function openCollection(name) {
  const page = renderWithProviders(<CatalogPage />);
  await page.user.click(card(name).getByRole('button', { name: `View collection: ${name}` }));
  return { ...page, collection: within(screen.getByRole('dialog', { name })) };
}

describe('the page', () => {
  test('has one main heading, then the collections', () => {
    renderWithProviders(<CatalogPage />);
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByRole('heading', { level: 1 })).toHaveAccessibleName(/^Find the piece that\s+moves you$/);
    expect(screen.getByRole('heading', { level: 2, name: 'Shop by collection' })).toBeInTheDocument();
  });

  test('the hero describes its photos and links to the collections below it', () => {
    renderWithProviders(<CatalogPage />);
    const hero = within(screen.getByRole('region', { name: /^Find the piece/ }));
    expect(hero.getByRole('img', { name: /elephant with long tusks/i })).toBeInTheDocument();
    const target = hero.getByRole('link', { name: 'Browse the catalogs' }).getAttribute('href').split('#')[1];
    const collections = screen.getByRole('region', { name: 'Shop by collection' });
    expect(collections).toHaveAttribute('id', target);
    expect(collections).toHaveAttribute('tabindex', '-1');
  });

  test('has no accessibility violations', async () => {
    const { container } = renderWithProviders(<CatalogPage />);
    await expectNoA11yViolations(container);
  });
});

describe('the collections', () => {
  test('are listed in the order of the design', () => {
    renderWithProviders(<CatalogPage />);
    expect(shown()).toEqual(ALL);
    expect(within(screen.getByRole('list', { name: 'Collections' })).getAllByRole('listitem')).toHaveLength(9);
  });

  test.each([
    [FLOWERS, '9 pieces, 5 available'],
    [PYRAMIDS, '12 pieces, 3 available'],
    [OCEANIC, '11 pieces, 3 available'],
    [JEWELS, '7 pieces, 1 available'],
    [DANDELION, '5 pieces, 1 available'],
    [DRAGONFLY, '1 available'],
    [BUTTERFLY, '1 available'],
    [SEASHELL, '1 available'],
    [MARBLE, 'Sold out'],
  ])('%s says "%s"', (name, status) => {
    renderWithProviders(<CatalogPage />);
    expect(card(name).getByText(status)).toBeInTheDocument();
  });

  test('a sold-out one offers to ask for a piece like it, with the email for custom pieces', () => {
    renderWithProviders(<CatalogPage />);
    expect(card(MARBLE).queryByRole('button')).not.toBeInTheDocument();
    const link = card(MARBLE).getByRole('link', { name: `Ask for one like this: ${MARBLE}` });
    expect(link).toHaveTextContent(/^Ask for one like this$/);
    const { pathname, searchParams } = new URL(link.href);
    expect(pathname).toBe('theresinmancan@gmail.com');
    expect(searchParams.get('subject')).toBe('A custom piece like Marble Dreams');
    expect(searchParams.get('body')).toContain('What should be inside:');
    expect(link).not.toHaveAttribute('target');
  });

  test('describe their photos instead of repeating their names', () => {
    renderWithProviders(<CatalogPage />);
    ALL.forEach((name) => {
      expect(card(name).getByRole('img')).toHaveAccessibleName();
      expect(card(name).getByRole('img')).not.toHaveAccessibleName(name);
    });
  });
});

describe('the filters', () => {
  test.each([
    ['Garden and wildlife', [FLOWERS, JEWELS, DANDELION, DRAGONFLY, BUTTERFLY]],
    ['Pyramids', [PYRAMIDS]],
    ['Ocean', [OCEANIC, SEASHELL]],
    ['Marble', [MARBLE]],
  ])('%s shows only its collections', async (name, expected) => {
    const { user } = renderWithProviders(<CatalogPage />);
    await user.click(filter(name));
    expect(shown()).toEqual(expected);
    expect(filter(name)).toHaveAttribute('aria-pressed', 'true');
    expect(filter('All catalogs')).toHaveAttribute('aria-pressed', 'false');
  });

  test('All catalogs brings everything back', async () => {
    const { user } = renderWithProviders(<CatalogPage />);
    await user.click(filter('Marble'));
    await user.click(filter('All catalogs'));
    expect(shown()).toEqual(ALL);
  });

  test('say how many collections are showing', async () => {
    const { user } = renderWithProviders(<CatalogPage />);
    const status = within(screen.getByRole('region', { name: 'Shop by collection' })).getByRole('status');
    await user.click(filter('Ocean'));
    expect(status).toHaveTextContent('2 collections shown');
    await user.click(filter('Marble'));
    expect(status).toHaveTextContent('1 collection shown');
  });
});

describe('Available now', () => {
  const FOR_SALE = PRODUCTS.filter(({ sold }) => !sold);
  const pieces = () => within(screen.getByRole('list', { name: 'Pieces for sale' }));
  const openAvailable = async () => {
    const page = renderWithProviders(<CatalogPage />);
    await page.user.click(filter('Available now'));
    return page;
  };

  test('comes right after "All catalogs"', () => {
    renderWithProviders(<CatalogPage />);
    const names = within(screen.getByRole('group', { name: 'Filter the collections' })).getAllByRole('button');
    expect(names.slice(0, 2).map((button) => button.textContent)).toEqual(['All catalogs', 'Available now']);
  });

  test('shows every piece for sale once, also the ones in more than one collection, and no sold ones', async () => {
    await openAvailable();
    expect(FOR_SALE).toHaveLength(13);
    expect(shown().toSorted()).toEqual(FOR_SALE.map(({ name }) => name).toSorted());
    expect(screen.queryByRole('list', { name: 'Collections' })).not.toBeInTheDocument();
    expect(screen.getByText('13 pieces shown')).toHaveAttribute('role', 'status');
  });

  test('each one has its photo, price, details and a way to buy it', async () => {
    const { store, user } = await openAvailable();
    FOR_SALE.forEach(({ id, name, price, photoAlt }) => {
      expect(card(name).getByRole('img')).toHaveAccessibleName(photoAlt);
      expect(card(name).getByText(`$${price}`)).toBeInTheDocument();
      expect(card(name).getByRole('link', { name })).toHaveAttribute('href', getCatalogLink(CATALOGS, id));
    });
    await user.click(pieces().getByRole('button', { name: 'Add to cart: The Happy Frog' }));
    expect(store.getState().cart.productIds).toEqual(['the-happy-frog']);
  });

  // "Keep shopping" would lead to the page they are already on.
  test('once a piece is in the cart, its card only links to the cart', async () => {
    const { user } = await openAvailable();
    await user.click(pieces().getByRole('button', { name: 'Add to cart: The Happy Frog' }));
    expect(pieces().getByRole('link', { name: 'View cart' })).toHaveAttribute('href', '/cart');
    expect(pieces().queryByRole('link', { name: 'Keep shopping' })).not.toBeInTheDocument();
  });

  test('has no accessibility violations', async () => {
    const { container } = await openAvailable();
    await expectNoA11yViolations(container);
  });
});

describe('the search', () => {
  test.each([
    ['dragonfl', [DRAGONFLY]],
    ['FLOWERS', [FLOWERS, JEWELS]],
    ['turtles', [OCEANIC]],
  ])('typing "%s" shows the collections that match', async (text, expected) => {
    const { user } = renderWithProviders(<CatalogPage />);
    await user.type(field(), text);
    expect(shown()).toEqual(expected);
  });

  test.each(ALL)('choosing the suggestion %s shows just that collection', async (name) => {
    const { user } = renderWithProviders(<CatalogPage />);
    await user.click(field());
    await user.click(screen.getByRole('option', { name }));
    expect(shown()).toEqual([name]);
    expect(field()).toHaveValue(name);
  });

  test('replaces the filter, and a filter replaces the search', async () => {
    const { user } = renderWithProviders(<CatalogPage />);
    await user.click(filter('Marble'));
    await user.type(field(), 'seashell');
    expect(shown()).toEqual([SEASHELL]);
    expect(filter('Marble')).toHaveAttribute('aria-pressed', 'false');
    expect(filter('All catalogs')).toHaveAttribute('aria-pressed', 'false');
    await user.click(filter('Pyramids'));
    expect(shown()).toEqual([PYRAMIDS]);
    expect(field()).toHaveValue('');
  });

  test('says when nothing matches and offers all the catalogs', async () => {
    const { user, container } = renderWithProviders(<CatalogPage />);
    await user.type(field(), 'zebra{Escape}');
    expect(shown()).toEqual([]);
    expect(screen.getByText('No catalogs match “zebra”')).toBeInTheDocument();
    await expectNoA11yViolations(container);
    await user.click(screen.getByRole('button', { name: 'Show all catalogs' }));
    expect(shown()).toEqual(ALL);
    // The button is gone now, so the focus moves to the section instead of getting lost.
    expect(screen.getByRole('region', { name: 'Shop by collection' })).toHaveFocus();
  });
});

describe('the collection window', () => {
  test('lists every piece of the collection, the ones for sale first', async () => {
    const { collection } = await openCollection(DANDELION);
    const pieces = within(collection.getByRole('list', { name: 'Pieces' })).getAllByRole('listitem');
    const text = (pattern) => pieces.map((piece) => within(piece).getByText(pattern).textContent);
    [
      'Dark Blue Dandelion Fantasy Garden Sphere',
      'Stargazing Baby Owl Sculpture',
      'Dragonfly over Desert Dandelion Garden Fantasy Pyramid',
      'Large Daisy, Dandelion, and Butterfly Sphere',
      'Luminescent Full Moon Hummingbird Sculpture',
    ].forEach((name, index) => expect(within(pieces[index]).getByText(name)).toBeInTheDocument());
    expect(text(/^\$/)).toEqual(['$111', '$75', '$125', '$75', '$125']);
    expect(text(/^(Available|Sold)$/)).toEqual(['Available', 'Sold', 'Sold', 'Sold', 'Sold']);
  });

  test('describes each piece', async () => {
    const { collection } = await openCollection(PYRAMIDS);
    const pieces = within(collection.getByRole('list', { name: 'Pieces' })).getAllByRole('listitem');
    expect(pieces).toHaveLength(12);
    expect(within(pieces[1]).getByText('Edison Bulb Warm Light Pyramid')).toBeInTheDocument();
    expect(within(pieces[1]).getByRole('img')).toHaveAccessibleName(/light bulb/);
    expect(within(pieces[1]).getByText('Available')).toBeInTheDocument();
  });

  test('adds a piece to the cart and announces it', async () => {
    const { collection, store, user } = await openCollection(JEWELS);
    await user.click(collection.getByRole('button', { name: 'Add to cart: Butterfly Dreams Standing Coaster' }));
    expect(store.getState().cart.productIds).toEqual(['butterfly-dreams-standing-coaster']);
    expect(
      collection.getByRole('button', { name: 'Added to cart: Butterfly Dreams Standing Coaster' }),
    ).toBeInTheDocument();
    expect(collection.getByRole('status')).toHaveTextContent('Butterfly Dreams Standing Coaster added to cart');
  });

  test('a sold piece cannot be added to the cart', async () => {
    renderWithProviders(<CatalogPage />, { route: '/catalogs/marble-dreams' });
    const collection = within(screen.getByRole('dialog', { name: MARBLE }));
    expect(collection.getByText('Sold')).toBeInTheDocument();
    expect(collection.queryByRole('button', { name: /cart/ })).not.toBeInTheDocument();
  });

  test('closes, and another collection can be opened', async () => {
    const { collection, user } = await openCollection(SEASHELL);
    await user.click(collection.getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: `View collection: ${DRAGONFLY}` }));
    expect(screen.getByRole('dialog', { name: DRAGONFLY })).toBeInTheDocument();
  });

  test.each([FLOWERS, SEASHELL])('has no accessibility violations for %s', async (name) => {
    const { container } = await openCollection(name);
    await expectNoA11yViolations(container);
  });
});

describe('the details of a piece', () => {
  const SCORPION = 'Standing Coaster Scorpion';
  const OWL = 'Stargazing Baby Owl Sculpture';

  async function openPiece(name, collectionName = FLOWERS) {
    const page = await openCollection(collectionName);
    await page.user.click(page.collection.getByRole('button', { name: `View details: ${name}` }));
    return page;
  }

  test('show its photo, name, price, size, light, story and a way to buy it', async () => {
    const { collection, store, user } = await openPiece(SCORPION);
    const { photoAlt, about } = PRODUCTS.find(({ name }) => name === SCORPION);
    expect(collection.getByRole('heading', { level: 3, name: SCORPION })).toBeInTheDocument();
    expect(collection.getByRole('img', { name: photoAlt })).toBeInTheDocument();
    expect(collection.getByText('$95')).toBeInTheDocument();
    expect(collection.getByText('Available')).toBeInTheDocument();
    expect(collection.getByRole('definition', { name: 'Size' })).toHaveTextContent('Over 5 inches tall');
    expect(collection.getByRole('definition', { name: 'Light' })).toHaveTextContent('Warm LED nightstand light, included');
    expect(collection.getByText(about)).toBeInTheDocument();
    await user.click(collection.getByRole('button', { name: `Add to cart: ${SCORPION}` }));
    expect(store.getState().cart.productIds).toEqual(['standing-coaster-scorpion']);
    expect(collection.getByRole('status')).toHaveTextContent(`${SCORPION} added to cart`);
  });

  test('replace the list, and the focus moves to the way back', async () => {
    const { collection } = await openPiece(SCORPION);
    expect(collection.queryByRole('list', { name: 'Pieces' })).not.toBeInTheDocument();
    expect(collection.getByRole('button', { name: 'Back to all pieces' })).toHaveFocus();
  });

  test('show the price of a sold piece, with nothing to buy', async () => {
    const { collection } = await openPiece(OWL);
    expect(collection.getByText('$75')).toBeInTheDocument();
    expect(collection.getByText('Sold')).toBeInTheDocument();
    expect(collection.queryByRole('button', { name: /cart/ })).not.toBeInTheDocument();
  });

  test('leave out a size or a light that is not known', async () => {
    const { collection } = await openPiece(OWL);
    expect(collection.queryByRole('definition')).not.toBeInTheDocument();
  });

  test('go back to the list, on the piece you came from', async () => {
    const { collection, user } = await openPiece(OWL);
    await user.click(collection.getByRole('button', { name: 'Back to all pieces' }));
    expect(within(collection.getByRole('list', { name: 'Pieces' })).getAllByRole('listitem')).toHaveLength(9);
    expect(collection.getByRole('button', { name: `View details: ${OWL}` })).toHaveFocus();
  });

  test('adding to the cart from the list does not open them', async () => {
    const { collection, user } = await openCollection(FLOWERS);
    await user.click(collection.getByRole('button', { name: `Add to cart: ${SCORPION}` }));
    expect(collection.getByRole('list', { name: 'Pieces' })).toBeInTheDocument();
  });

  test('are gone when the collection opens again', async () => {
    const { collection, user } = await openPiece(SCORPION);
    await user.click(collection.getByRole('button', { name: 'Close' }));
    await user.click(screen.getByRole('button', { name: `View collection: ${FLOWERS}` }));
    expect(collection.getByRole('list', { name: 'Pieces' })).toBeInTheDocument();
  });

  test.each([SCORPION, OWL])('have no accessibility violations for %s', async (name) => {
    const { container } = await openPiece(name);
    await expectNoA11yViolations(container);
  });
});

describe('once a piece is in the cart', () => {
  const SCORPION = 'Standing Coaster Scorpion';

  // From the list, and from the details of the piece.
  test.each([
    ['its row', false],
    ['its details', true],
  ])('%s: View cart goes to the cart, Keep shopping closes the window', async (_, inDetails) => {
    const { collection, container, user } = await openCollection(FLOWERS);
    if (inDetails) await user.click(collection.getByRole('button', { name: `View details: ${SCORPION}` }));
    expect(collection.queryByRole('link', { name: 'View cart' })).not.toBeInTheDocument();
    expect(collection.queryByRole('button', { name: 'Keep shopping' })).not.toBeInTheDocument();

    await user.click(collection.getByRole('button', { name: `Add to cart: ${SCORPION}` }));
    expect(collection.getByRole('link', { name: 'View cart' })).toHaveAttribute('href', '/cart');
    await expectNoA11yViolations(container);
    await user.click(collection.getByRole('button', { name: 'Keep shopping' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  test('Keep shopping leaves the filter as it was', async () => {
    const { user } = renderWithProviders(<CatalogPage />);
    await user.click(filter('Garden and wildlife'));
    const before = shown();
    await user.click(card(FLOWERS).getByRole('button', { name: `View collection: ${FLOWERS}` }));
    await user.click(screen.getByRole('button', { name: `Add to cart: ${SCORPION}` }));
    await user.click(screen.getByRole('button', { name: 'Keep shopping' }));
    expect(shown()).toEqual(before);
  });
});

describe('data/collections.json', () => {
  test('every piece has a name, a price and a description of its photo', () => {
    data.pieces.forEach((piece) => {
      expect(piece).toEqual(
        expect.objectContaining({
          name: expect.any(String), price: expect.any(Number), sold: expect.any(Boolean), photoAlt: expect.any(String),
        }),
      );
    });
  });

  // A wrong file name would show a broken photo.
  test('every photo it names is in assets/optimized', () => {
    const names = [...data.collections, ...data.pieces].flatMap(({ photo, thumb }) => [photo, thumb]).filter(Boolean);
    expect(names.filter((name) => !getPhoto(name))).toEqual([]);
    expect(names.length).toBeGreaterThan(9);
  });

  test('every piece has something to say about it, and a size and light that are text or nothing', () => {
    data.pieces.forEach(({ name, about, size, light }) => {
      expect([name, about]).toEqual([name, expect.stringMatching(/\S/)]);
      [size, light].forEach((fact) => expect(fact === null || /\S/.test(fact)).toBe(true));
    });
  });

  test('every piece has its own photo', () => {
    expect(data.pieces.filter(({ thumb }) => !thumb).map(({ name }) => name)).toEqual([]);
    expect(new Set(data.pieces.map(({ thumb }) => thumb)).size).toBe(data.pieces.length);
  });

  test('every collection has a photo, and lists pieces that exist', () => {
    const ids = data.pieces.map(({ id }) => id);
    data.collections.forEach(({ photo, pieces }) => {
      expect(photo).toEqual(expect.any(String));
      expect(ids).toEqual(expect.arrayContaining(pieces));
    });
  });

  test('every piece is in a collection, so the search can open it', () => {
    const listed = data.collections.flatMap(({ pieces }) => pieces);
    expect(data.pieces.map(({ id }) => id).filter((id) => !listed.includes(id))).toEqual([]);
  });

  test('uses each id once', () => {
    [data.collections, data.pieces].forEach((list) => expect(new Set(list.map(({ id }) => id)).size).toBe(list.length));
  });

  test('has nothing from the Shopify store', () => {
    expect(JSON.stringify(data)).not.toMatch(/shopify|https?:/i);
  });
});

test.each([
  ['the-happy-frog', FLOWERS, 222],
  ['gargantuan-industrial-bulb-lotus', FLOWERS, 175],
  ['iridescent-crystal-butterfly-fantasy-frame', BUTTERFLY, 111],
])('%s is for sale in %s', (id, collection, price) => {
  const { pieces } = CATALOGS.find(({ name }) => name === collection);
  const piece = pieces.find((item) => item.id === id);
  expect(piece).toEqual(expect.objectContaining({ price }));
  expect(piece.sold).toBeFalsy();
});

describe('a link to a collection', () => {
  test('opens its window', () => {
    renderWithProviders(<CatalogPage />, { route: '/catalogs/oceanic-fantasy' });
    expect(screen.getByRole('dialog', { name: OCEANIC })).toBeInTheDocument();
  });

  test.each(['/catalogs', '/catalogs/nothing-here', '/catalogs/nothing-here/the-happy-frog'])('%s opens no window', (route) => {
    renderWithProviders(<CatalogPage />, { route });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(shown()).toEqual(ALL);
  });

  test('can open the details of a piece, with its collection behind them', async () => {
    const { user } = renderWithProviders(<CatalogPage />, { route: getCatalogLink(CATALOGS, 'silver-surfer-turtle') });
    const collection = within(screen.getByRole('dialog', { name: OCEANIC }));
    expect(collection.getByRole('heading', { level: 3, name: 'Silver Surfer Turtle' })).toBeInTheDocument();
    await user.click(collection.getByRole('button', { name: 'Back to all pieces' }));
    expect(within(collection.getByRole('list', { name: 'Pieces' })).getAllByRole('listitem')).toHaveLength(11);
  });

  test('shows the list when the piece is not in the collection', () => {
    renderWithProviders(<CatalogPage />, { route: '/catalogs/oceanic-fantasy/nothing-here' });
    expect(within(screen.getByRole('dialog', { name: OCEANIC })).getByRole('list', { name: 'Pieces' })).toBeInTheDocument();
  });

  test('exists for every piece, so the search can always go somewhere', () => {
    const links = CATALOGS.flatMap(({ id, pieces }) => pieces.map((piece) => `/catalogs/${id}/${piece.id}`));
    PRODUCTS.forEach(({ id }) => expect(links).toContain(getCatalogLink(CATALOGS, id)));
  });
});

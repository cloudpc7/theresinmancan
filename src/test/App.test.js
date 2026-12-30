import { Provider } from 'react-redux';
import { render, screen, userEvent, waitFor, within, expectNoA11yViolations } from '@test-utils';
import App from '../App.jsx';
import { setupStore } from '../store/store.js';
import { getRequests } from './firestoreAnswers.js';

// The navigation and the footer link to the same pages, so tests say which one they use.
const linkIn = (navigation, name) =>
  within(screen.getByRole('navigation', { name: navigation })).getByRole('link', { name });

// jsdom has no scrolling, so these only record it.
let scrollTo;
beforeEach(() => {
  scrollTo = jest.spyOn(window, 'scrollTo').mockImplementation(() => {});
});
afterEach(() => scrollTo.mockRestore());

function renderApp(path = '/') {
  window.history.pushState(null, '', path);
  const user = userEvent.setup();
  return { user, ...render(<Provider store={setupStore()}><App /></Provider>) };
}

test.each(['/', '/catalogs', '/cart', '/catalgs'])('shows the navigation, main and footer landmarks on %s', (path) => {
  renderApp(path);
  expect(screen.getByRole('navigation', { name: 'Main' })).toBeInTheDocument();
  expect(screen.getByRole('main')).toBeInTheDocument();
  expect(screen.getByRole('contentinfo')).toBeInTheDocument();
});

test('the skip link points at the main content, which can take focus', () => {
  renderApp();
  const target = screen.getByRole('link', { name: 'Skip to main content' }).getAttribute('href');
  expect(target).toBe(`#${screen.getByRole('main').id}`);
  screen.getByRole('main').focus();
  expect(screen.getByRole('main')).toHaveFocus();
});

test('Shop sculptures opens the catalog and changes the page title', async () => {
  const { user } = renderApp();
  await user.click(screen.getByRole('link', { name: 'Shop sculptures' }));
  expect(window.location.pathname).toBe('/catalogs');
  await waitFor(() => expect(document.title).toBe('Catalog | The Resin Man Can'));
});

describe('the Contact link', () => {
  const contact = () => screen.getByRole('region', { name: 'Contact and connect' });
  let scrolledTo;

  beforeEach(() => {
    scrolledTo = [];
    // jsdom has no scrolling, so this records what would have scrolled into view.
    Element.prototype.scrollIntoView = function scrollIntoView() {
      scrolledTo.push(this);
    };
  });
  afterEach(() => {
    delete Element.prototype.scrollIntoView;
  });

  test.each([
    ['Main', '/'],
    ['Main', '/catalogs'],
    ['Footer', '/'],
    ['Footer', '/catalogs'],
  ])('in the %s navigation goes to the contact section from %s', async (navigation, path) => {
    const { user } = renderApp(path);
    await user.click(linkIn(navigation, 'Contact'));
    expect(scrolledTo).toEqual([contact()]);
    expect(contact()).toHaveFocus();
  });

  test('works again after scrolling away', async () => {
    const { user } = renderApp();
    await user.click(linkIn('Main', 'Contact'));
    await user.click(linkIn('Main', 'Contact'));
    expect(scrolledTo).toEqual([contact(), contact()]);
  });

  test('works as an address opened directly', () => {
    renderApp('/#contact');
    expect(scrolledTo).toEqual([contact()]);
  });

  test('an address for a section that does not exist stays at the top', () => {
    renderApp('/#nothing-here');
    expect(scrolledTo).toEqual([]);
  });
});

describe('Browse the catalogs', () => {
  const realMatchMedia = window.matchMedia;
  let scrollIntoView;

  beforeEach(() => {
    scrollIntoView = jest.fn();
    Element.prototype.scrollIntoView = scrollIntoView;
  });
  afterEach(() => {
    delete Element.prototype.scrollIntoView;
    window.matchMedia = realMatchMedia;
  });

  test.each([
    ['glides', false, 'smooth'],
    ['jumps, for people who turned animations off,', true, 'auto'],
  ])('%s to the collections and moves the focus there', async (_, reducedMotion, behavior) => {
    window.matchMedia = (query) => ({ ...realMatchMedia(query), matches: reducedMotion });
    const { user } = renderApp('/catalogs');
    await user.click(screen.getByRole('link', { name: 'Browse the catalogs' }));
    expect(scrollIntoView).toHaveBeenCalledWith({ behavior });
    expect(screen.getByRole('region', { name: 'Shop by collection' })).toHaveFocus();
  });

  test('coming from another page never glides', async () => {
    window.matchMedia = (query) => ({ ...realMatchMedia(query), matches: false });
    const { user } = renderApp('/catalogs');
    await user.click(linkIn('Footer', 'Contact'));
    expect(scrollIntoView).toHaveBeenCalledWith({ behavior: 'auto' });
  });
});

describe('moving between pages', () => {
  test.each(['Catalog', 'Home'])('the footer link %s starts at the top, with the keyboard focus on the page', async (name) => {
    const { user } = renderApp();
    await user.click(linkIn('Footer', name));
    expect(scrollTo).toHaveBeenCalledWith(0, 0);
    expect(screen.getByRole('main')).toHaveFocus();
  });

  test('opening the site leaves the scrolling and the focus to the browser', () => {
    renderApp();
    expect(scrollTo).not.toHaveBeenCalled();
    expect(document.body).toHaveFocus();
  });

  test('Back returns to where you were, not to the top', async () => {
    const { user } = renderApp();
    await user.click(linkIn('Footer', 'Catalog'));
    scrollTo.mockClear();
    window.history.back();
    await waitFor(() => expect(window.location.pathname).toBe('/'));
    await screen.findByRole('region', { name: 'Contact and connect' });
    expect(scrollTo).not.toHaveBeenCalled();
  });
});

describe('searching for a piece', () => {
  const searchFor = async (user, name) => {
    await user.click(screen.getByRole('button', { name: 'Search' }));
    await user.clear(screen.getByRole('searchbox'));
    await user.type(screen.getByRole('searchbox'), name);
    await user.click(await screen.findByRole('link', { name: new RegExp(`^${name}`) }));
  };

  test('opens its details on the catalog page, every time', async () => {
    const { user } = renderApp();
    await searchFor(user, 'Silver Surfer Turtle');
    expect(window.location.pathname).toBe('/catalogs/oceanic-fantasy/silver-surfer-turtle');
    const collection = screen.getByRole('dialog', { name: 'Oceanic Fantasy' });
    expect(within(collection).getByRole('heading', { name: 'Silver Surfer Turtle' })).toBeInTheDocument();

    await user.click(within(collection).getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await searchFor(user, 'Silver Surfer Turtle');
    expect(screen.getByRole('dialog', { name: 'Oceanic Fantasy' })).toBeInTheDocument();
  });
});

describe('the address of a piece', () => {
  const PYRAMIDS = 'Pyramids, Pyramids and More Pyramids';
  const EDISON = 'Edison Bulb Warm Light Pyramid';
  const panel = () => within(screen.getByRole('dialog', { name: PYRAMIDS }));
  const details = () => panel().queryByRole('heading', { level: 3, name: EDISON });
  const expectAddress = (address) => waitFor(() => expect(window.location.pathname).toBe(address));
  const expectClosed = () => waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());

  const openFromCollection = async () => {
    const page = renderApp('/catalogs');
    await page.user.click(screen.getByRole('button', { name: `View collection: ${PYRAMIDS}` }));
    await expectAddress('/catalogs/pyramids');
    await page.user.click(panel().getByRole('button', { name: `View details: ${EDISON}` }));
    await expectAddress('/catalogs/pyramids/edison-bulb-warm-light-pyramid');
    expect(details()).toBeInTheDocument();
    return page;
  };

  test('Back closes the details, then the collection, and stays on the catalog', async () => {
    await openFromCollection();
    window.history.back();
    await expectAddress('/catalogs/pyramids');
    await waitFor(() => expect(details()).not.toBeInTheDocument());
    expect(panel().getByRole('button', { name: `View details: ${EDISON}` })).toHaveFocus();
    window.history.back();
    await expectAddress('/catalogs');
    await expectClosed();
  });

  test('closing returns to the catalog, and Back then does not open the details again', async () => {
    const { user } = renderApp('/');
    await user.click(linkIn('Main', 'Catalog'));
    await user.click(screen.getByRole('button', { name: `View collection: ${PYRAMIDS}` }));
    await user.click(panel().getByRole('button', { name: `View details: ${EDISON}` }));
    await user.click(panel().getByRole('button', { name: 'Close' }));
    await expectAddress('/catalogs');
    await expectClosed();
    window.history.back();
    await expectAddress('/');
  });

  test('clicking Close twice goes back only once', async () => {
    const { user } = renderApp('/');
    await user.click(linkIn('Main', 'Catalog'));
    await user.click(screen.getByRole('button', { name: `View collection: ${PYRAMIDS}` }));
    const close = panel().getByRole('button', { name: 'Close' });
    close.click();
    close.click();
    await expectClosed();
    await new Promise((resolve) => setTimeout(resolve, 50)); // A second step back would arrive in this time.
    expect(window.location.pathname).toBe('/catalogs');
  });

  test('"Back to all pieces" does the same as Back, so there is only one step for each window', async () => {
    const { user } = await openFromCollection();
    await user.click(panel().getByRole('button', { name: 'Back to all pieces' }));
    await expectAddress('/catalogs/pyramids');
    await panel().findByRole('list', { name: 'Pieces' });
    await user.click(panel().getByRole('button', { name: 'Close' }));
    await expectAddress('/catalogs');
    await expectClosed();
  });

  test('from a link, closing it leads to the catalog and Back to where you came from', async () => {
    const { user } = renderApp('/');
    await user.click(screen.getByRole('link', { name: 'View details: Turquoise Pearlescent Shell Pyramid' }));
    await expectAddress('/catalogs/pyramids/turquoise-pearlescent-shell-pyramid');
    await user.click(panel().getByRole('button', { name: 'Back to all pieces' }));
    await expectAddress('/catalogs/pyramids');
    await user.click(panel().getByRole('button', { name: 'Close' }));
    await expectAddress('/catalogs');
    await expectClosed();
    window.history.back();
    await expectAddress('/');
  });

  test('opening and closing it leaves the page where it was scrolled', async () => {
    const { user } = await openFromCollection();
    await user.click(panel().getByRole('button', { name: 'Close' }));
    await expectClosed();
    expect(scrollTo).not.toHaveBeenCalled();
  });

  test('is also what "Available now" opens, and closing it keeps that list', async () => {
    const { user } = renderApp('/catalogs');
    await user.click(screen.getByRole('button', { name: 'Available now' }));
    await user.click(screen.getByRole('link', { name: EDISON }));
    await expectAddress('/catalogs/pyramids/edison-bulb-warm-light-pyramid');
    await user.click(panel().getByRole('button', { name: 'Close' }));
    await expectAddress('/catalogs');
    await expectClosed();
    expect(screen.getByRole('link', { name: EDISON })).toBeInTheDocument();
    expect(scrollTo).not.toHaveBeenCalled();
  });

  test('with too many parts is an address without a page', () => {
    renderApp('/catalogs/pyramids/edison-bulb-warm-light-pyramid/more');
    expect(screen.getByRole('heading', { level: 1, name: 'Page not found' })).toBeInTheDocument();
  });
});

test.each(['/', '/catalogs', '/catalogs/oceanic-fantasy'])('nothing on %s links to the Shopify store', (path) => {
  const { container } = renderApp(path);
  expect(container.querySelectorAll('a[href*="shopify"]')).toHaveLength(0);
});

describe('View cart', () => {
  const inCart = () => within(screen.getByRole('list', { name: 'Pieces in your cart' })).getAllByRole('listitem');

  test('shows the piece that was added on the home page', async () => {
    const { user } = renderApp();
    await user.click(screen.getAllByRole('button', { name: /^Add to cart: Green Turtle/ })[0]);
    await user.click(screen.getByRole('link', { name: 'View cart' }));
    expect(window.location.pathname).toBe('/cart');
    expect(inCart()).toHaveLength(1);
    expect(within(inCart()[0]).getByText(/^Green Turtle/)).toBeInTheDocument();
    expect(screen.getByRole('main')).toHaveFocus();
  });

  test('closes the collection window it was in', async () => {
    const { user } = renderApp('/catalogs/oceanic-fantasy/silver-surfer-turtle');
    const piece = within(screen.getByRole('dialog'));
    await user.click(piece.getByRole('button', { name: /^Back to all pieces/ }));
    await user.click(piece.getAllByRole('button', { name: /^Add to cart/ })[0]);
    await user.click(piece.getByRole('link', { name: 'View cart' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(inCart()).toHaveLength(1);
  });

  test('then Keep shopping goes to the catalog, with the piece still in the cart', async () => {
    const { user } = renderApp();
    await user.click(screen.getAllByRole('button', { name: /^Add to cart: Green Turtle/ })[0]);
    await user.click(screen.getByRole('link', { name: 'View cart' }));
    await user.click(screen.getByRole('link', { name: 'Keep shopping' }));
    expect(window.location.pathname).toBe('/catalogs');
    await user.click(linkIn('Main', 'Cart, 1 item'));
    expect(inCart()).toHaveLength(1);
  });
});

describe('an address without a page', () => {
  const robots = () => document.querySelector('meta[name="robots"]');

  test('says so, and keeps the address so that a typing mistake can be fixed', () => {
    renderApp('/catalgs');
    expect(screen.getByRole('heading', { level: 1, name: 'Page not found' })).toBeInTheDocument();
    expect(window.location.pathname).toBe('/catalgs');
  });

  test('stays out of search results, but the page it leads to does not', async () => {
    process.env.VITE_SITE_URL = 'https://example.com';
    const { user } = renderApp('/catalgs');
    expect(robots()).toHaveAttribute('content', 'noindex');
    await user.click(screen.getByRole('link', { name: 'Go to the home page' }));
    expect(window.location.pathname).toBe('/');
    expect(robots()).not.toBeInTheDocument();
    expect(screen.getByRole('main')).toHaveFocus();
  });
  afterEach(() => {
    delete process.env.VITE_SITE_URL;
  });
});

// DEV is what Vite sets while developing. Checkout then makes a test order without a backend.
describe('checking out with a test order', () => {
  beforeEach(() => {
    process.env.DEV = 'true';
  });
  afterEach(() => {
    delete process.env.DEV;
  });

  const checkOut = async (user) => {
    await user.click(screen.getAllByRole('button', { name: /^Add to cart: Green Turtle/ })[0]);
    await user.click(screen.getByRole('link', { name: 'View cart' }));
    await user.click(screen.getByRole('button', { name: 'Checkout' }));
    return within(await screen.findByRole('dialog', { name: 'Thank you for your order' }));
  };

  test('shows a receipt that is marked as a test', async () => {
    const { user } = renderApp();
    const receipt = await checkOut(user);
    expect(receipt.getByText('#TEST')).toBeInTheDocument();
    expect(receipt.getByText(/^Green Turtle/)).toBeInTheDocument();
    // Reading the inventory is fine. Sending something would be a real order.
    expect(getRequests().filter(([method]) => method !== 'GET')).toEqual([]);
  });

  test('Continue browsing goes to the catalog, with an empty cart', async () => {
    const { user } = renderApp();
    const receipt = await checkOut(user);
    await user.click(receipt.getByRole('link', { name: 'Continue browsing' }));
    expect(window.location.pathname).toBe('/catalogs');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await user.click(linkIn('Main', 'Cart'));
    expect(screen.getByText('Your cart is empty')).toBeInTheDocument();
  });
});

test('the cart is kept when moving between pages', async () => {
  const { user } = renderApp();
  await user.click(screen.getAllByRole('button', { name: /^Add to cart: Green Turtle/ })[0]);
  await user.click(linkIn('Main', 'Catalog'));
  await user.click(linkIn('Main', 'Home'));
  expect(screen.getAllByRole('button', { name: /^Added to cart: Green Turtle/ })).not.toHaveLength(0);
});

test.each(['/', '/catalogs', '/cart', '/catalgs'])('has no accessibility violations on %s', async (path) => {
  const { container } = renderApp(path);
  await expectNoA11yViolations(container);
});

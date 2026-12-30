import { act, renderWithProviders, screen, within, expectNoA11yViolations } from '@test-utils';
import Navigation from '../components/Navigation.jsx';
import { addToCart, removeFromCart } from '../store/slices/cartSlice.js';

const button = (name) => screen.getByRole('button', { name });
const mainNav = () => within(screen.getByRole('navigation', { name: 'Main' }));

test.each([
  ['Home', '/'],
  ['Catalog', '/catalogs'],
  ['Contact', '/#contact'],
  ['Cart', '/cart'],
])('links to %s', (name, href) => {
  renderWithProviders(<Navigation />);
  expect(mainNav().getByRole('link', { name })).toHaveAttribute('href', href);
});

test('has no Account link', () => {
  renderWithProviders(<Navigation />);
  expect(screen.queryByRole('link', { name: 'Account' })).not.toBeInTheDocument();
});

test('tells screen readers that the logo goes home', () => {
  renderWithProviders(<Navigation />);
  expect(screen.getByRole('link', { name: 'The Resin Man Can, home' })).toHaveAttribute('href', '/');
});

test.each([
  ['/', 'Home'],
  ['/catalogs', 'Catalog'],
])('on %s only %s is marked as the current page', (route, name) => {
  renderWithProviders(<Navigation />, { route });
  const current = mainNav().getAllByRole('link').filter((link) => link.getAttribute('aria-current') === 'page');
  expect(current).toEqual([mainNav().getByRole('link', { name })]);
});

describe('the number of pieces in the cart', () => {
  const FROG = 'the-happy-frog';
  const TURTLE = 'green-turtle-over-turquoise-waters';
  const renderWithCart = (productIds) => renderWithProviders(<Navigation />, { preloadedState: { cart: { productIds } } });

  // Phones have a cart link beside the Menu button too.
  test.each([
    [[], 'Cart', null],
    [[FROG], 'Cart, 1 item', '1'],
    [[FROG, TURTLE], 'Cart, 2 items', '2'],
  ])('with %j in it, both cart links are called "%s"', (productIds, name, count) => {
    renderWithCart(productIds);
    const links = screen.getAllByRole('link', { name });
    expect(links.map((link) => link.getAttribute('href'))).toEqual(['/cart', '/cart']);
    links.forEach((link) => {
      const badge = within(link).queryByText(/^\d+$/);
      expect(badge?.textContent ?? null).toBe(count);
      if (badge) expect(badge).toHaveClass('bg-gold-400');
    });
  });

  test('changes as soon as a piece is added or removed', () => {
    const { store } = renderWithCart([]);
    act(() => store.dispatch(addToCart(FROG)));
    expect(mainNav().getByRole('link', { name: 'Cart, 1 item' })).toBeInTheDocument();
    act(() => store.dispatch(removeFromCart(FROG)));
    expect(mainNav().getByRole('link', { name: 'Cart' })).toBeInTheDocument();
  });

  // The cart page can't show it either.
  test('leaves out a piece that is no longer in the inventory', () => {
    renderWithCart([FROG, 'gone']);
    expect(mainNav().getByRole('link', { name: 'Cart, 1 item' })).toBeInTheDocument();
  });
});

test('every link and button shows a clear outline when Tab reaches it', () => {
  renderWithProviders(<Navigation />, { preloadedState: { navigation: { openPanel: 'search' } } });
  const all = [...screen.getAllByRole('link'), ...screen.getAllByRole('button')];
  expect(all).toHaveLength(10);
  all.forEach((element) => expect(element).toHaveClass('focus-visible:outline-3', 'focus-visible:outline-primary-600'));
  // The search field is outlined around its box, which also holds the icon.
  expect(screen.getByRole('search').firstChild).toHaveClass('focus-within:outline-3', 'focus-within:outline-primary-600');
});

test('the first Tab stop skips to the main content', async () => {
  const { user } = renderWithProviders(<Navigation />);
  await user.tab();
  expect(screen.getByRole('link', { name: 'Skip to main content' })).toHaveFocus();
  expect(document.activeElement).toHaveAttribute('href', '#main-content');
});

test('Search opens the field and moves focus into it', async () => {
  const { user } = renderWithProviders(<Navigation />);
  expect(button('Search')).toHaveAttribute('aria-expanded', 'false');
  await user.click(button('Search'));
  expect(button('Search')).toHaveAttribute('aria-expanded', 'true');
  expect(screen.getByRole('searchbox', { name: 'Search sculptures' })).toHaveFocus();
});

test.each([
  ['Escape', (user) => user.keyboard('{Escape}')],
  ['the close button', (user) => user.click(button('Close search'))],
])('%s closes the search and returns focus to its button', async (_, close) => {
  const { user } = renderWithProviders(<Navigation />);
  await user.click(button('Search'));
  await close(user);
  expect(button('Search')).toHaveAttribute('aria-expanded', 'false');
  expect(button('Search')).toHaveFocus();
});

test.each(['Menu', 'Search'])('%s says which panel it controls', (name) => {
  renderWithProviders(<Navigation />);
  expect(document.getElementById(button(name).getAttribute('aria-controls'))).toBeInTheDocument();
});

test('opening the menu closes the search', async () => {
  const { user } = renderWithProviders(<Navigation />);
  await user.click(button('Search'));
  await user.click(button('Menu'));
  expect(button('Menu')).toHaveAttribute('aria-expanded', 'true');
  expect(button('Search')).toHaveAttribute('aria-expanded', 'false');
});

test('Tab goes from the menu button into the menu', async () => {
  const { user } = renderWithProviders(<Navigation />);
  await user.click(button('Menu'));
  await user.tab();
  // On phones the shopping cart link beside the button is hidden while the menu is open.
  expect(screen.getByRole('navigation', { name: 'Main' })).toContainElement(document.activeElement);
});

test.each(['Menu', 'Search'])('tabbing past the end of the navigation closes the open %s', async (name) => {
  const { user } = renderWithProviders(
    <>
      <Navigation />
      <button type="button">Next on the page</button>
    </>,
  );
  await user.click(button(name));
  mainNav().getByRole('link', { name: 'Cart' }).focus();
  await user.tab();
  while (!screen.getByRole('button', { name: 'Next on the page' }).matches(':focus')) await user.tab();
  expect(button(name)).toHaveAttribute('aria-expanded', 'false');
});

test('the page behind the menu cannot scroll while it is open', async () => {
  const { user } = renderWithProviders(<Navigation />);
  await user.click(button('Menu'));
  expect(document.documentElement).toHaveClass('max-md:overflow-hidden');
  await user.click(button('Menu'));
  expect(document.documentElement).not.toHaveClass('max-md:overflow-hidden');
});

test('following a link closes the menu', async () => {
  const { user } = renderWithProviders(<Navigation />);
  await user.click(button('Menu'));
  await user.click(mainNav().getByRole('link', { name: 'Catalog' }));
  expect(button('Menu')).toHaveAttribute('aria-expanded', 'false');
});

test.each([[null], ['menu'], ['search']])('has no accessibility violations with open panel: %s', async (openPanel) => {
  const { container } = renderWithProviders(<Navigation />, { preloadedState: { navigation: { openPanel } } });
  await expectNoA11yViolations(container);
});

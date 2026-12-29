import { renderWithProviders, screen, within, expectNoA11yViolations } from '@test-utils';
import CartPage from '../app/pages/cart/page.jsx';
import { ordersApi } from '../store/api/ordersApi.js';
import { BUILT_IN_INVENTORY, pickProducts } from '../utils/inventory.js';

const ELEPHANT = 'elephant-in-front-of-crystal-boulder-mountain';
const TURTLE = 'green-turtle-over-turquoise-waters';
const PIECES = pickProducts(BUILT_IN_INVENTORY.products, [ELEPHANT, TURTLE]);
const TOTAL = `$${PIECES[0].price + PIECES[1].price}`;

const ORDER = {
  orderId: '1001',
  createdAt: '2026-12-28T12:00:00.000Z',
  productIds: [ELEPHANT, TURTLE],
  subtotal: 165,
  shipping: 12,
  tax: 14,
  total: 191,
};

// Stands in for the backend. api.test.js checks what is really sent to it.
const placeOrder = jest.fn();
ordersApi.enhanceEndpoints({ endpoints: { createOrder: { queryFn: (order) => placeOrder(order) } } });
beforeEach(() => placeOrder.mockReset().mockResolvedValue({ data: ORDER }));

const renderCart = (productIds = []) =>
  renderWithProviders(<CartPage />, { preloadedState: { cart: { productIds } }, route: '/cart' });
const lines = () => within(screen.getByRole('list', { name: 'Pieces in your cart' })).getAllByRole('listitem');
const summary = () => within(screen.getByRole('region', { name: 'Order summary' }));

test('has one main heading', () => {
  renderCart([ELEPHANT]);
  expect(screen.getByRole('heading', { level: 1, name: 'Your cart' })).toBeInTheDocument();
});

test('lists each piece with its photo, name and price, in the order they were added', () => {
  renderCart([ELEPHANT, TURTLE]);
  expect(lines()).toHaveLength(2);
  PIECES.forEach(({ name, price, photoAlt }, index) => {
    const line = within(lines()[index]);
    expect(line.getByText(name)).toBeInTheDocument();
    expect(line.getByText(`$${price}`)).toBeInTheDocument();
    expect(line.getByRole('img', { name: photoAlt })).toBeInTheDocument();
  });
});

test('adds up the prices', () => {
  renderCart([ELEPHANT, TURTLE]);
  expect(summary().getByRole('definition')).toHaveTextContent(TOTAL);
});

test('removing a piece updates the list and the subtotal, says so, and keeps the keyboard focus on the cart', async () => {
  const { store, user } = renderCart([ELEPHANT, TURTLE]);
  await user.click(screen.getByRole('button', { name: `Remove: ${PIECES[0].name}` }));
  expect(store.getState().cart.productIds).toEqual([TURTLE]);
  expect(lines()).toHaveLength(1);
  expect(summary().getByRole('definition')).toHaveTextContent(`$${PIECES[1].price}`);
  expect(screen.getByRole('status')).toHaveTextContent(`${PIECES[0].name} removed from cart`);
  expect(screen.getByRole('region', { name: 'Your cart' })).toHaveFocus();
});

test('Keep shopping goes to the catalog', () => {
  renderCart([ELEPHANT]);
  expect(summary().getByRole('link', { name: 'Keep shopping' })).toHaveAttribute('href', '/catalogs');
});

test('shipping questions go to the email address, with the pieces filled in', () => {
  renderCart([ELEPHANT, TURTLE]);
  const link = summary().getByRole('link', { name: 'theresinmancan@gmail.com' });
  expect(decodeURIComponent(link.getAttribute('href'))).toContain(`Piece: ${PIECES[0].name}, ${PIECES[1].name}\r\n`);
  expect(link).not.toHaveAttribute('target');
});

// The shipping terms are not decided (docs/catalog-page-todo.md).
test('makes no promise about shipping or taxes', () => {
  renderCart([ELEPHANT]);
  expect(screen.queryByText(/taxes|added at checkout/i)).not.toBeInTheDocument();
});

describe('Checkout', () => {
  const checkout = () => summary().getByRole('button', { name: 'Checkout' });
  const receipt = () => screen.findByRole('dialog', { name: 'Thank you for your order' });

  test('orders the pieces in the cart, then empties it and shows the receipt', async () => {
    const { store, user } = renderCart([ELEPHANT, TURTLE]);
    await user.click(checkout());
    expect(within(await receipt()).getByText('#1001')).toBeInTheDocument();
    expect(placeOrder.mock.calls).toEqual([[{ productIds: [ELEPHANT, TURTLE] }]]);
    expect(store.getState().cart.productIds).toEqual([]);
  });

  test('closing the receipt shows the empty cart, with the keyboard focus on it', async () => {
    const { user } = renderCart([ELEPHANT, TURTLE]);
    await user.click(checkout());
    await user.click(within(await receipt()).getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByText('Your cart is empty')).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Your cart' })).toHaveFocus();
  });

  test('cannot be pressed twice while the order is being sent', async () => {
    let answer;
    placeOrder.mockReturnValue(new Promise((resolve) => { answer = resolve; }));
    const { user } = renderCart([ELEPHANT, TURTLE]);
    await user.click(checkout());
    expect(checkout()).toBeDisabled();
    await user.click(checkout());
    answer({ data: ORDER });
    await receipt();
    expect(placeOrder).toHaveBeenCalledTimes(1);
  });

  test('when it fails, keeps the cart, shows no receipt and offers to order by email', async () => {
    placeOrder.mockResolvedValue({ error: { status: 'FETCH_ERROR' } });
    const { store, user } = renderCart([ELEPHANT, TURTLE]);
    await user.click(checkout());
    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent("Checkout isn't working right now.");
    const email = decodeURIComponent(within(alert).getByRole('link', { name: 'Order by email' }).getAttribute('href'));
    expect(email).toMatch(/^mailto:theresinmancan@gmail\.com/);
    PIECES.forEach(({ name }) => expect(email).toContain(name));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(store.getState().cart.productIds).toEqual([ELEPHANT, TURTLE]);
    expect(checkout()).toBeEnabled();
  });

  test('has no accessibility violations after it fails', async () => {
    placeOrder.mockResolvedValue({ error: { status: 'FETCH_ERROR' } });
    const { container, user } = renderCart([ELEPHANT, TURTLE]);
    await user.click(checkout());
    await screen.findByRole('alert');
    await expectNoA11yViolations(container);
  });
});

describe('an empty cart', () => {
  test('says so and links to the catalog', () => {
    renderCart();
    expect(screen.getByText('Your cart is empty')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Browse the catalogs' })).toHaveAttribute('href', '/catalogs');
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'Order summary' })).not.toBeInTheDocument();
  });

  test('is what you see after removing the last piece', async () => {
    const { user } = renderCart([TURTLE]);
    await user.click(screen.getByRole('button', { name: `Remove: ${PIECES[1].name}` }));
    expect(screen.getByText('Your cart is empty')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(`${PIECES[1].name} removed from cart`);
  });
});

test.each([['with pieces', [ELEPHANT, TURTLE]], ['empty', []]])('has no accessibility violations %s', async (_, ids) => {
  const { container } = renderCart(ids);
  await expectNoA11yViolations(container);
});

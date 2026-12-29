import { renderWithProviders, screen, within, expectNoA11yViolations } from '@test-utils';
import OrderReceipt from '../app/pages/cart/OrderReceipt.jsx';
import { BUILT_IN_INVENTORY, pickProducts } from '../utils/inventory.js';

const ORDER = {
  orderId: '1001',
  createdAt: '2026-12-28T12:00:00.000Z',
  productIds: ['elephant-in-front-of-crystal-boulder-mountain', 'green-turtle-over-turquoise-waters'],
  subtotal: 165,
  shipping: 12,
  tax: 14.5,
  total: 191.5,
};

const renderReceipt = (order = ORDER, props) =>
  renderWithProviders(<OrderReceipt order={order} open onClose={jest.fn()} {...props} />);
const summary = () => within(screen.getByRole('region', { name: 'Order summary' }));
// Each amount next to its label, such as ['Subtotal', '$165.00'].
const amounts = () => {
  const values = summary().getAllByRole('definition');
  return summary().getAllByRole('term').map((label, index) => [label.textContent, values[index].textContent]);
};

test('is a window named by its title', () => {
  renderReceipt();
  expect(screen.getByRole('dialog', { name: 'Thank you for your order' })).toBeInTheDocument();
});

test.each([
  ['Order number', '#1001'],
  ['Date', 'Dec 28, 2026'],
  ['Total paid', '$191.50'],
])('shows the %s', (label, value) => {
  renderReceipt();
  expect(screen.getByText(label).closest('div')).toHaveTextContent(`${label}${value}`);
});

test('lists each piece with its photo, name and price', () => {
  renderReceipt();
  const lines = summary().getAllByRole('listitem');
  expect(lines).toHaveLength(2);
  pickProducts(BUILT_IN_INVENTORY.products, ORDER.productIds).forEach(({ name, price, photoAlt }, index) => {
    const line = within(lines[index]);
    expect(line.getByText(name)).toBeInTheDocument();
    expect(line.getByText(`$${price}.00`)).toBeInTheDocument();
    expect(line.getByRole('img', { name: photoAlt })).toBeInTheDocument();
  });
});

test('shows how the total adds up', () => {
  renderReceipt();
  expect(amounts()).toEqual([['Subtotal', '$165.00'], ['Shipping', '$12.00'], ['Tax', '$14.50'], ['Total', '$191.50']]);
});

test('leaves out the shipping and tax when the order has none, but shows free shipping', () => {
  const order = { ...ORDER, shipping: undefined, tax: undefined };
  const { unmount } = renderReceipt(order);
  expect(amounts().map(([label]) => label)).toEqual(['Subtotal', 'Total']);
  unmount();
  renderReceipt({ ...order, shipping: 0 });
  expect(amounts()).toContainEqual(['Shipping', '$0.00']);
});

test('says what happens next, starting at the first step', () => {
  renderReceipt();
  const steps = within(screen.getByRole('region', { name: 'What happens next' })).getAllByRole('listitem');
  expect(steps.map((step) => step.textContent)).toEqual(['Order received', 'Packed with care', 'On its way']);
  expect(steps.map((step) => step.getAttribute('aria-current'))).toEqual(['step', null, null]);
});

test('Continue browsing goes to the catalog', () => {
  renderReceipt();
  expect(screen.getByRole('link', { name: 'Continue browsing' })).toHaveAttribute('href', '/catalogs');
});

test('questions go to the email address, with the order number filled in', () => {
  renderReceipt();
  const link = screen.getByRole('link', { name: 'Questions about your order?' });
  expect(decodeURIComponent(link.getAttribute('href'))).toBe('mailto:theresinmancan@gmail.com?subject=A question about order #1001');
  expect(link).not.toHaveAttribute('target');
});

test('Close reports it', async () => {
  const onClose = jest.fn();
  const { user } = renderReceipt(ORDER, { onClose });
  await user.click(screen.getByRole('button', { name: 'Close' }));
  expect(onClose).toHaveBeenCalledTimes(1);
});

test('has no accessibility violations', async () => {
  const { container } = renderReceipt();
  await expectNoA11yViolations(container);
});

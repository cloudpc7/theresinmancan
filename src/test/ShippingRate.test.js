import { renderWithProviders, screen, within, expectNoA11yViolations } from '@test-utils';
import CartPage from '../app/pages/cart/page.jsx';
import ShippingAndQuestions from '../app/pages/catalogs/ShippingAndQuestions.jsx';

// What both places show once constants/shipping.js has a rate. Until then, see CartPage and ShippingAndQuestions.
jest.mock('../constants/shipping.js', () => ({ SHIPPING_RATE: '$12 to $25' }));

const renderCart = () =>
  renderWithProviders(<CartPage />, { preloadedState: { cart: { productIds: ['the-happy-frog'] } }, route: '/cart' });
const summary = () => within(screen.getByRole('region', { name: 'Order summary' }));

test('the cart shows it under the subtotal, and keeps the email address for special cases', () => {
  renderCart();
  expect(summary().getAllByRole('term').map((term) => term.textContent)).toEqual(['Subtotal', 'Shipping']);
  expect(summary().getAllByRole('definition').map((value) => value.textContent)).toEqual(['$222', '$12 to $25']);
  expect(summary().queryByText(/Questions about shipping/)).not.toBeInTheDocument();
  expect(summary().getByRole('link', { name: 'theresinmancan@gmail.com' })).toBeInTheDocument();
});

test('the catalog says the same', () => {
  renderWithProviders(<ShippingAndQuestions />);
  expect(screen.getByRole('region', { name: 'Shipping and questions' })).toHaveTextContent('Shipping costs $12 to $25.');
});

test('has no accessibility violations', async () => {
  const { container } = renderCart();
  await expectNoA11yViolations(container);
});

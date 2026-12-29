import { renderWithProviders, screen, within, expectNoA11yViolations } from '@test-utils';
import CatalogPage from '../app/pages/catalogs/Page.jsx';
import ShippingAndQuestions from '../app/pages/catalogs/ShippingAndQuestions.jsx';

const TITLE = 'Shipping and questions';
const section = () => within(screen.getByRole('region', { name: TITLE }));

test('is a section named after its heading', () => {
  renderWithProviders(<ShippingAndQuestions />);
  expect(section().getByRole('heading', { level: 2 })).toHaveTextContent(TITLE);
});

test('says to ask before buying, and what to include', () => {
  renderWithProviders(<ShippingAndQuestions />);
  expect(section().getByText(/ask about shipping before you buy/i)).toHaveTextContent(/which piece.*where it should go/i);
});

// The shipping terms are not decided yet (docs/catalog-page-todo.md). Change this test when they are.
test('makes no promise about the cost, the time or returns', () => {
  renderWithProviders(<ShippingAndQuestions />);
  expect(screen.getByRole('region', { name: TITLE })).not.toHaveTextContent(/\$|free|\bdays?\b|weeks?|refund|returns?\b|worldwide/i);
});

test('the email starts with what the maker needs to know, one question to a line, in the same tab', () => {
  renderWithProviders(<ShippingAndQuestions />);
  const link = section().getByRole('link', { name: 'Email theresinmancan@gmail.com' });
  const { protocol, pathname, searchParams } = new URL(link.href);
  expect([protocol, pathname]).toEqual(['mailto:', 'theresinmancan@gmail.com']);
  expect(searchParams.get('subject')).toBe('A question about shipping');
  // Email apps need both characters to start a new line.
  expect(searchParams.get('body').split('\r\n')).toEqual(['Piece:', 'Where it should go:', 'My question:', '']);
  expect(link).not.toHaveAttribute('target');
});

test('the Instagram link opens the profile in a new tab and says so', () => {
  renderWithProviders(<ShippingAndQuestions />);
  const link = section().getByRole('link', { name: 'Instagram @theresinmancan (opens in a new tab)' });
  expect(link).toHaveAttribute('href', 'https://www.instagram.com/theresinmancan');
});

test('comes last on the catalog page', () => {
  renderWithProviders(<CatalogPage />);
  const headings = screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent);
  expect(headings).toEqual(['Shop by collection', 'Care and lighting', 'Have one made for you', TITLE]);
});

test('has no accessibility violations', async () => {
  const { container } = renderWithProviders(<ShippingAndQuestions />);
  await expectNoA11yViolations(container);
});

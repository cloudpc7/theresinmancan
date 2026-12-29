import { renderWithProviders, screen, expectNoA11yViolations } from '@test-utils';
import NotFoundPage from '../app/pages/not-found/page.jsx';

test('says what is wrong in its one main heading, which names the section', () => {
  renderWithProviders(<NotFoundPage />);
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Page not found');
  expect(screen.getByRole('region', { name: 'Page not found' })).toHaveTextContent("That page doesn't exist or has moved.");
});

test.each([
  ['Browse the catalogs', '/catalogs'],
  ['Go to the home page', '/'],
])('%s leads on', (name, to) => {
  renderWithProviders(<NotFoundPage />);
  expect(screen.getByRole('link', { name })).toHaveAttribute('href', to);
});

test('has no accessibility violations', async () => {
  const { container } = renderWithProviders(<NotFoundPage />);
  await expectNoA11yViolations(container);
});

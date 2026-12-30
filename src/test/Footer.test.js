import { renderWithProviders, screen, within, expectNoA11yViolations } from '@test-utils';
import Footer from '../components/Footer.jsx';

const footer = () => within(screen.getByRole('contentinfo'));

test('names the shop', () => {
  renderWithProviders(<Footer />);
  expect(footer().getByText('The Resin Man Can')).toBeInTheDocument();
});

test('credits the closing quote to the maker', () => {
  renderWithProviders(<Footer />);
  const quote = footer().getByRole('figure', { name: 'Jose Antonio Covarrubias' });
  expect(within(quote).getByRole('blockquote')).toHaveTextContent(
    'Nothing is impossible in the realm of sharing and creativity.',
  );
});

test('has a heading for each column', () => {
  renderWithProviders(<Footer />);
  const headings = footer().getAllByRole('heading', { level: 2 });
  expect(headings.map((heading) => heading.textContent)).toEqual(['Explore', 'Connect']);
});

test('links to the pages, in a navigation with its own name', () => {
  renderWithProviders(<Footer />);
  const links = within(footer().getByRole('navigation', { name: 'Footer' })).getAllByRole('link');
  expect(links.map((link) => [link.textContent, link.getAttribute('href')])).toEqual([
    ['Home', '/'],
    ['Catalog', '/catalogs'],
    ['Contact', '/#contact'],
  ]);
});

test('marks the page you are on', () => {
  renderWithProviders(<Footer />, { route: '/catalogs' });
  expect(footer().getByRole('link', { name: 'Catalog' })).toHaveAttribute('aria-current', 'page');
  expect(footer().getByRole('link', { name: 'Home' })).not.toHaveAttribute('aria-current', 'page');
});

test('the Instagram link opens the profile in a new tab and says so', () => {
  renderWithProviders(<Footer />);
  const link = footer().getByRole('link', { name: 'Instagram @theresinmancan (opens in a new tab)' });
  expect(link).toHaveAttribute('href', 'https://www.instagram.com/theresinmancan');
  expect(link).toHaveAttribute('target', '_blank');
});

test('the email link starts an email', () => {
  renderWithProviders(<Footer />);
  expect(footer().getByRole('link', { name: 'Email theresinmancan@gmail.com' })).toHaveAttribute(
    'href',
    'mailto:theresinmancan@gmail.com',
  );
});

// Newsletter.jsx is ready, but stays off the page until there is a mailing list behind it.
test('has no email sign-up for now', () => {
  renderWithProviders(<Footer />);
  expect(footer().queryByRole('form')).not.toBeInTheDocument();
  expect(footer().queryByRole('textbox')).not.toBeInTheDocument();
});

test('the copyright shows the current year', () => {
  jest.useFakeTimers({ now: new Date(2031, 5, 1) });
  renderWithProviders(<Footer />);
  jest.useRealTimers();
  expect(footer().getByText('© 2031 The Resin Man Can')).toBeInTheDocument();
});

test('has no accessibility violations', async () => {
  const { container } = renderWithProviders(<Footer />);
  await expectNoA11yViolations(container);
});

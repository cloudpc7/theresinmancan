import { renderWithProviders, screen, within, waitFor, expectNoA11yViolations } from '@test-utils';
import ProductSearch from '../components/Search.jsx';

const field = () => screen.getByRole('searchbox', { name: 'Search sculptures' });
const status = () => screen.getByRole('status');

test('is a search landmark', () => {
  renderWithProviders(<ProductSearch />);
  expect(within(screen.getByRole('search')).getByRole('searchbox')).toBeInTheDocument();
});

test('lists matching sculptures as links to their collection on this site', async () => {
  const { user } = renderWithProviders(<ProductSearch />);
  await user.type(field(), 'TURT');
  const results = await screen.findByRole('list', { name: 'Search results' });
  const link = within(results).getByRole('link', {
    name: 'Green Turtle over Turquoise Waters',
  });
  expect(link).toHaveAttribute('href', '/catalogs/oceanic-fantasy/green-turtle-over-turquoise-waters');
  expect(link).not.toHaveAttribute('target');
  expect(link).toHaveClass('focus-visible:outline-3', 'focus-visible:outline-primary-600');
});

test.each([
  ['green turtle', '1 result'],
  ['coaster', '3 results'],
  ['zebra', 'No sculptures found.'],
])('announces the result of searching for "%s"', async (query, message) => {
  const { user } = renderWithProviders(<ProductSearch />);
  await user.type(field(), query);
  expect(status()).toHaveTextContent('Searching…');
  await waitFor(() => expect(status()).toHaveTextContent(message));
});

test('does not search for a single letter', async () => {
  const { user } = renderWithProviders(<ProductSearch />);
  await user.type(field(), 't');
  expect(status()).toBeEmptyDOMElement();
});

test('has a labelled close button only when it can be closed', async () => {
  const onClose = jest.fn();
  const { user, rerender } = renderWithProviders(<ProductSearch />);
  expect(screen.queryByRole('button')).not.toBeInTheDocument();
  rerender(<ProductSearch onClose={onClose} />);
  await user.click(screen.getByRole('button', { name: 'Close search' }));
  expect(onClose).toHaveBeenCalledTimes(1);
});

test('has no accessibility violations with results showing', async () => {
  const { container, user } = renderWithProviders(<ProductSearch onClose={jest.fn()} />);
  await user.type(field(), 'coaster');
  await screen.findAllByRole('link');
  await expectNoA11yViolations(container);
});

test('lists the pieces for sale first and marks the sold ones', async () => {
  const { user } = renderWithProviders(<ProductSearch />);
  await user.type(field(), 'turtle');
  const results = await screen.findAllByRole('listitem');
  expect(results).toHaveLength(5);
  expect(results[0]).toHaveTextContent('Green Turtle over Turquoise Waters');
  expect(results[0]).not.toHaveTextContent('Sold');
  results.slice(1).forEach((result) => expect(result).toHaveTextContent(/Sold/));
});

import { renderWithProviders, screen, within } from '@test-utils';
import CatalogWindow from '../app/pages/catalogs/CatalogWindow.jsx';

const CATALOG = {
  name: 'Owls',
  description: 'Owls for every shelf.',
  pieces: [
    { id: 'moon-owl', name: 'Moon Owl', price: 75, thumb: null, photoAlt: 'An owl on a moon' },
    { id: 'sun-owl', name: 'Sun Owl', price: 80, sold: true, thumb: 'sun.webp', photoAlt: 'An owl in the sun' },
  ],
};

function renderWindow() {
  renderWithProviders(<CatalogWindow catalog={CATALOG} open onClose={jest.fn()} onSelect={jest.fn()} />);
  return screen.getAllByRole('listitem').map((item) => within(item));
}

test('says how many pieces there are and how many can be bought', () => {
  renderWindow();
  expect(screen.getByText('2 pieces, 1 available')).toBeInTheDocument();
});

test('shows sold pieces too, with nothing to buy', () => {
  const [moon, sun] = renderWindow();
  expect(moon.getByRole('button', { name: 'Add to cart: Moon Owl' })).toBeInTheDocument();
  expect(sun.getByText('Sold')).toBeInTheDocument();
  expect(sun.getByText('Sun Owl')).toBeInTheDocument();
  expect(sun.queryByRole('button', { name: /cart/ })).not.toBeInTheDocument();
});

test('shows the photo of each piece, or an icon when there is none', () => {
  const [moon, sun] = renderWindow();
  expect(sun.getByRole('img', { name: 'An owl in the sun' })).toHaveAttribute('src', 'sun.webp');
  expect(moon.queryByRole('img')).not.toBeInTheDocument();
});

test('keeps visitors on this site: no links to a store', () => {
  renderWindow();
  expect(screen.queryByRole('link')).not.toBeInTheDocument();
});

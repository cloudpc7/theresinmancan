import { renderWithProviders, screen, within, expectNoA11yViolations } from '@test-utils';
import HomePage from '../app/pages/home/Page.jsx';

// The title is split over two lines. Browsers read the line break as a space, but jsdom keeps it.
const HERO_TITLE = /^Resin art\s+that catches the light$/;

test('has one main heading', () => {
  renderWithProviders(<HomePage />);
  const headings = screen.getAllByRole('heading', { level: 1 });
  expect(headings).toHaveLength(1);
  expect(headings[0]).toHaveAccessibleName(HERO_TITLE);
});

test('the hero describes its photos and links to the catalog', () => {
  renderWithProviders(<HomePage />);
  const hero = within(screen.getByRole('region', { name: HERO_TITLE }));
  expect(hero.getByRole('img', { name: /jaguar/i })).toBeInTheDocument();
  expect(hero.getByRole('link', { name: 'Shop sculptures' })).toHaveAttribute('href', '/catalogs');
});

test('features three products in order', () => {
  renderWithProviders(<HomePage />);
  const featured = within(screen.getByRole('region', { name: 'Beauty, wonder and illumination' }));
  expect(featured.getAllByRole('listitem')).toHaveLength(3);
  expect(featured.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)).toEqual([
    'Black Cheetah Selenite Golden Pyramid',
    'Green Turtle over Turquoise Waters',
    'Elephant in front of Crystal Boulder Mountain',
  ]);
});

test('each featured piece shows its price and opens its details in the catalog', () => {
  renderWithProviders(<HomePage />);
  const cards = screen.getAllByRole('article').map((article) => within(article));
  expect(cards.map((card) => card.getByText(/^\$/).textContent)).toEqual(['$110', '$100', '$65']);
  expect(cards.map((card) => card.getByRole('link').getAttribute('href'))).toEqual([
    '/catalogs/pyramids/black-cheetah-selenite-golden-pyramid',
    '/catalogs/oceanic-fantasy/green-turtle-over-turquoise-waters',
    '/catalogs/natural-flowers-wildlife-and-more-collection/elephant-in-front-of-crystal-boulder-mountain',
  ]);
});

test('shows its sections in the order of the design', () => {
  renderWithProviders(<HomePage />);
  expect(screen.getAllByRole('heading').filter((h) => h.tagName !== 'H3').map((h) => h.textContent)).toEqual([
    'Resin art\nthat catches the light',
    'Beauty, wonder and illumination',
    'Welcome wonder, infinite potential, and eternity home!',
    'Explore the catalog',
    'Contact and connect',
  ]);
});

test('describes each featured photo instead of repeating the product name', () => {
  renderWithProviders(<HomePage />);
  screen.getAllByRole('article').forEach((article) => {
    const photo = within(article).getByRole('img');
    expect(photo).toHaveAccessibleName();
    expect(photo).not.toHaveAccessibleName(within(article).getByRole('heading').textContent);
  });
});

test('has no accessibility violations', async () => {
  const { container } = renderWithProviders(<HomePage />);
  await expectNoA11yViolations(container);
});

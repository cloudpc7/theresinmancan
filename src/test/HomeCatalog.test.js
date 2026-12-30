import { renderWithProviders, screen, within, fireEvent, expectNoA11yViolations } from '@test-utils';
import HomeCatalog from '../app/pages/home/catalog.jsx';

const TURTLE = 'Green Turtle over Turquoise Waters';
const SHELL = 'Turquoise Pearlescent Shell Pyramid';
const BUTTERFLY = 'Butterfly Dreams Standing Coaster';

function renderCatalog() {
  const { user, container } = renderWithProviders(<HomeCatalog />);
  const carousel = within(screen.getByRole('region', { name: 'Explore the catalog' }));
  return {
    carousel,
    container,
    press: (name) => user.click(carousel.getByRole('button', { name })),
    // The sculptures at the sides are hidden from screen readers, which use Previous and Next instead.
    clickSculpture: (name) => user.click(carousel.getByRole('button', { name, hidden: true })),
    swipe: (from, to, fingers = 1) => {
      const photo = carousel.getByRole('img');
      const start = { clientX: from.x, clientY: from.y };
      fireEvent.touchStart(photo, { touches: Array(fingers).fill(start), changedTouches: [start] });
      fireEvent.touchEnd(photo, { touches: [], changedTouches: [{ clientX: to.x, clientY: to.y }] });
    },
    expectShown: (name, photo, place) => {
      expect(carousel.getByText(name)).toHaveTextContent(`${name}, sculpture ${place} of 3`);
      expect(carousel.getByRole('img')).toHaveAccessibleName(photo);
    },
  };
}

// The turtle is already in the cards above the carousel.
test('starts with the shell pyramid', () => {
  const { carousel, expectShown } = renderCatalog();
  expect(carousel.getByRole('heading', { level: 2 })).toHaveTextContent('Explore the catalog');
  expectShown(SHELL, /shell/, 1);
});

test('the sculpture in the middle opens its details, and the ones at the sides do not', async () => {
  const { carousel, press } = renderCatalog();
  const details = () => carousel.getAllByRole('link', { name: /^View details/, hidden: true });
  expect(details()).toEqual([carousel.getByRole('link', { name: `View details: ${SHELL}` })]);
  expect(details()[0]).toHaveAttribute('href', '/catalogs/pyramids/turquoise-pearlescent-shell-pyramid');
  await press('Next sculpture');
  expect(details()).toEqual([carousel.getByRole('link', { name: `View details: ${BUTTERFLY}` })]);
});

test('Next goes through every sculpture and back to the first', async () => {
  const { press, expectShown } = renderCatalog();
  await press('Next sculpture');
  expectShown(BUTTERFLY, /butterfly/, 2);
  await press('Next sculpture');
  expectShown(TURTLE, /sea turtle/, 3);
  await press('Next sculpture');
  expectShown(SHELL, /shell/, 1);
});

test('Previous goes from the first sculpture to the last', async () => {
  const { press, expectShown } = renderCatalog();
  await press('Previous sculpture');
  expectShown(TURTLE, /sea turtle/, 3);
  await press('Previous sculpture');
  expectShown(BUTTERFLY, /butterfly/, 2);
});

test('keeps the focus on the button that was pressed', async () => {
  const { carousel, press } = renderCatalog();
  await press('Next sculpture');
  expect(carousel.getByRole('button', { name: 'Next sculpture' })).toHaveFocus();
});

test('clicking a sculpture at the side brings it to the middle', async () => {
  const { clickSculpture, expectShown } = renderCatalog();
  await clickSculpture(`Show ${BUTTERFLY}`);
  expectShown(BUTTERFLY, /butterfly/, 2);
  await clickSculpture(`Show ${TURTLE}`);
  expectShown(TURTLE, /sea turtle/, 3);
});

test('swiping left shows the next sculpture, and right the one before', () => {
  const { swipe, expectShown } = renderCatalog();
  swipe({ x: 300, y: 100 }, { x: 200, y: 110 });
  expectShown(BUTTERFLY, /butterfly/, 2);
  swipe({ x: 200, y: 100 }, { x: 300, y: 90 });
  expectShown(SHELL, /shell/, 1);
});

test('a tap or an up and down swipe changes nothing', () => {
  const { swipe, expectShown } = renderCatalog();
  swipe({ x: 300, y: 100 }, { x: 290, y: 100 });
  swipe({ x: 300, y: 100 }, { x: 240, y: 400 });
  expectShown(SHELL, /shell/, 1);
});

test('zooming in with two fingers changes nothing', () => {
  const { swipe, expectShown } = renderCatalog();
  swipe({ x: 300, y: 100 }, { x: 200, y: 110 }, 2);
  expectShown(SHELL, /shell/, 1);
});

test('announces the new sculpture to screen readers', () => {
  const { carousel } = renderCatalog();
  expect(carousel.getByText(SHELL)).toHaveAttribute('aria-live', 'polite');
});

test('links to the catalog', () => {
  const { carousel } = renderCatalog();
  expect(carousel.getByRole('link', { name: 'View catalog' })).toHaveAttribute('href', '/catalogs');
});

test('has no accessibility violations', async () => {
  const { container, press } = renderCatalog();
  await expectNoA11yViolations(container);
  await press('Next sculpture');
  await expectNoA11yViolations(container);
});

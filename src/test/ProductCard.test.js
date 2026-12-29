import { renderWithProviders, screen, within, expectNoA11yViolations } from '@test-utils';
import ProductCard from '../components/ProductCard.jsx';

const TURTLE = {
  id: 'turtle',
  name: 'Green Turtle',
  description: 'A turquoise sphere.',
  photo: '/turtle.webp',
  photoAlt: 'A green sea turtle on a round blue resin sphere',
};
const ELEPHANT = { ...TURTLE, id: 'elephant', name: 'Elephant', photoAlt: 'An elephant in front of crystals' };

const card = (name) => within(screen.getByRole('article', { name }));
// CSS shows one of the card's two buttons at a time. Tests don't load CSS, so they see both.
const expectButtons = (name, label) =>
  card(name).getAllByRole('button').forEach((button) => expect(button).toHaveAccessibleName(label));

test('names the card after its product and describes the photo', () => {
  renderWithProviders(<ProductCard {...TURTLE} />);
  expect(card('Green Turtle').getByRole('heading', { level: 3, name: 'Green Turtle' })).toBeInTheDocument();
  expect(card('Green Turtle').getByRole('img', { name: TURTLE.photoAlt })).toHaveAttribute('src', '/turtle.webp');
  expect(card('Green Turtle').getByText('A turquoise sphere.')).toBeInTheDocument();
});

test('every button says which product it adds', () => {
  renderWithProviders(<ProductCard {...TURTLE} />);
  expectButtons('Green Turtle', 'Add to cart: Green Turtle');
});

test.each([
  ['over the photo', 0],
  ['under the description', 1],
])('the button %s adds the product and announces it', async (_, index) => {
  const { store, user } = renderWithProviders(<ProductCard {...TURTLE} />);
  expect(screen.getByRole('status')).toBeEmptyDOMElement();
  await user.click(screen.getAllByRole('button')[index]);
  expect(store.getState().cart.productIds).toEqual(['turtle']);
  expectButtons('Green Turtle', 'Added to cart: Green Turtle');
  expect(screen.getByRole('status')).toHaveTextContent('Green Turtle added to cart');
});

test('adding the same piece twice keeps one in the cart', async () => {
  const { store, user } = renderWithProviders(<ProductCard {...TURTLE} />);
  await user.dblClick(screen.getAllByRole('button')[0]);
  expect(store.getState().cart.productIds).toEqual(['turtle']);
});

test('adding one product leaves the others alone', async () => {
  const { user } = renderWithProviders(
    <>
      <ProductCard {...TURTLE} />
      <ProductCard {...ELEPHANT} />
    </>,
  );
  await user.click(card('Green Turtle').getAllByRole('button')[0]);
  expectButtons('Elephant', 'Add to cart: Elephant');
});

describe('once the piece is in the cart', () => {
  test('its card links to the cart, or back to the catalog', async () => {
    const { user } = renderWithProviders(
      <>
        <ProductCard {...TURTLE} />
        <ProductCard {...ELEPHANT} />
      </>,
    );
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    await user.click(card('Green Turtle').getAllByRole('button')[0]);
    expect(card('Green Turtle').getByRole('link', { name: 'View cart' })).toHaveAttribute('href', '/cart');
    expect(card('Green Turtle').getByRole('link', { name: 'Keep shopping' })).toHaveAttribute('href', '/catalogs');
    expect(card('Elephant').queryByRole('link')).not.toBeInTheDocument();
  });

  test('has no accessibility violations', async () => {
    const { container } = renderWithProviders(<ProductCard {...TURTLE} />, {
      preloadedState: { cart: { productIds: ['turtle'] } },
    });
    await expectNoA11yViolations(container);
  });
});

test('has no accessibility violations', async () => {
  const { container } = renderWithProviders(<ProductCard {...TURTLE} />);
  await expectNoA11yViolations(container);
});

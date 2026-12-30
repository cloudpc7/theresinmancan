import { renderWithProviders, screen, within, expectNoA11yViolations } from '@test-utils';
import ProductCard from '../components/ProductCard.jsx';

const TURTLE = {
  id: 'turtle',
  name: 'Green Turtle',
  price: 100,
  description: 'A turquoise sphere.',
  link: '/catalogs/ocean/turtle',
  photo: '/turtle.webp',
  photoAlt: 'A green sea turtle on a round blue resin sphere',
};
const ELEPHANT = { ...TURTLE, id: 'elephant', name: 'Elephant', link: '/catalogs/garden/elephant', photoAlt: 'An elephant in front of crystals' };

const card = (name) => within(screen.getByRole('article', { name }));
// There is one button, which is always there: it doesn't wait for the mouse.
const button = (name) => card(name).getByRole('button');

test('names the card after its product and describes the photo', () => {
  renderWithProviders(<ProductCard {...TURTLE} />);
  expect(card('Green Turtle').getByRole('heading', { level: 3, name: 'Green Turtle' })).toBeInTheDocument();
  expect(card('Green Turtle').getByRole('img', { name: TURTLE.photoAlt })).toHaveAttribute('src', '/turtle.webp');
  expect(card('Green Turtle').getByText('A turquoise sphere.')).toBeInTheDocument();
});

test('shows the price', () => {
  renderWithProviders(<ProductCard {...TURTLE} />);
  expect(card('Green Turtle').getByText('$100')).toBeInTheDocument();
});

test('the title opens the details of the piece, and the link covers the photo too', () => {
  renderWithProviders(<ProductCard {...TURTLE} />);
  const link = within(card('Green Turtle').getByRole('heading')).getByRole('link', { name: 'Green Turtle' });
  expect(link).toHaveAttribute('href', '/catalogs/ocean/turtle');
  expect(link).toHaveClass('after:absolute', 'after:inset-0');
});

test('a piece that no collection has shows its name without a link', () => {
  renderWithProviders(<ProductCard {...TURTLE} link={null} />);
  expect(card('Green Turtle').getByRole('heading', { name: 'Green Turtle' })).toBeInTheDocument();
  expect(card('Green Turtle').queryByRole('link')).not.toBeInTheDocument();
});

test('a sold piece says so and has no button, but its details still open', () => {
  renderWithProviders(<ProductCard {...TURTLE} sold />);
  expect(card('Green Turtle').getByText('Sold')).toBeInTheDocument();
  expect(card('Green Turtle').queryByRole('button')).not.toBeInTheDocument();
  expect(card('Green Turtle').getByRole('link', { name: 'Green Turtle' })).toBeInTheDocument();
});

test('the button adds the product and announces it', async () => {
  const { store, user } = renderWithProviders(<ProductCard {...TURTLE} />);
  expect(screen.getByRole('status')).toBeEmptyDOMElement();
  expect(button('Green Turtle')).toHaveAccessibleName('Add to cart: Green Turtle');
  await user.click(button('Green Turtle'));
  expect(store.getState().cart.productIds).toEqual(['turtle']);
  expect(button('Green Turtle')).toHaveAccessibleName('Added to cart: Green Turtle');
  expect(screen.getByRole('status')).toHaveTextContent('Green Turtle added to cart');
});

test('adding the same piece twice keeps one in the cart', async () => {
  const { store, user } = renderWithProviders(<ProductCard {...TURTLE} />);
  await user.dblClick(button('Green Turtle'));
  expect(store.getState().cart.productIds).toEqual(['turtle']);
});

test('adding one product leaves the others alone', async () => {
  const { user } = renderWithProviders(
    <>
      <ProductCard {...TURTLE} />
      <ProductCard {...ELEPHANT} />
    </>,
  );
  await user.click(button('Green Turtle'));
  expect(button('Elephant')).toHaveAccessibleName('Add to cart: Elephant');
});

describe('once the piece is in the cart', () => {
  test('its card links to the cart, or back to the catalog', async () => {
    const { user } = renderWithProviders(
      <>
        <ProductCard {...TURTLE} />
        <ProductCard {...ELEPHANT} />
      </>,
    );
    expect(screen.queryByRole('link', { name: 'View cart' })).not.toBeInTheDocument();
    await user.click(button('Green Turtle'));
    expect(card('Green Turtle').getByRole('link', { name: 'View cart' })).toHaveAttribute('href', '/cart');
    expect(card('Green Turtle').getByRole('link', { name: 'Keep shopping' })).toHaveAttribute('href', '/catalogs');
    expect(card('Elephant').queryByRole('link', { name: 'View cart' })).not.toBeInTheDocument();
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

import { renderWithProviders, screen, within } from '@test-utils';
import CatalogHero from '../app/pages/catalogs/Hero.jsx';
import HomeHero from '../app/pages/home/Hero.jsx';

// The piece stands in front of the animal, so it comes after it. Like the design, it never blocks a click.
test.each([
  ['home', HomeHero, /jaguar/i, /resin pyramid with a black and gold cheetah face/i],
  ['catalog', CatalogHero, /tusks/i, /black elephant.*resin crystals/i],
])('the %s hero shows a resin piece in front of its animal', (_, Hero, animal, piece) => {
  renderWithProviders(<Hero />);
  const photos = within(screen.getByRole('region')).getAllByRole('img');
  expect(photos).toHaveLength(2);
  expect(photos[0]).toHaveAccessibleName(animal);
  expect(photos[1]).toHaveAccessibleName(piece);
  expect(photos[1].parentElement).toHaveClass('pointer-events-none');
});

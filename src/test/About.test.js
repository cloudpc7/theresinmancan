import { renderWithProviders, screen, within, expectNoA11yViolations } from '@test-utils';
import HomeAbout from '../app/pages/home/about.jsx';

const about = () =>
  within(screen.getByRole('region', { name: 'Welcome wonder, infinite potential, and eternity home!' }));

test('is a section named after its heading', () => {
  renderWithProviders(<HomeAbout />);
  expect(about().getByRole('heading', { level: 2 })).toBeInTheDocument();
});

test('introduces the maker', () => {
  renderWithProviders(<HomeAbout />);
  expect(about().getByText(/^About: Jose Antonio Covarrubias, the maker behind The Resin Man Can\./)).toBeInTheDocument();
});

test('says who is in the photo', () => {
  renderWithProviders(<HomeAbout />);
  expect(about().getByRole('img')).toHaveAccessibleName(/Jose Antonio Covarrubias/);
});

test('has no accessibility violations', async () => {
  const { container } = renderWithProviders(<HomeAbout />);
  await expectNoA11yViolations(container);
});

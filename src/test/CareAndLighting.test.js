import { renderWithProviders, screen, within, expectNoA11yViolations } from '@test-utils';
import CareAndLighting from '../app/pages/catalogs/CareAndLighting.jsx';
import CatalogPage from '../app/pages/catalogs/Page.jsx';

const TITLE = 'Care and lighting';
const section = () => within(screen.getByRole('region', { name: TITLE }));

test('is a section named after its heading, with a part for each half of it', () => {
  renderWithProviders(<CareAndLighting />);
  expect(section().getByRole('heading', { level: 2 })).toHaveTextContent(TITLE);
  expect(section().getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)).toEqual([
    'Which light it comes with',
    'How to look after it',
  ]);
});

test('shows a lit piece for each kind of light', () => {
  renderWithProviders(<CareAndLighting />);
  const lights = within(section().getByRole('list', { name: 'Which light it comes with' })).getAllByRole('listitem');
  expect(lights).toHaveLength(3);
  ['Warm', 'White', 'Color-changing'].forEach((name, index) => {
    expect(within(lights[index]).getByText(name)).toBeInTheDocument();
    expect(within(lights[index]).getByRole('img')).toHaveAccessibleName(/resin/);
  });
});

test('says where to find the light of a piece, and what to do when none is listed', () => {
  renderWithProviders(<CareAndLighting />);
  expect(section().getByText(/open a piece to see which light is included/i)).toHaveTextContent(/none is listed, ask/i);
});

test.each([
  ['Dust', /soft, dry cloth/],
  ['Fingerprints', /damp cloth.*mild soap.*Keep the light and its stand dry/],
  ['Sunlight', /out of direct sun/],
  ['Heat', /hot cups/],
  ['Cleaners', /alcohol.*scouring pads/],
])('%s has its own advice', (name, advice) => {
  renderWithProviders(<CareAndLighting />);
  expect(section().getByRole('definition', { name })).toHaveTextContent(advice);
});

test('sits between the collections and the custom pieces on the catalog page', () => {
  renderWithProviders(<CatalogPage />);
  const headings = screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent);
  expect(headings.slice(0, 3)).toEqual(['Shop by collection', TITLE, 'Have one made for you']);
});

test('has no accessibility violations', async () => {
  const { container } = renderWithProviders(<CareAndLighting />);
  await expectNoA11yViolations(container);
});

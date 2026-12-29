import { renderWithProviders, screen, within, expectNoA11yViolations } from '@test-utils';
import CustomPieces from '../app/pages/catalogs/CustomPieces.jsx';
import CatalogPage from '../app/pages/catalogs/Page.jsx';
import { getCustomLink } from '../utils/contact.js';

const TITLE = 'Have one made for you';
const section = () => within(screen.getByRole('region', { name: TITLE }));

// What the visitor's email app gets from a mailto: link.
const readEmail = (href) => {
  const { protocol, pathname, searchParams } = new URL(href);
  return { protocol, to: pathname, subject: searchParams.get('subject'), body: searchParams.get('body') };
};

test('is a section named after its heading', () => {
  renderWithProviders(<CustomPieces />);
  expect(section().getByRole('heading', { level: 2 })).toHaveTextContent(TITLE);
});

test('offers each shape, in the order the hero names them', () => {
  renderWithProviders(<CustomPieces />);
  const shapes = within(section().getByRole('list', { name: 'Shapes' })).getAllByRole('listitem');
  expect(shapes.map((shape) => within(shape).getByRole('link').textContent)).toEqual([
    'Ask for a pyramid',
    'Ask for a sphere',
    'Ask for a window',
    'Ask for a coaster',
  ]);
});

test('each shape shows an example, described in its own words', () => {
  renderWithProviders(<CustomPieces />);
  const photos = section().getAllByRole('img').map((photo) => photo.getAttribute('alt'));
  expect(photos).toHaveLength(4);
  expect(new Set(photos).size).toBe(4);
  photos.forEach((alt) => expect(alt).toMatch(/\S/));
});

test.each(['pyramid', 'sphere', 'window', 'coaster'])('asking for a %s starts an email about it, in the same tab', (shape) => {
  renderWithProviders(<CustomPieces />);
  const link = section().getByRole('link', { name: `Ask for a ${shape}` });
  expect(readEmail(link.href)).toEqual(
    expect.objectContaining({ protocol: 'mailto:', to: 'theresinmancan@gmail.com', subject: `A custom ${shape}` }),
  );
  expect(link).not.toHaveAttribute('target');
});

test('shows the address, for another shape or for people without an email app', () => {
  renderWithProviders(<CustomPieces />);
  const link = section().getByRole('link', { name: 'theresinmancan@gmail.com' });
  expect(readEmail(link.href).subject).toBe('A custom piece');
});

test('the email asks for what the maker needs to know, one question to a line', () => {
  const { body } = readEmail(getCustomLink('sphere'));
  // Email apps need both characters to start a new line.
  expect(body.split('\r\n')).toEqual([
    'I would like a custom sphere.',
    '',
    'What should be inside:',
    'Colors:',
    'Size:',
    'With a light (yes or no):',
    'Needed by:',
    '',
  ]);
});

test('comes after the collections on the catalog page', () => {
  renderWithProviders(<CatalogPage />);
  const headings = screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent);
  expect(headings.indexOf(TITLE)).toBeGreaterThan(headings.indexOf('Shop by collection'));
});

test('has no accessibility violations', async () => {
  const { container } = renderWithProviders(<CustomPieces />);
  await expectNoA11yViolations(container);
});

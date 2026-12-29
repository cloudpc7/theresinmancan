import { renderWithProviders, screen, within, expectNoA11yViolations } from '@test-utils';
import HomeContact from '../app/pages/home/contact.jsx';

const contact = () => within(screen.getByRole('region', { name: 'Contact and connect' }));

test('is a section named after its heading', () => {
  renderWithProviders(<HomeContact />);
  expect(contact().getByRole('heading', { level: 2 })).toHaveTextContent('Contact and connect');
});

test('the Instagram link opens the profile in a new tab and says so', () => {
  renderWithProviders(<HomeContact />);
  const link = contact().getByRole('link', { name: 'Instagram @theresinmancan (opens in a new tab)' });
  expect(link).toHaveAttribute('href', 'https://www.instagram.com/theresinmancan');
  expect(link).toHaveAttribute('target', '_blank');
  expect(link).toHaveAttribute('rel', 'noreferrer');
});

test('the email link starts an email without opening a tab', () => {
  renderWithProviders(<HomeContact />);
  const link = contact().getByRole('link', { name: 'Email theresinmancan@gmail.com' });
  expect(link).toHaveAttribute('href', 'mailto:theresinmancan@gmail.com');
  expect(link).not.toHaveAttribute('target');
});

test('describes the photo', () => {
  renderWithProviders(<HomeContact />);
  expect(contact().getByRole('img')).toHaveAccessibleName(/heart.*seashells/);
});

test('has no accessibility violations', async () => {
  const { container } = renderWithProviders(<HomeContact />);
  await expectNoA11yViolations(container);
});

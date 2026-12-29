import { renderWithProviders, screen, fireEvent, expectNoA11yViolations } from '@test-utils';
import Avatar from '../components/Avatar.jsx';

const NAME = 'Paul Cloud';
const SRC = '/paul.png';

test('shows initials when there is no image', () => {
  renderWithProviders(<Avatar name={NAME} />);
  expect(screen.getByRole('img', { name: NAME })).toBeInTheDocument();
  expect(screen.getByText('PC')).toBeInTheDocument();
});

test('renders the image with the name as alt text', () => {
  renderWithProviders(<Avatar name={NAME} src={SRC} />);
  expect(screen.getByRole('img', { name: NAME })).toHaveAttribute('src', SRC);
});

test('uses a custom alt when provided', () => {
  renderWithProviders(<Avatar name={NAME} src={SRC} alt="Profile photo" />);
  expect(screen.getByRole('img', { name: 'Profile photo' })).toBeInTheDocument();
});

test('falls back to initials when the image fails to load', () => {
  renderWithProviders(<Avatar name={NAME} src={SRC} />);
  fireEvent.error(screen.getByRole('img', { name: NAME }));
  expect(screen.getByText('PC')).toBeInTheDocument();
});

test('limits initials to two letters', () => {
  renderWithProviders(<Avatar name="Ada Byron King Lovelace" />);
  expect(screen.getByText('AB')).toBeInTheDocument();
});

test('has no accessibility violations', async () => {
  const { container } = renderWithProviders(<Avatar name={NAME} />);
  await expectNoA11yViolations(container);
});
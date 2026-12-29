import { renderWithProviders, screen, expectNoA11yViolations } from '@test-utils';
import Hero from '../components/Hero.jsx';

const TITLE = 'Build faster';

test('renders the title as the h1 and labels its region', () => {
  renderWithProviders(<Hero title={TITLE} />);
  expect(screen.getByRole('heading', { level: 1, name: TITLE })).toBeInTheDocument();
  expect(screen.getByRole('region', { name: TITLE })).toBeInTheDocument();
});

test('renders the subtitle, actions and media when given', () => {
  renderWithProviders(
    <Hero
      title={TITLE}
      subtitle="Ship in a week"
      actions={<button type="button">Get started</button>}
      media={<img src="/hero.png" alt="Product screenshot" />}
    />,
  );
  expect(screen.getByText('Ship in a week')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Get started' })).toBeInTheDocument();
  expect(screen.getByRole('img', { name: 'Product screenshot' })).toBeInTheDocument();
});

test('omits optional parts when not provided', () => {
  renderWithProviders(<Hero title={TITLE} />);
  expect(screen.queryByRole('button')).not.toBeInTheDocument();
  expect(screen.queryByRole('img')).not.toBeInTheDocument();
});

test('has no accessibility violations', async () => {
  const { container } = renderWithProviders(<Hero title={TITLE} subtitle="Subtitle" />);
  await expectNoA11yViolations(container);
});
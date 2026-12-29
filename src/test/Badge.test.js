import { renderWithProviders, screen, expectNoA11yViolations } from '@test-utils';
import Badge from '../components/Badge.jsx';

test('renders its content', () => {
  renderWithProviders(<Badge>New</Badge>);
  expect(screen.getByText('New')).toBeInTheDocument();
});

test('applies the variant class', () => {
  renderWithProviders(<Badge variant="success">Paid</Badge>);
  expect(screen.getByText('Paid')).toHaveClass('badge--success');
});

test('adds screen reader context with srLabel', () => {
  renderWithProviders(<Badge srLabel="unread messages">3</Badge>);
  expect(screen.getByText('unread messages')).toHaveClass('sr-only');
});

test('renders a count of zero', () => {
  renderWithProviders(<Badge>{0}</Badge>);
  expect(screen.getByText('0')).toBeInTheDocument();
});

test('has no accessibility violations', async () => {
  const { container } = renderWithProviders(<Badge srLabel="items">3</Badge>);
  await expectNoA11yViolations(container);
});
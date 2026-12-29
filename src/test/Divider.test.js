import { renderWithProviders, screen, expectNoA11yViolations } from '@test-utils';
import Divider from '../components/Divider.jsx';

test('is decorative by default and not exposed as a separator', () => {
  const { container } = renderWithProviders(<Divider />);
  expect(container.firstChild).toHaveAttribute('role', 'presentation');
  expect(screen.queryByRole('separator')).not.toBeInTheDocument();
});

test('is exposed as a separator when not decorative', () => {
  renderWithProviders(<Divider decorative={false} />);
  expect(screen.getByRole('separator')).toBeInTheDocument();
});

test('sets aria-orientation for a meaningful vertical divider', () => {
  renderWithProviders(<Divider decorative={false} orientation="vertical" />);
  expect(screen.getByRole('separator')).toHaveAttribute('aria-orientation', 'vertical');
});

test('applies the orientation class', () => {
  const { container } = renderWithProviders(<Divider orientation="vertical" />);
  expect(container.firstChild).toHaveClass('divider--vertical');
});

test('has no accessibility violations', async () => {
  const { container } = renderWithProviders(<Divider decorative={false} />);
  await expectNoA11yViolations(container);
});
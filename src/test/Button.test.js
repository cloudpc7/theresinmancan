import { renderWithProviders, screen, expectNoA11yViolations } from '@test-utils';
import Button from '../components/Button.jsx';

const LABEL = 'Save';

test('renders its label and defaults to type="button"', () => {
  renderWithProviders(<Button>{LABEL}</Button>);
  expect(screen.getByRole('button', { name: LABEL })).toHaveAttribute('type', 'button');
});

test('calls onClick once', async () => {
  const onClick = jest.fn();
  const { user } = renderWithProviders(<Button onClick={onClick}>{LABEL}</Button>);
  await user.click(screen.getByRole('button', { name: LABEL }));
  expect(onClick).toHaveBeenCalledTimes(1);
});

test('does not call onClick when disabled', async () => {
  const onClick = jest.fn();
  const { user } = renderWithProviders(<Button disabled onClick={onClick}>{LABEL}</Button>);
  await user.click(screen.getByRole('button', { name: LABEL }));
  expect(onClick).not.toHaveBeenCalled();
});

test('loading disables the button and sets aria-busy', () => {
  renderWithProviders(<Button loading>{LABEL}</Button>);
  const button = screen.getByRole('button', { name: LABEL });
  expect(button).toBeDisabled();
  expect(button).toHaveAttribute('aria-busy', 'true');
});

test('applies the variant class', () => {
  renderWithProviders(<Button variant="danger">{LABEL}</Button>);
  expect(screen.getByRole('button')).toHaveClass('btn--danger');
});

test('becomes a link when it goes to another page', () => {
  renderWithProviders(<Button to="/catalogs">{LABEL}</Button>);
  expect(screen.getByRole('link', { name: LABEL })).toHaveAttribute('href', '/catalogs');
  expect(screen.queryByRole('button')).not.toBeInTheDocument();
});

test('has no accessibility violations', async () => {
  const { container } = renderWithProviders(<Button>{LABEL}</Button>);
  await expectNoA11yViolations(container);
});
import { renderWithProviders, screen, expectNoA11yViolations } from '@test-utils';
import Input from '../components/Input.jsx';

const LABEL = 'Email';

test('links the label to the input', () => {
  renderWithProviders(<Input label={LABEL} />);
  expect(screen.getByRole('textbox', { name: /email/i })).toBeInTheDocument();
});

test('accepts typing', async () => {
  const { user } = renderWithProviders(<Input label={LABEL} />);
  const input = screen.getByRole('textbox', { name: /email/i });
  await user.type(input, 'me@example.com');
  expect(input).toHaveValue('me@example.com');
});

test('describes the input with its hint', () => {
  renderWithProviders(<Input label={LABEL} hint="We never share it" />);
  expect(screen.getByRole('textbox')).toHaveAccessibleDescription('We never share it');
});

test('marks the input invalid and announces the error', () => {
  renderWithProviders(<Input label={LABEL} error="Enter a valid email" />);
  expect(screen.getByRole('textbox')).toBeInvalid();
  expect(screen.getByRole('textbox')).toHaveAccessibleDescription('Enter a valid email');
  expect(screen.getByRole('alert')).toHaveTextContent('Enter a valid email');
});

test('marks required inputs', () => {
  renderWithProviders(<Input label={LABEL} required />);
  expect(screen.getByRole('textbox')).toBeRequired();
});

test('passes the type through', () => {
  renderWithProviders(<Input label={LABEL} type="email" />);
  expect(screen.getByRole('textbox')).toHaveAttribute('type', 'email');
});

test('has no accessibility violations', async () => {
  const { container } = renderWithProviders(
    <Input label={LABEL} hint="Hint text" error="Error text" required />,
  );
  await expectNoA11yViolations(container);
});
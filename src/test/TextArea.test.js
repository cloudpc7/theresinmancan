import { renderWithProviders, screen, expectNoA11yViolations } from '@test-utils';
import TextArea from '../components/TextArea.jsx';

const LABEL = 'Message';

test('links the label to the textarea', () => {
  renderWithProviders(<TextArea label={LABEL} />);
  expect(screen.getByRole('textbox', { name: /message/i })).toBeInTheDocument();
});

test('accepts typing', async () => {
  const { user } = renderWithProviders(<TextArea label={LABEL} />);
  const field = screen.getByRole('textbox');
  await user.type(field, 'Hello there');
  expect(field).toHaveValue('Hello there');
});

test('defaults to four rows and respects the rows prop', () => {
  const { rerender } = renderWithProviders(<TextArea label={LABEL} />);
  expect(screen.getByRole('textbox')).toHaveAttribute('rows', '4');
  rerender(<TextArea label={LABEL} rows={8} />);
  expect(screen.getByRole('textbox')).toHaveAttribute('rows', '8');
});

test('marks the field invalid and announces the error', () => {
  renderWithProviders(<TextArea label={LABEL} error="Message is too short" />);
  expect(screen.getByRole('textbox')).toBeInvalid();
  expect(screen.getByRole('alert')).toHaveTextContent('Message is too short');
});

test('has no accessibility violations', async () => {
  const { container } = renderWithProviders(<TextArea label={LABEL} hint="Be specific" />);
  await expectNoA11yViolations(container);
});
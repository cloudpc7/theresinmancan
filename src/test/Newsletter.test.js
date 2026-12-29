import { renderWithProviders, screen, within, expectNoA11yViolations } from '@test-utils';
import Newsletter from '../components/Newsletter.jsx';

const form = () => within(screen.getByRole('form', { name: 'Be the first to know' }));
const field = () => form().getByRole('textbox', { name: 'Email address' });
const subscribe = () => form().getByRole('button', { name: 'Subscribe' });
let open;

beforeEach(() => {
  open = jest.spyOn(window, 'open').mockReturnValue(null);
});
afterEach(() => open.mockRestore());

test('the field lets the browser fill in the address', () => {
  renderWithProviders(<Newsletter />);
  expect(field()).toHaveAttribute('type', 'email');
  expect(field()).toHaveAttribute('autocomplete', 'email');
});

test('starts an email that asks to join, and says what to do next', async () => {
  const { user } = renderWithProviders(<Newsletter />);
  expect(form().getByRole('status')).toBeEmptyDOMElement();
  await user.type(field(), 'ana+art@example.com');
  await user.click(subscribe());

  expect(open).toHaveBeenCalledTimes(1);
  const [address, target] = open.mock.calls[0];
  const email = new URL(address);
  expect(target).toBe('_self');
  expect(email.protocol + email.pathname).toBe('mailto:theresinmancan@gmail.com');
  expect(email.searchParams.get('subject')).toBe('Join the email list');
  expect(address).toContain(encodeURIComponent('ana+art@example.com'));
  expect(form().getByRole('status')).toHaveTextContent(/send it to join/i);
});

test.each(['', 'not an address'])('does nothing for "%s"', async (text) => {
  const { user } = renderWithProviders(<Newsletter />);
  if (text) await user.type(field(), text);
  await user.click(subscribe());
  expect(field()).toBeInvalid();
  expect(open).not.toHaveBeenCalled();
  expect(form().getByRole('status')).toBeEmptyDOMElement();
});

test('has no accessibility violations', async () => {
  const { container } = renderWithProviders(<Newsletter />);
  await expectNoA11yViolations(container);
});

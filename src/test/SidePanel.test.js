import { renderWithProviders, screen, fireEvent, expectNoA11yViolations } from '@test-utils';
import SidePanel from '../components/SidePanel.jsx';

const TITLE = 'Settings';

test('is closed when open is false', () => {
  const { container } = renderWithProviders(
    <SidePanel open={false} onClose={jest.fn()} title={TITLE}>Body</SidePanel>,
  );
  expect(container.querySelector('dialog')).not.toHaveAttribute('open');
});

test('opens as a dialog labelled by its title', () => {
  renderWithProviders(<SidePanel open onClose={jest.fn()} title={TITLE}>Body</SidePanel>);
  expect(screen.getByRole('dialog', { name: TITLE })).toBeInTheDocument();
  expect(screen.getByText('Body')).toBeInTheDocument();
});

test('closes when the close button is clicked', async () => {
  const onClose = jest.fn();
  const { user } = renderWithProviders(<SidePanel open onClose={onClose} title={TITLE}>Body</SidePanel>);
  await user.click(screen.getByRole('button', { name: 'Close' }));
  expect(onClose).toHaveBeenCalledTimes(1);
});

test('closes when the backdrop is clicked but not when the content is clicked', () => {
  const onClose = jest.fn();
  renderWithProviders(<SidePanel open onClose={onClose} title={TITLE}>Body</SidePanel>);
  fireEvent.click(screen.getByText('Body'));
  expect(onClose).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('dialog', { name: TITLE }));
  expect(onClose).toHaveBeenCalledTimes(1);
});

test('opens and closes when the open prop changes', () => {
  const { container, rerender } = renderWithProviders(
    <SidePanel open={false} onClose={jest.fn()} title={TITLE}>Body</SidePanel>,
  );
  const dialog = container.querySelector('dialog');
  rerender(<SidePanel open onClose={jest.fn()} title={TITLE}>Body</SidePanel>);
  expect(dialog).toHaveAttribute('open');
  rerender(<SidePanel open={false} onClose={jest.fn()} title={TITLE}>Body</SidePanel>);
  expect(dialog).not.toHaveAttribute('open');
});

test('reports when the browser closes it, for example with Escape', () => {
  const onClose = jest.fn();
  renderWithProviders(<SidePanel open onClose={onClose} title={TITLE}>Body</SidePanel>);
  const dialog = screen.getByRole('dialog', { name: TITLE });
  dialog.removeAttribute('open');
  fireEvent(dialog, new Event('close'));
  expect(onClose).toHaveBeenCalledTimes(1);
});

// The browser sends the close event a moment later, when the window may already be open again.
test('stays open when a late close event arrives after it opens again', () => {
  const onClose = jest.fn();
  const { rerender } = renderWithProviders(<SidePanel open onClose={onClose} title={TITLE}>Body</SidePanel>);
  rerender(<SidePanel open={false} onClose={onClose} title={TITLE}>Body</SidePanel>);
  rerender(<SidePanel open onClose={onClose} title={TITLE}>Body</SidePanel>);
  onClose.mockClear();
  fireEvent(screen.getByRole('dialog', { name: TITLE }), new Event('close'));
  expect(onClose).not.toHaveBeenCalled();
});

test('shows a subtitle and a footer when given', () => {
  renderWithProviders(
    <SidePanel open onClose={jest.fn()} title={TITLE} subtitle="3 available" footer={<a href="/shop">Shop</a>}>Body</SidePanel>,
  );
  expect(screen.getByText('3 available')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Shop' })).toBeInTheDocument();
});

test('has no accessibility violations when open', async () => {
  const { container } = renderWithProviders(<SidePanel open onClose={jest.fn()} title={TITLE}>Body</SidePanel>);
  await expectNoA11yViolations(container);
});
test('tells the page how wide its scroll bar is, so nothing moves when that goes away', () => {
  jest.spyOn(document.documentElement, 'clientWidth', 'get').mockReturnValue(window.innerWidth - 15);
  renderWithProviders(<SidePanel open onClose={jest.fn()} title={TITLE}>Body</SidePanel>);
  expect(document.documentElement.style.getPropertyValue('--scrollbar-width')).toBe('15px');
  jest.restoreAllMocks();
});

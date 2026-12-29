import { renderWithProviders, screen, expectNoA11yViolations } from '@test-utils';
import Icon from '../components/Icon.jsx';

const PATH = <path d="M0 0h24v24H0z" />;

test('is hidden from assistive tech when there is no label', () => {
  const { container } = renderWithProviders(<Icon>{PATH}</Icon>);
  const svg = container.querySelector('svg');
  expect(svg).toHaveAttribute('aria-hidden', 'true');
  expect(svg).not.toHaveAttribute('role');
});

test('is exposed as an image when labelled', () => {
  renderWithProviders(<Icon label="Settings">{PATH}</Icon>);
  expect(screen.getByRole('img', { name: 'Settings' })).toBeInTheDocument();
});

test('applies the size', () => {
  const { container } = renderWithProviders(<Icon size={32}>{PATH}</Icon>);
  expect(container.querySelector('svg')).toHaveAttribute('width', '32');
});

test('is not focusable', () => {
  const { container } = renderWithProviders(<Icon>{PATH}</Icon>);
  expect(container.querySelector('svg')).toHaveAttribute('focusable', 'false');
});

test('has no accessibility violations', async () => {
  const { container } = renderWithProviders(<Icon label="Settings">{PATH}</Icon>);
  await expectNoA11yViolations(container);
});
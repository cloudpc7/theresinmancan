import { renderWithProviders, screen, within, expectNoA11yViolations } from '@test-utils';
import Filter from '../components/Filter.jsx';

const OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'sea', label: 'Ocean' },
];

test('is a named group that says which option is on', () => {
  renderWithProviders(<Filter label="Filter pieces" options={OPTIONS} value="sea" onChange={jest.fn()} />);
  const group = within(screen.getByRole('group', { name: 'Filter pieces' }));
  expect(group.getByRole('button', { name: 'Ocean' })).toHaveAttribute('aria-pressed', 'true');
  expect(group.getByRole('button', { name: 'All' })).toHaveAttribute('aria-pressed', 'false');
});

test('reports the option that was chosen', async () => {
  const onChange = jest.fn();
  const { user } = renderWithProviders(
    <Filter label="Filter pieces" options={OPTIONS} value="all" onChange={onChange} />,
  );
  await user.click(screen.getByRole('button', { name: 'Ocean' }));
  expect(onChange).toHaveBeenCalledWith('sea');
});

test('has no accessibility violations', async () => {
  const { container } = renderWithProviders(
    <Filter label="Filter pieces" options={OPTIONS} value="all" onChange={jest.fn()} />,
  );
  await expectNoA11yViolations(container);
});

import { useState } from 'react';
import { renderWithProviders, screen, expectNoA11yViolations } from '@test-utils';
import Combobox from '../components/Combobox.jsx';

function Fruit() {
  const [value, setValue] = useState('');
  return (
    <>
      <Combobox
        label="Search fruit"
        allLabel="Show all fruit"
        options={['Apple', 'Green apple', 'Plum']}
        value={value}
        onChange={setValue}
      />
      <button type="button">After</button>
    </>
  );
}

const field = () => screen.getByRole('combobox', { name: 'Search fruit' });
const options = () => screen.queryAllByRole('option').map((option) => option.textContent);
const active = () => document.getElementById(field().getAttribute('aria-activedescendant') ?? '')?.textContent;
const expectClosed = () => {
  expect(field()).toHaveAttribute('aria-expanded', 'false');
  expect(options()).toEqual([]);
};

test('is closed until it is clicked', async () => {
  const { user } = renderWithProviders(<Fruit />);
  expectClosed();
  await user.click(field());
  expect(field()).toHaveAttribute('aria-expanded', 'true');
  expect(options()).toEqual(['Show all fruit', 'Apple', 'Green apple', 'Plum']);
});

test('typing opens it with only the suggestions that match', async () => {
  const { user } = renderWithProviders(<Fruit />);
  await user.tab();
  expectClosed();
  await user.keyboard('app');
  expect(options()).toEqual(['Show all fruit', 'Apple', 'Green apple']);
});

test('clicking a suggestion fills the field, closes the list and keeps the focus', async () => {
  const { user } = renderWithProviders(<Fruit />);
  await user.click(field());
  await user.click(screen.getByRole('option', { name: 'Plum' }));
  expect(field()).toHaveValue('Plum');
  expect(field()).toHaveFocus();
  expectClosed();
});

test('works with the arrow keys and Enter', async () => {
  const { user } = renderWithProviders(<Fruit />);
  await user.tab();
  await user.keyboard('{ArrowDown}');
  expect(active()).toBe('Show all fruit');
  await user.keyboard('{ArrowDown}{ArrowDown}');
  expect(active()).toBe('Green apple');
  expect(screen.getByRole('option', { selected: true })).toHaveTextContent('Green apple');
  await user.keyboard('{ArrowUp}{Enter}');
  expect(field()).toHaveValue('Apple');
  expectClosed();
});

test('the arrow keys go around both ends', async () => {
  const { user } = renderWithProviders(<Fruit />);
  await user.tab();
  await user.keyboard('{ArrowUp}');
  expect(active()).toBe('Plum');
  await user.keyboard('{ArrowDown}');
  expect(active()).toBe('Show all fruit');
});

test('Enter keeps the typed text when no suggestion is chosen', async () => {
  const { user } = renderWithProviders(<Fruit />);
  await user.type(field(), 'app{Enter}');
  expect(field()).toHaveValue('app');
  expectClosed();
});

test('Escape closes the list first, then clears the field', async () => {
  const { user } = renderWithProviders(<Fruit />);
  await user.type(field(), 'app{Escape}');
  expectClosed();
  expect(field()).toHaveValue('app');
  await user.keyboard('{Escape}');
  expect(field()).toHaveValue('');
});

test('the first suggestion and the clear button empty the field', async () => {
  const { user } = renderWithProviders(<Fruit />);
  expect(screen.queryByRole('button', { name: 'Clear search' })).not.toBeInTheDocument();
  await user.type(field(), 'plum');
  await user.click(screen.getByRole('option', { name: 'Show all fruit' }));
  expect(field()).toHaveValue('');
  await user.type(field(), 'plum');
  await user.click(screen.getByRole('button', { name: 'Clear search' }));
  expect(field()).toHaveValue('');
  expect(field()).toHaveFocus();
});

test('closes when the focus moves on', async () => {
  const { user } = renderWithProviders(<Fruit />);
  await user.click(field());
  await user.click(screen.getByRole('button', { name: 'After' }));
  expectClosed();
});

test('has no accessibility violations, closed or open', async () => {
  const { container, user } = renderWithProviders(<Fruit />);
  await expectNoA11yViolations(container);
  await user.type(field(), 'app{ArrowDown}');
  await expectNoA11yViolations(container);
});

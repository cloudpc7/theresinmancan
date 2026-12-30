import { faHouse } from '@fortawesome/free-solid-svg-icons';
import { renderWithProviders, screen, expectNoA11yViolations } from '@test-utils';
import { IconLabel } from '../utils/IconLabel.jsx';

test('is read as its text only, because the icon is decoration', async () => {
  const { container } = renderWithProviders(
    <button type="button">
      <IconLabel icon={faHouse} label="Home" />
    </button>,
  );
  expect(screen.getByRole('button')).toHaveAccessibleName('Home');
  expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  await expectNoA11yViolations(container);
});

test('only the link to the page you are on has a gold underline', () => {
  renderWithProviders(<IconLabel icon={faHouse} label="Home" />);
  expect(screen.getByText('Home')).toHaveClass('decoration-transparent', 'group-aria-[current=page]:decoration-gold-400');
  expect(screen.getByText('Home')).not.toHaveClass('decoration-gold-400');
});

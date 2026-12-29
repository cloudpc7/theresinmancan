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

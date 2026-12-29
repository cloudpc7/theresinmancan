import { faEnvelope, faHouse } from '@fortawesome/free-solid-svg-icons';
import { renderWithProviders, expectNoA11yViolations } from '@test-utils';
import FontAwesomeIcon from '../components/FontAwesomeIcon.jsx';

const renderIcon = (props) => {
  const { container, ...rest } = renderWithProviders(<FontAwesomeIcon icon={faHouse} {...props} />);
  return { container, svg: container.querySelector('svg'), ...rest };
};

test.each([['house', faHouse], ['envelope', faEnvelope]])('draws the %s icon in its own proportions, in the color of the text', (_, icon) => {
  const { svg } = renderIcon({ icon });
  const [width, height, , , shape] = icon.icon;
  expect(svg).toHaveAttribute('viewBox', `0 0 ${width} ${height}`);
  expect(svg.querySelector('path')).toHaveAttribute('d', shape);
  expect(svg).toHaveAttribute('fill', 'currentColor');
});

test('is hidden from screen readers and skipped by the keyboard, because the text beside it says the same', async () => {
  const { container, svg } = renderIcon();
  expect(svg).toHaveAttribute('aria-hidden', 'true');
  expect(svg).not.toHaveAttribute('role');
  expect(svg).toHaveAttribute('focusable', 'false');
  await expectNoA11yViolations(container);
});

test('is as tall as the text, and as wide as the others or as its own shape', () => {
  expect(renderIcon().svg).toHaveClass('h-[1em]', 'w-[1.25em]');
  const own = renderIcon({ widthAuto: true }).svg;
  expect(own).toHaveClass('h-[1em]', 'w-auto');
  expect(own).not.toHaveClass('w-[1.25em]');
});

test('takes the classes of the place it is in', () => {
  expect(renderIcon({ className: 'text-gold-400' }).svg).toHaveClass('text-gold-400');
});

// With both on it, browsers treat the drawing as that shape, and squeeze the wide icons into a square.
test.each(['width', 'height'])('leaves its %s to the classes, so a wide icon is not squeezed', (name) => {
  expect(renderIcon({ widthAuto: true }).svg).not.toHaveAttribute(name);
});

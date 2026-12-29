// src/components/Icon.jsx
import { classNames } from '../utils/classNames.js';

const DEFAULT_SIZE = 24;

// Pass children as the svg paths. No label means decorative (hidden from screen readers).
// Icon-only buttons should put the label on the Button (aria-label), not the Icon.
export default function Icon({ label, size = DEFAULT_SIZE, viewBox = '0 0 24 24', className, children }) {
  const decorative = !label;
  return (
    <svg
      className={classNames('icon', className)}
      width={size}
      height={size}
      viewBox={viewBox}
      fill="currentColor"
      focusable="false"
      aria-hidden={decorative || undefined}
      role={decorative ? undefined : 'img'}
      aria-label={label}
    >
      {children}
    </svg>
  );
}
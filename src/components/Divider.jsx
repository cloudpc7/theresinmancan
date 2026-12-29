// src/components/Divider.jsx
import { classNames } from '../utils/classNames.js';

const ORIENTATION = { horizontal: 'horizontal', vertical: 'vertical' };

// decorative dividers are hidden from assistive tech; meaningful ones are announced as separators.
export default function Divider({ orientation = ORIENTATION.horizontal, decorative = true, className }) {
  const vertical = orientation === ORIENTATION.vertical;
  return (
    <div
      className={classNames('divider', `divider--${orientation}`, className)}
      role={decorative ? 'presentation' : 'separator'}
      aria-orientation={!decorative && vertical ? ORIENTATION.vertical : undefined}
    />
  );
}
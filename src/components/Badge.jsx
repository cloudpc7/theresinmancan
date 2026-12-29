// src/components/Badge.jsx
import { classNames } from '../utils/classNames.js';

const VARIANT = { neutral: 'badge--neutral', success: 'badge--success', warning: 'badge--warning', danger: 'badge--danger', info: 'badge--info' };
const DEFAULT_VARIANT = 'neutral';

// srLabel adds context for screen readers, e.g. children "3" and srLabel "unread messages".
export default function Badge({ variant = DEFAULT_VARIANT, srLabel, className, children }) {
  return (
    <span className={classNames('badge', VARIANT[variant], className)}>
      {children}
      {srLabel && <span className="sr-only"> {srLabel}</span>}
    </span>
  );
}
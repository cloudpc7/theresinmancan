// src/components/Button.jsx
import { Link } from 'react-router';
import { classNames } from '../utils/classNames.js';

const VARIANT = {
  primary: 'btn--primary',
  onDark: 'btn--on-dark',
  secondary: 'btn--secondary',
  ghost: 'btn--ghost',
  danger: 'btn--danger',
};
const SIZE = { sm: 'btn--sm', md: 'btn--md', lg: 'btn--lg' };
const DEFAULT_VARIANT = 'primary';
const DEFAULT_SIZE = 'md';
const DEFAULT_TYPE = 'button';

// Give it "to" when it goes to another page: it becomes a link that looks like a button.
// Use the primary variant on light sections and onDark on dark teal ones. The small secondary one is for buttons inside a list.
export default function Button({
  variant = DEFAULT_VARIANT, size = DEFAULT_SIZE, type = DEFAULT_TYPE, to,
  loading = false, disabled = false, className, children, ref, ...rest
}) {
  const Tag = to ? Link : 'button';
  const tagProps = to ? { to } : { type, disabled: disabled || loading, 'aria-busy': loading || undefined };

  return (
    <Tag
      ref={ref}
      className={classNames(
        'btn inline-flex items-center justify-center font-body text-label transition-colors',
        size === 'sm' ? 'rounded-small px-3 py-1' : 'rounded-button px-6 py-3',
        'focus-visible:outline-3 focus-visible:outline-primary-600 disabled:bg-neutral-border disabled:text-primary-800',
        variant === 'primary' && 'bg-primary-700 text-neutral-background hover:bg-primary-800',
        variant === 'onDark' && 'bg-gold-400 text-primary-950 hover:bg-gold-300',
        variant === 'secondary' && 'border-[1.5px] border-primary-700 bg-white text-primary-700 hover:bg-primary-700 hover:text-white',
        VARIANT[variant],
        SIZE[size],
        loading && 'btn--loading',
        className,
      )}
      {...tagProps}
      {...rest}
    >
      {children}
    </Tag>
  );
}

import { classNames } from '../utils/classNames.js';

// Says whether a piece can still be bought: gold when it can, gray when it is sold.
export default function PieceStatus({ sold, className }) {
  return (
    <p className={classNames('rounded-full px-3 py-1 text-body-sm text-primary-950', sold ? 'bg-neutral-border' : 'bg-gold-100', className)}>
      {sold ? 'Sold' : 'Available'}
    </p>
  );
}

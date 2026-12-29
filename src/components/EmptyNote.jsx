import { classNames } from '../utils/classNames.js';

// Shown in place of something that isn't there, such as the pieces of an empty cart. children: what to do next.
// Leave the title out when the children have a heading of their own.
export default function EmptyNote({ title, className, children }) {
  return (
    <div className={classNames('flex flex-col items-center gap-3 rounded-card bg-primary-50 px-6 py-8 text-center', className)}>
      {title && <p className="font-display text-h3 text-primary-950">{title}</p>}
      {children}
    </div>
  );
}

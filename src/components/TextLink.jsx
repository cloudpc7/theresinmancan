import { classNames } from '../utils/classNames.js';

// A text link with a gold underline. as: the element or link component to use, such as "button".
// cover makes the whole card around it clickable: the card needs "relative" to be covered, and "group" so that the
// link darkens with it.
export default function TextLink({ as: Tag = 'a', cover = false, className, ...props }) {
  return (
    <Tag
      {...props}
      className={classNames(
        'border-b-3 border-gold-400 py-1 text-label text-primary-700 transition-colors focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-primary-600',
        cover
          ? 'after:absolute after:inset-0 after:rounded-panel lit:border-primary-700 lit:text-primary-950'
          : 'hover:border-primary-700 hover:text-primary-950',
        className,
      )}
    />
  );
}

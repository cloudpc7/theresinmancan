import CountBadge from '../components/CountBadge.jsx';
import FontAwesomeIcon from '../components/FontAwesomeIcon.jsx';
import { classNames } from './classNames.js';

// An icon beside a label, for a link or button with the "group" class. The label is underlined in teal on hover, and in
// gold in the link to the page you are on. count: a number to show on the icon.
export function IconLabel({ icon, label, count }) {
  return (
    <>
      <span
        className={classNames(
          'relative flex size-7 items-center justify-center text-[1.375rem] md:size-auto md:text-base [&_svg]:max-w-5.5',
          count > 0 && 'md:mr-2', // room for the number, so it doesn't touch the label
        )}
      >
        <FontAwesomeIcon icon={icon} widthAuto />
        <CountBadge count={count} />
      </span>
      <span className="text-xl underline decoration-transparent decoration-3 transition-colors group-hover:decoration-primary-700 group-aria-[current=page]:decoration-gold-400 underline-offset-6 [text-decoration-skip-ink:none] md:text-body">
        {label}
      </span>
    </>
  );
}

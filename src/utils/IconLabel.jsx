import FontAwesomeIcon from '../components/FontAwesomeIcon.jsx';

// An icon beside an underlined label. Add the "group" class to the link or button around it
// so the underline changes color on hover.
export function IconLabel({ icon, label }) {
  return (
    <>
      <span className="flex size-7 items-center justify-center text-[1.375rem] md:size-auto md:text-base [&_svg]:max-w-5.5">
        <FontAwesomeIcon icon={icon} widthAuto />
      </span>
      <span className="text-xl underline decoration-gold-400 decoration-3 transition-colors group-hover:decoration-primary-700 underline-offset-6 [text-decoration-skip-ink:none] md:text-body">
        {label}
      </span>
    </>
  );
}

import Icon from './Icon.jsx';

// The round button in the dark header of a window.
export default function CloseButton({ onClick }) {
  return (
    <button
      type="button"
      aria-label="Close"
      onClick={onClick}
      className="grid size-10 shrink-0 place-items-center rounded-full bg-white text-primary-950 transition-colors hover:bg-gold-300 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-primary-300"
    >
      <Icon size={14} viewBox="0 0 14 14">
        <path d="M2 2l10 10M12 2L2 12" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      </Icon>
    </button>
  );
}

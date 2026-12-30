// A small gold number on the corner of an icon, which needs "relative" around it. Nothing shows at zero.
// Screen readers skip it, so put the number in the name of the link or button too.
export default function CountBadge({ count }) {
  if (!count) return null;

  return (
    <span
      aria-hidden="true"
      className="absolute -top-2.5 -right-2.5 grid h-4.5 min-w-4.5 place-items-center rounded-full bg-gold-400 px-1 text-[0.75rem] leading-none font-semibold text-primary-950"
    >
      {count}
    </span>
  );
}

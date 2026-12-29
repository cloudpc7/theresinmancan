// A link to another site. It opens a new tab, and says so to screen readers.
export default function NewTabLink({ children, ...props }) {
  return (
    <a {...props} target="_blank" rel="noreferrer">
      {children}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

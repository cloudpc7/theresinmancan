// Home must match exactly. A link to a section of a page is never the "current page".
export const getLinkProps = (to) => ({
  to,
  end: to === '/',
  'aria-current': to.includes('#') ? 'false' : 'page',
});

// What the cart link is called, such as "Cart, 1 item".
export const getCartLabel = (label, count) => (count ? `${label}, ${count} ${count === 1 ? 'item' : 'items'}` : label);

// Shared props for a button that opens and closes a panel.
export const getToggleProps = ({ isOpen, panelId, onToggle }) => ({
  type: 'button',
  'aria-expanded': isOpen,
  'aria-controls': panelId,
  onClick: onToggle,
});

// Closes the open panel and puts focus back on the button that opened it.
export const closeAndRefocus = (onClose) => (event) => {
  event.currentTarget.closest('header').querySelector('[aria-expanded="true"]')?.focus();
  onClose();
};

// Runs when focus moves to something outside the element, by Tab or by a click.
export const onFocusLeave = (handler) => (event) => {
  if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) handler(event);
};

export const onEscape = (handler) => (event) => {
  if (event.key === 'Escape') handler(event);
};

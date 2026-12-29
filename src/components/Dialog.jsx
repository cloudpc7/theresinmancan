import { useEffect, useRef } from 'react';
import { classNames } from '../utils/classNames.js';

// The base of every window that opens over the page. className sets where it sits, its size and how it appears.
// Uses the native <dialog>: the browser traps focus, closes on Escape, and restores focus on close.
// Keep the content while it closes, so it doesn't go blank as it disappears. Name it with aria-labelledby.
export default function Dialog({ open, onClose, className, ...props }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      // The page's scroll bar goes away behind the window. global.css keeps this much space in its place.
      const page = document.documentElement;
      page.style.setProperty('--scrollbar-width', `${window.innerWidth - page.clientWidth}px`);
      dialog.showModal();
    }
    if (!open && dialog.open) dialog.close();
  }, [open]);

  // The browser reports a close a moment later. By then the window may be open again, so that report is ignored.
  const onDialogClose = () => {
    if (!dialogRef.current?.open) onClose();
  };

  const onBackdropClick = (event) => {
    if (event.target === dialogRef.current) onClose(); // click on the backdrop, not the content
  };

  return (
    <dialog
      {...props}
      ref={dialogRef}
      className={classNames(
        'flex-col overflow-clip bg-white font-body text-body text-black transition-discrete open:flex',
        'backdrop:opacity-0 backdrop:transition-[opacity,display,overlay] backdrop:transition-discrete backdrop:duration-300 open:backdrop:opacity-100 starting:open:backdrop:opacity-0',
        className,
      )}
      onClose={onDialogClose}
      onClick={onBackdropClick}
    />
  );
}

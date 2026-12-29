import { useId } from 'react';
import CloseButton from './CloseButton.jsx';
import Dialog from './Dialog.jsx';
import { classNames } from '../utils/classNames.js';

// A full-height panel that slides in from the right edge, over the page. It almost fills a phone's screen.
// People who turned animations off in their system get a quick fade instead of the slide.
export default function SidePanel({ open, onClose, title, subtitle, footer, children, className }) {
  const titleId = useId();

  return (
    <Dialog
      open={open}
      onClose={onClose}
      aria-labelledby={titleId}
      className={classNames(
        'fixed inset-y-0 right-0 left-auto h-dvh max-h-none w-[calc(100%-2.25rem)] max-w-none rounded-l-window shadow-side-panel backdrop:bg-primary-950/40 sm:w-130 min-[112.5rem]:w-150',
        'motion-safe:translate-x-[calc(100%+3rem)] motion-safe:transition-[translate,display,overlay] motion-safe:duration-450 motion-safe:ease-out motion-safe:open:translate-x-0 motion-safe:starting:open:translate-x-[calc(100%+3rem)]',
        'motion-reduce:opacity-0 motion-reduce:transition-[opacity,display,overlay] motion-reduce:duration-200 motion-reduce:open:opacity-100 motion-reduce:starting:open:opacity-0',
        className,
      )}
    >
      <div className="flex items-start gap-4 bg-primary-950 p-6">
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <h2 id={titleId} className="font-display text-h2 text-white">
            {title}
          </h2>
          {subtitle && <p className="text-body-sm text-gold-300">{subtitle}</p>}
        </div>
        <CloseButton onClick={onClose} />
      </div>
      <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto overscroll-contain px-5 py-3 sm:gap-3 sm:py-5">
        {children}
      </div>
      {footer && <div className="border-t border-primary-200 p-5">{footer}</div>}
    </Dialog>
  );
}

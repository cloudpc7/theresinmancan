// src/components/Card.jsx
import { useId } from 'react';
import { classNames } from '../utils/classNames.js';

const DEFAULT_HEADING_LEVEL = 3;

// media: a photo of a lit piece, which glows on the dark background.
// On desktops the photo is at most half the window's height (never under the design's 420px), so wide cards still fit on screen.
export default function Card({ title, headingLevel = DEFAULT_HEADING_LEVEL, media, footer, className, children }) {
  const Heading = `h${headingLevel}`;
  const titleId = useId();
  return (
    <article
      aria-labelledby={title ? titleId : undefined}
      className={classNames(
        'flex flex-col overflow-clip rounded-small border border-neutral-border bg-white font-body',
        className,
      )}
    >
      {media && <div className="relative h-90 bg-primary-950 md:aspect-[405/420] md:h-auto lg:max-h-[max(26.25rem,50svh)]">{media}</div>}
      <div className="flex flex-1 flex-col gap-2 p-5 lg:p-6">
        {title && <Heading id={titleId} className="font-display text-card text-primary-950 min-[112.5rem]:text-h3">{title}</Heading>}
        {children}
      </div>
      {footer && <div className="px-5 pb-5 lg:px-6 lg:pb-6">{footer}</div>}
    </article>
  );
}

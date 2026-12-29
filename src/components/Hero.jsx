// src/components/Hero.jsx
import { classNames } from '../utils/classNames.js';

// Below lg the photo sits above the text and fades into it.
// From lg the hero fills the screen under the navigation (7rem), up to the 912px in the design, or 1040px on very wide
// screens. The photo stays on the right, at most 9:5 so its subject is never cut off, and fades into the background.
// Its subject should fill its right half: the text always sits right beside that half, however wide the window is.
// Pass a className with background colors that match the photo's left edge.
// Set --copy-gap to change the space between the text and that half, and --copy-width for the widest the text can be.
// Use \n in the title or subtitle to start a new line.
export default function Hero({ title, subtitle, actions, media, className }) {
  return (
    <section
      className={classNames(
        'relative bg-primary-950 font-body lg:flex lg:h-[calc(100svh-7rem)] lg:max-h-[clamp(57rem,40vw,65rem)] lg:min-h-120 lg:items-center lg:pl-20',
        className,
      )}
      aria-labelledby="hero-title"
    >
      {media && (
        <div className="relative h-90 after:absolute after:inset-0 after:bg-linear-to-b after:from-primary-950/0 after:from-70% after:to-primary-950 md:h-120 lg:absolute lg:inset-y-0 lg:right-0 lg:aspect-9/5 lg:h-full lg:max-w-full lg:mask-l-from-75% lg:after:hidden">
          {media}
        </div>
      )}
      <div
        className={classNames(
          'relative flex flex-col gap-4 px-6 pt-2 pb-10 lg:max-w-[var(--copy-width,42vw)] lg:shrink-0 lg:gap-6 lg:p-0',
          media && 'lg:mr-[var(--copy-gap,8.5vw)] lg:ml-auto',
        )}
      >
        <h1 id="hero-title" className="font-display text-h1-mobile whitespace-pre-line text-neutral-background lg:text-h1 xl:text-[clamp(3.5rem,min(3.88vw,8svh),5.25rem)]/[1.143]">
          {title}
        </h1>
        {subtitle && <p className="max-w-120 text-body font-normal whitespace-pre-line text-neutral-cream lg:text-body-lg min-[112.5rem]:text-h3">{subtitle}</p>}
        {actions && <div className="pt-2">{actions}</div>}
      </div>
      {/* Holds the space of the photo's right half. */}
      {media && <div className="hidden lg:block lg:aspect-9/10 lg:h-full lg:max-w-[50vw] lg:min-w-0" />}
    </section>
  );
}

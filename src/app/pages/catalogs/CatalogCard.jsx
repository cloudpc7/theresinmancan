import { useId } from 'react';
import TextLink from '../../../components/TextLink.jsx';
import { classNames } from '../../../utils/classNames.js';
import { getCatalogStatus, isSoldOut } from '../../../utils/catalogs.js';
import { getCustomLink } from '../../../utils/contact.js';

// The whole card opens the collection. When everything in it is sold, it starts an email for a custom piece instead.
// Under the mouse, while pressed, and on keyboard focus ("lit"),
// only the photo lifts and the link darkens. The card itself stays still.
// --stage is the width of the dark square behind the photo. Everything else is sized and placed from it, so the card keeps
// the design's proportions on any screen. --shift is how far the photo sits up and in from the square.
// Phones: photo, then text. From sm they sit side by side, and a card is never taller than 60% of the window
// unless its text needs it. From 2xl there are two cards in a row, so each is about half that size.
export default function CatalogCard({ catalog, photoOnRight, onOpen }) {
  const { name, description, photo, photoAlt, pieces } = catalog;
  const titleId = useId();

  return (
    <article
      aria-labelledby={titleId}
      className={classNames(
        'group relative isolate flex flex-col pb-6 font-body [--shift:calc(var(--stage)*0.069)] [--stage:min((100vw-2.5rem)*0.8286,26rem)]',
        'sm:min-h-(--stage) sm:pb-0 sm:[--shift:calc(var(--stage)*0.0571)] sm:[--stage:32vw] lg:[--stage:min(29.167vw,60svh)] 2xl:h-full 2xl:[--stage:min(14.3vw,23rem)]',
        photoOnRight ? 'sm:flex-row-reverse' : 'sm:flex-row',
      )}
    >
      <div className="absolute inset-x-0 top-[calc(var(--stage)*0.5172)] bottom-0 -z-10 rounded-panel border border-primary-200 bg-white sm:inset-y-[calc(var(--stage)*0.0952)]" />

      <div
        className={classNames(
          'relative mx-[calc(var(--stage)*0.0552)] mt-[calc(var(--stage)*0.0966)] h-[calc(var(--stage)*0.9103)] w-(--stage) shrink-0',
          'sm:mx-[calc(var(--stage)*0.1143)] sm:mt-[calc(var(--stage)*0.0762)] sm:mb-[calc(var(--stage)*0.0381)] sm:h-auto',
          photoOnRight && 'self-end sm:self-auto',
        )}
      >
        <div className="absolute inset-0 rounded-panel bg-primary-950" />
        <img
          src={photo}
          alt={photoAlt}
          loading="lazy"
          className={classNames(
            'absolute inset-0 size-full -translate-y-(--shift) object-contain drop-shadow-photo transition-all duration-250 ease-[ease-out] motion-reduce:transition-none lit:-translate-y-[calc(var(--shift)+0.5rem)] lit:drop-shadow-photo-lg',
            photoOnRight ? '-translate-x-(--shift)' : 'translate-x-(--shift)',
          )}
        />
      </div>

      <div
        className={classNames(
          'flex min-w-0 flex-1 flex-col items-start gap-3 px-6 pt-6 sm:pt-[calc(var(--stage)*0.2286)] sm:pb-[calc(var(--stage)*0.0952+2rem)] lg:gap-4 2xl:justify-center 2xl:gap-3 2xl:py-[calc(var(--stage)*0.0952+1.5rem)]',
          photoOnRight
            ? 'sm:pr-[calc(var(--stage)*0.0762)] sm:pl-[calc(var(--stage)*0.1524)]'
            : 'sm:pr-[calc(var(--stage)*0.1524)] sm:pl-[calc(var(--stage)*0.0762)]',
        )}
      >
        <h3 id={titleId} className="font-display text-h3 text-primary-950 lg:text-h2 2xl:text-h3 min-[112.5rem]:text-h2">
          {name}
        </h3>
        <p className="rounded-full bg-gold-100 px-3 py-1 text-body-sm text-primary-950">
          {getCatalogStatus(pieces)}
        </p>
        <p className="text-body text-black lg:text-body-lg 2xl:text-body min-[112.5rem]:text-body-lg">{description}</p>
        {isSoldOut(pieces) ? (
          <TextLink cover aria-label={`Ask for one like this: ${name}`} href={getCustomLink(`piece like ${name}`)}>
            Ask for one like this
          </TextLink>
        ) : (
          <TextLink
            as="button"
            cover
            type="button"
            aria-haspopup="dialog"
            aria-label={`View collection: ${name}`}
            onClick={onOpen}
          >
            View collection
          </TextLink>
        )}
      </div>
    </article>
  );
}

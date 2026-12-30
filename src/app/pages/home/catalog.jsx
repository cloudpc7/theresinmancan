import { useRef, useState } from 'react';
import { Link } from 'react-router';
import Button from '../../../components/Button.jsx';
import Icon from '../../../components/Icon.jsx';
import { CAROUSEL_IDS } from '../../../constants/products.js';
import { useInventory } from '../../../hooks/useInventory.js';
import { getSlideOffset, getSwipeStep, wrapIndex } from '../../../utils/carousel.js';
import { classNames } from '../../../utils/classNames.js';
import { BUILT_IN_INVENTORY, getCatalogLink, pickProducts } from '../../../utils/inventory.js';

const COUNT = CAROUSEL_IDS.length;

// It needs every sculpture to go around, so when one is gone it shows the ones the site was built with.
const getSculptures = (products) => {
  const sculptures = pickProducts(products, CAROUSEL_IDS).filter(({ photo }) => photo);
  return sculptures.length === COUNT ? sculptures : pickProducts(BUILT_IN_INVENTORY.products, CAROUSEL_IDS);
};

function ArrowButton({ label, path, className, onClick }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={classNames(
        'grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border-2 border-gold-400 text-gold-400 transition-colors',
        'hover:bg-gold-400 hover:text-primary-950 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-primary-300',
        'md:absolute md:top-[calc(var(--slide)*0.5454)] md:size-14 md:-translate-y-1/2',
        className,
      )}
    >
      <Icon size={20} viewBox="0 0 20 20">
        <path d={path} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      </Icon>
    </button>
  );
}

// --slide is the width of the middle sculpture. Everything around it is sized and placed from it, so the arrows and side
// sculptures keep the design's spacing on any screen. From md it also leaves room for the arrows on tablets, and is
// limited by the window's height (--pad is the space above and below) so the whole section fits.
// From 1800px (112.5rem) wide, the text grows too.
export default function HomeCatalog() {
  const { products, catalogs } = useInventory();
  const sculptures = getSculptures(products);
  const [current, setCurrent] = useState(0);
  const touchStart = useRef(null);
  const move = (step) => setCurrent((index) => wrapIndex(index + step, COUNT));

  return (
    <section
      aria-labelledby="catalog-title"
      aria-roledescription="carousel"
      className="flex flex-col items-center gap-6 overflow-hidden bg-primary-950 py-12 [--slide:min(61.54vw,20rem)] md:gap-8 md:py-(--pad) md:[--pad:clamp(3rem,15svh-3.5rem,6rem)] md:[--slide:clamp(13rem,min(30.556vw,(100vw-11rem)/2.7273,(100svh-2*var(--pad)-16.75rem)/1.091),40rem)]"
    >
      <h2 id="catalog-title" className="font-display text-h2 text-neutral-background min-[112.5rem]:text-h1">
        Explore the catalog
      </h2>

      <div className="relative flex w-full flex-col items-center gap-6 md:gap-8">
        <div
          onTouchStart={(event) => {
            // Two fingers are zooming, not swiping.
            touchStart.current = event.touches.length > 1 ? null : event.changedTouches[0];
          }}
          onTouchEnd={(event) => move(getSwipeStep(touchStart.current, event.changedTouches[0]))}
          className="grid h-[calc(var(--slide)*1.1667)] w-full touch-pan-y touch-pinch-zoom place-items-center md:h-[calc(var(--slide)*1.0909)]"
        >
          {sculptures.map(({ id, name, photo, photoAlt }, index) => {
            const offset = getSlideOffset(index, current, COUNT);
            const isCurrent = offset === 0;
            const link = isCurrent && getCatalogLink(catalogs, id);
            return (
              <div
                key={id}
                aria-hidden={!isCurrent}
                style={{ '--offset': offset }}
                className={classNames(
                  'relative aspect-22/23 w-(--slide) translate-x-[calc(var(--offset)*81.25%)] p-[calc(var(--slide)*0.0227)] transition-[translate,scale,opacity] duration-350 ease-[ease-out] [grid-area:1/1] motion-reduce:transition-none md:translate-x-[calc(var(--offset)*86.364%)]',
                  isCurrent ? 'z-10' : 'scale-[0.5417] opacity-45 hover:opacity-70 md:scale-[0.6364]',
                )}
              >
                <img src={photo} alt={photoAlt} loading="lazy" draggable={false} className="size-full object-contain" />
                {link && (
                  <Link
                    to={link}
                    aria-label={`View details: ${name}`}
                    draggable={false}
                    className="absolute inset-0 rounded-panel focus-visible:outline-3 focus-visible:outline-primary-300"
                  />
                )}
                {/* For the mouse and touch only. Keyboards and screen readers use the arrows, which do the same. */}
                {!isCurrent && (
                  <button
                    type="button"
                    tabIndex={-1}
                    aria-label={`Show ${name}`}
                    onClick={() => setCurrent(index)}
                    className="absolute inset-0 cursor-pointer"
                  />
                )}
              </div>
            );
          })}
        </div>

        <p
          aria-live="polite"
          aria-atomic="true"
          className="px-5 text-center font-display text-card text-neutral-cream md:text-h3 min-[112.5rem]:text-h2"
        >
          {sculptures[current].name}
          <span className="sr-only">{`, sculpture ${current + 1} of ${COUNT}`}</span>
        </p>

        {/* Phones: the arrows sit on either side of the dots. From md they move up beside the sculptures. */}
        <div className="flex items-center gap-6">
          <ArrowButton
            label="Previous sculpture"
            path="M12.5 4L6.5 10L12.5 16"
            onClick={() => move(-1)}
            className="md:right-[calc(50%+var(--slide)*1.3636)]"
          />
          <div aria-hidden="true" className="flex gap-2">
            {sculptures.map(({ id }, index) => (
              <span
                key={id}
                className={classNames(
                  'h-2 rounded-full transition-all duration-350 motion-reduce:transition-none',
                  index === current ? 'w-6 bg-gold-400' : 'w-2 bg-primary-300',
                )}
              />
            ))}
          </div>
          <ArrowButton
            label="Next sculpture"
            path="M7.5 4L13.5 10L7.5 16"
            onClick={() => move(1)}
            className="md:left-[calc(50%+var(--slide)*1.3636)]"
          />
        </div>
      </div>

      <Button to="/catalogs" variant="onDark">
        View catalog
      </Button>
    </section>
  );
}

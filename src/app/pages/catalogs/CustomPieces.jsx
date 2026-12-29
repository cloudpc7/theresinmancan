import TextLink from '../../../components/TextLink.jsx';
import { EMAIL } from '../../../constants/contact.js';
import { CUSTOM_SHAPES } from '../../../constants/customShapes.js';
import { getCustomLink } from '../../../utils/contact.js';

// One example of each shape, side by side on a dark display shelf with a gold edge. Phones: two shelves of two.
// --stand is the height of the pieces. The shelf is a little lower than that, so their tops rise above it.
// Each item draws its own part of the shelf (the ::before), so there are no gaps between the items.
export default function CustomPieces() {
  return (
    <section
      aria-labelledby="custom-title"
      className="flex flex-col gap-10 bg-primary-50 px-5 py-12 font-body text-black lg:gap-14 lg:px-[max(8.333vw,(100vw-133rem)/2)] lg:py-24"
    >
      <div className="flex flex-col gap-2 lg:gap-3">
        <h2 id="custom-title" className="font-display text-h1-mobile text-primary-950 lg:text-h1 min-[150rem]:text-display">
          Have one made for you
        </h2>
        <p className="max-w-170 text-body lg:text-body-lg">
          Choose a shape to start an email, then say what should live inside: an animal, flowers, an ocean scene or your
          favorite colors. Some sold pieces can be made again too, when the materials are available.
        </p>
      </div>

      <ul
        aria-label="Shapes"
        className="grid grid-cols-2 gap-y-10 [--stand:min(38vw,18rem)] md:grid-cols-4 md:[--stand:min(17vw,42svh,28rem)]"
      >
        {CUSTOM_SHAPES.map(({ shape, photo, photoAlt }) => (
          <li
            key={shape}
            className="group relative isolate flex flex-col items-center gap-4 before:absolute before:inset-x-0 before:top-[calc(var(--stand)*0.25)] before:-z-10 before:h-[calc(var(--stand)*0.75+0.5rem)] before:border-b-8 before:border-gold-400 before:bg-primary-950 max-md:odd:before:rounded-tl-panel max-md:even:before:rounded-tr-panel md:first:before:rounded-tl-panel md:last:before:rounded-tr-panel"
          >
            <img
              src={photo}
              alt={photoAlt}
              loading="lazy"
              className="mb-2 h-(--stand) w-full object-contain object-bottom px-2 drop-shadow-photo transition-all duration-250 ease-[ease-out] motion-reduce:transition-none lit:-translate-y-2 lit:drop-shadow-photo-lg"
            />
            <TextLink cover href={getCustomLink(shape)}>
              {`Ask for a ${shape}`}
            </TextLink>
          </li>
        ))}
      </ul>

      <p className="text-body lg:text-body-lg">
        Thinking of another shape? Write to <TextLink href={getCustomLink('piece')}>{EMAIL}</TextLink>
      </p>
    </section>
  );
}

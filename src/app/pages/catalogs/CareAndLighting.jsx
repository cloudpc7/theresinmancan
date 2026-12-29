import { CARE_TIPS, LIGHTS } from '../../../constants/careGuide.js';

function PartTitle({ id, children }) {
  return (
    <h3 id={id} className="font-display text-h3 text-neutral-cream lg:text-h2">
      {children}
    </h3>
  );
}

// The dark background lets the lit pieces glow. The ::before is the pool of light under each one, in the color of its light.
// Phones: each light is a row, photo then text. From sm the three stand side by side.
// From xl the care advice sits beside them. --lamp is the height of the pieces, which the window's height limits.
export default function CareAndLighting() {
  return (
    <section
      aria-labelledby="care-title"
      className="flex flex-col gap-10 bg-primary-950 px-5 py-12 font-body text-body text-neutral-background lg:gap-14 lg:px-[max(8.333vw,(100vw-133rem)/2)] lg:py-24 lg:text-body-lg"
    >
      <div className="flex flex-col gap-2 lg:gap-3">
        <h2 id="care-title" className="font-display text-h1-mobile lg:text-h1 min-[150rem]:text-display">
          Care and lighting
        </h2>
        <p className="max-w-170">
          Many pieces come with their own LED light. Open a piece to see which light is included. If none is listed, ask
          before you buy.
        </p>
      </div>

      <div className="flex flex-col gap-12 xl:grid xl:grid-cols-[7fr_5fr] xl:gap-[6vw]">
        <div className="flex flex-col gap-6 lg:gap-10">
          <PartTitle id="care-light">Which light it comes with</PartTitle>
          <ul
            aria-labelledby="care-light"
            className="grid gap-8 [--lamp:8.5rem] sm:grid-cols-3 sm:gap-6 sm:[--lamp:min(27vw,20rem)] xl:[--lamp:min(15vw,38svh,24rem)]"
          >
            {LIGHTS.map(({ name, description, photo, photoAlt, glow }) => (
              <li key={name} className="flex items-center gap-5 sm:flex-col sm:items-stretch sm:gap-6">
                <div
                  style={{ '--glow': glow }}
                  className="relative isolate w-(--lamp) shrink-0 before:absolute before:inset-x-[5%] before:-bottom-[8%] before:-z-10 before:h-1/2 before:rounded-full before:bg-(--glow) before:opacity-45 before:blur-2xl sm:w-full"
                >
                  <img src={photo} alt={photoAlt} loading="lazy" className="h-(--lamp) w-full object-contain object-bottom" />
                </div>
                <div className="flex flex-col gap-1 sm:text-center">
                  <p className="font-display text-card text-gold-300 lg:text-h3">{name}</p>
                  <p>{description}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col gap-4 lg:gap-6">
          <PartTitle>How to look after it</PartTitle>
          <dl>
            {CARE_TIPS.map(({ id, label, advice }) => (
              <div
                key={id}
                className="flex flex-col gap-x-6 gap-y-1 border-t border-primary-700 py-4 last:border-b sm:flex-row"
              >
                <dt id={`care-${id}`} className="shrink-0 font-semibold text-gold-300 sm:w-32">
                  {label}
                </dt>
                <dd aria-labelledby={`care-${id}`}>{advice}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

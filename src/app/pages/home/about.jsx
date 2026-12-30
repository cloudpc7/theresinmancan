import owner from '../../../assets/optimized/owner-jose.webp';

// Phones: photo, then text. From md the text sits beside the photo.
// From lg the text starts on the same line as the other sections, and the photo stays beside it.
// The photo is never taller than the window allows, and the gap beside it is the design's 168px (less only when
// the text and photo, 64.5rem together, don't leave room for it), so the two never drift apart on wide screens.
// From 1800px (112.5rem) wide, the photo and text grow together, and once more from 2400px (150rem).
export default function HomeAbout() {
  return (
    <section aria-labelledby="about-title" className="bg-primary-50 px-5 py-12 font-body lg:px-[max(8.333vw,(100vw-133rem)/2)] lg:py-24">
      <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-center md:gap-10 lg:justify-start lg:gap-[clamp(4rem,100%-64.5rem,10.5rem)] min-[112.5rem]:gap-48">
        <div className="flex flex-col gap-6 lg:max-w-140 min-[112.5rem]:max-w-190 min-[112.5rem]:gap-8 min-[150rem]:max-w-240">
          <h2
            id="about-title"
            className="font-display text-h1-mobile text-primary-950 xl:text-h1 min-[112.5rem]:text-display"
          >
            Welcome wonder, infinite potential, and eternity home!
          </h2>
          <p className="text-body font-normal text-black lg:text-body-lg min-[112.5rem]:text-h3">
            About: Jose Antonio Covarrubias, the maker behind The Resin Man Can. I create resin art to share love, light,
            healing and potential through beauty. Inside my spheres, pyramids and rectangular windows, you’ll find
            wildlife, flowers and ocean scenes that glow when they catch the light. I hope each piece brings a little
            wonder into your home.
          </p>
        </div>
        {/* The shadow is the gold block behind the photo. The margins hold its space. */}
        <img
          src={owner}
          alt="Jose Antonio Covarrubias smiling, in a light blue collared shirt"
          width={800}
          height={1200}
          loading="lazy"
          className="order-first mr-5 mb-5 aspect-11/14 w-[calc(100%-1.25rem)] max-w-110 rounded-small object-cover object-[50%_10%] shadow-[1.25rem_1.25rem_0_var(--color-gold-400)] md:order-none md:aspect-22/29 md:h-96 md:w-auto md:shrink-0 lg:mr-8 lg:mb-8 lg:h-[min(40.28vw,100svh-14rem,36.25rem)] lg:min-h-96 lg:shadow-[2rem_2rem_0_var(--color-gold-400)] min-[112.5rem]:h-[min(100svh-14rem,48rem)] min-[112.5rem]:max-w-none min-[150rem]:h-[min(100svh-14rem,60rem)]"
        />
      </div>
    </section>
  );
}

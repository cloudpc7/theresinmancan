import ContactList from '../../../components/ContactList.jsx';
import heart from '../../../assets/optimized/contact-resin-heart.webp';

// The navigation's Contact link goes to this section's id.
// Phones: photo, then text. From md the photo fills the left side, 5/12 of the width, and the text sits beside it.
// The section is never taller than the window unless the text needs it. From 1800px (112.5rem) wide, the text grows too.
export default function HomeContact() {
  return (
    <section
      id="contact"
      tabIndex={-1}
      aria-labelledby="contact-title"
      className="flex flex-col bg-coral-50 font-body text-black outline-none md:min-h-[min(50vw,100svh,60rem)] md:flex-row"
    >
      <div className="relative h-[min(120vw,30rem)] shrink-0 md:h-auto md:w-5/12">
        <img
          src={heart}
          alt="A clear resin heart surrounded by seashells and sparkling pieces of glass"
          width={1440}
          height={1440}
          loading="lazy"
          className="absolute inset-0 size-full object-cover object-[35%_50%]"
        />
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-center gap-4 px-5 pt-8 pb-12 md:px-10 md:py-12 lg:px-[8.333vw] min-[112.5rem]:gap-6">
        <h2 id="contact-title" className="font-display text-h1-mobile text-primary-950 lg:text-h1 min-[112.5rem]:text-display">
          Contact and connect
        </h2>
        {/* The design's coral-600 is too light for text this size on phones and tablets, so they get the next shade. */}
        <p className="font-display text-h3 text-coral-700 lg:text-h2 lg:text-coral-600 min-[112.5rem]:text-h1">
          Unforgettable and Unique
        </p>
        <p className="max-w-150 text-body lg:text-body-lg min-[112.5rem]:max-w-190 min-[112.5rem]:text-h3 min-[112.5rem]:font-normal">
          Give them a gift they’ll cherish forever. Follow along on Instagram, or send an email about a piece you love.
        </p>

        <ContactList className="max-w-110 pt-3 min-[112.5rem]:max-w-140" />
      </div>
    </section>
  );
}

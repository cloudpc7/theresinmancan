import ContactList from '../../../components/ContactList.jsx';
import { SHIPPING_RATE } from '../../../constants/shipping.js';
import { getShippingLink } from '../../../utils/contact.js';

// It says what shipping costs once constants/shipping.js has a rate, and only how to ask until then.
// What is still open: docs/catalog-page-todo.md.
// From lg the cards sit beside the text, in the same columns as Care and lighting.
export default function ShippingAndQuestions() {
  return (
    <section
      aria-labelledby="shipping-title"
      className="flex flex-col gap-8 bg-coral-50 px-5 py-12 font-body text-black lg:grid lg:grid-cols-[7fr_5fr] lg:items-center lg:gap-[6vw] lg:px-[max(8.333vw,(100vw-133rem)/2)] lg:py-24"
    >
      <div className="flex flex-col gap-2 lg:gap-3">
        <h2 id="shipping-title" className="font-display text-h1-mobile text-primary-950 lg:text-h1 min-[150rem]:text-display">
          Shipping and questions
        </h2>
        <p className="max-w-170 text-body lg:text-body-lg">
          {SHIPPING_RATE ? `Shipping costs ${SHIPPING_RATE}. Need something else? ` : 'Ask about shipping before you buy. '}
          Say which piece you like and where it should go. Any other question about a
          piece is welcome too.
        </p>
      </div>
      <ContactList aria-label="Ways to ask" emailHref={getShippingLink()} />
    </section>
  );
}

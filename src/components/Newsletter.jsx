import { useState } from 'react';
import Button from './Button.jsx';
import { EMAIL } from '../constants/contact.js';
import { getJoinListLink } from '../utils/contact.js';

// Not on the site for now, because there is no mailing list yet. Subscribe only starts an email to the maker.
// To bring it back:
// 1. Send the address to the mailing list service in handleSubmit, and change the message below the button.
// 2. In Footer.jsx, add <Newsletter className="flex flex-col items-start gap-3" /> after the Connect column, and use
//    the design's four columns: lg:grid-cols-[320fr_140fr_280fr_340fr].
export default function Newsletter({ className }) {
  const [submitted, setSubmitted] = useState(false);

  // The browser checks the address first, so this only runs with a valid one.
  const handleSubmit = (event) => {
    event.preventDefault();
    window.open(getJoinListLink(new FormData(event.currentTarget).get('email')), '_self');
    setSubmitted(true);
  };

  return (
    <form aria-labelledby="newsletter-title" onSubmit={handleSubmit} className={className}>
      <h2 id="newsletter-title" className="font-display text-card text-neutral-cream min-[112.5rem]:text-h3">
        Be the first to know
      </h2>
      <p>Join the email list for exclusive showings, discounts and new collections.</p>
      <input
        type="email"
        name="email"
        required
        autoComplete="email"
        aria-label="Email address"
        placeholder="Email address"
        className="h-12 w-full min-w-0 rounded-field border border-primary-300 px-4 placeholder:text-primary-200 placeholder:opacity-100 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary-300"
      />
      <Button type="submit" variant="onDark" className="w-full md:w-auto">
        Subscribe
      </Button>
      {/* Always on the page, so screen readers announce the text when it appears. */}
      <p role="status" className="empty:-mt-3">
        {submitted &&
          `Your email app should open with a message ready. Send it to join the list. If nothing opens, write to ${EMAIL}.`}
      </p>
    </form>
  );
}

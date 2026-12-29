import { Link } from 'react-router';
import Button from '../../../components/Button.jsx';
import EmptyNote from '../../../components/EmptyNote.jsx';
import TextLink from '../../../components/TextLink.jsx';
import { CATALOG_LINK } from '../../../constants/navigation.js';

// Shown for every address that has no page. The address stays as it is, so a typing mistake can be fixed.
export default function NotFoundPage() {
  return (
    <section
      aria-labelledby="not-found-title"
      className="px-5 py-8 font-body text-body text-black lg:px-[max(5.556vw,(100vw-133rem)/2)] lg:py-20"
    >
      <EmptyNote className="py-16 lg:py-24">
        <h1 id="not-found-title" className="font-display text-h1-mobile text-primary-950 lg:text-h1 min-[150rem]:text-display">
          Page not found
        </h1>
        <p className="text-body-lg">That page doesn&apos;t exist or has moved. Check the address, or keep looking from here.</p>
        <Button to={CATALOG_LINK.to} className="mt-3">
          Browse the catalogs
        </Button>
        <TextLink as={Link} to="/">
          Go to the home page
        </TextLink>
      </EmptyNote>
    </section>
  );
}

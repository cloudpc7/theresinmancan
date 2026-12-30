import { matchPath } from 'react-router';

export const SITE_NAME = 'The Resin Man Can';

// The picture that apps show with a shared link. It is a file in public.
export const SHARE_IMAGE = {
  path: '/share.jpg',
  width: 1200,
  height: 630,
  alt: 'A jaguar with golden eyes beside the words "Resin art that catches the light"',
};

// Every page, and what search results and shared links say about it.
// Keep a title under 60 characters and a description under 155: longer ones are cut off.
// hidden: stays out of search results and the sitemap.
// pattern: for a page that has more than one address. path is then the one that search engines show.
export const PAGES = {
  home: {
    path: '/',
    title: 'The Resin Man Can | One-of-a-kind resin art',
    description:
      'Handmade resin art by Jose Antonio Covarrubias. One-of-a-kind pyramids, spheres and sculptures that catch the light, for your home or as a gift.',
  },
  catalog: {
    path: '/catalogs',
    pattern: '/catalogs/:collectionId?/:pieceId?',
    title: 'Catalog | The Resin Man Can',
    description:
      'Browse one-of-a-kind resin pyramids, spheres and coasters with turtles, butterflies, dolphins and dandelions inside, or ask for a custom piece.',
  },
  cart: {
    path: '/cart',
    title: 'Cart | The Resin Man Can',
    description: 'See the resin pieces in your cart and what they cost together, then check out or keep shopping.',
    hidden: true,
  },
  // Any other address
  notFound: {
    path: '*',
    title: 'Page not found | The Resin Man Can',
    description: "That page doesn't exist or has moved. Browse the catalogs of handmade resin art, or go to the home page.",
    hidden: true,
  },
};

// The first match counts, so notFound has to stay last.
export const getPage = (pathname) => Object.values(PAGES).find(({ path, pattern = path }) => matchPath(pattern, pathname));

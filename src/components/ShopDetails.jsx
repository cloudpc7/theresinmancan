import logo from '../assets/optimized/logo.webp';
import { CONTACT_LINKS, EMAIL } from '../constants/contact.js';
import { PAGES, SHARE_IMAGE, SITE_NAME } from '../constants/pages.js';
import { getFullUrl } from '../utils/siteUrl.js';

// Tells search engines who the shop is, in the format of schema.org. Nothing shows on the page.
// Only for the home page, and only once the site has its own address.
export default function ShopDetails() {
  const url = getFullUrl('/');
  if (!url) return null;

  const shopId = `${url}#shop`;
  const data = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebSite', '@id': `${url}#website`, name: SITE_NAME, alternateName: 'TheResinManCan', url, publisher: { '@id': shopId } },
      {
        '@type': 'OnlineStore',
        '@id': shopId,
        name: SITE_NAME,
        url,
        description: PAGES.home.description,
        logo: getFullUrl(logo),
        image: getFullUrl(SHARE_IMAGE.path),
        email: EMAIL,
        founder: { '@type': 'Person', name: 'Jose Antonio Covarrubias' },
        sameAs: CONTACT_LINKS.filter(({ href }) => href.startsWith('https:')).map(({ href }) => href),
      },
    ],
  };

  // Without "<" in it, no text can end the script early.
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replaceAll('<', '\\u003c') }} />;
}

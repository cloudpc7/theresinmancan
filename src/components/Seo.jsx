import { SHARE_IMAGE, SITE_NAME } from '../constants/pages.js';
import { getFullUrl } from '../utils/siteUrl.js';

// The browser tab's title, which screen readers read first when a page opens, and what search results and shared links
// say about the page. Give it a page of constants/pages.js. React moves these tags to the head, and takes them out again
// when another page opens.
export default function Seo({ path, title, description, hidden = false }) {
  const url = hidden ? null : getFullUrl(path);

  return (
    <>
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      {url ? (
        <>
          <link rel="canonical" href={url} />
          <meta property="og:url" content={url} />
          <meta property="og:image" content={getFullUrl(SHARE_IMAGE.path)} />
          <meta property="og:image:width" content={SHARE_IMAGE.width} />
          <meta property="og:image:height" content={SHARE_IMAGE.height} />
          <meta property="og:image:alt" content={SHARE_IMAGE.alt} />
          <meta name="twitter:card" content="summary_large_image" />
        </>
      ) : (
        <meta name="robots" content="noindex" />
      )}
    </>
  );
}

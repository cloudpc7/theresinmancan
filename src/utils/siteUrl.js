// The address of the live site comes from the .env file. "example.com" and "https://example.com/" work too.
const getOrigin = () => {
  const address = (import.meta.env.VITE_SITE_URL ?? '').trim();
  return address && new URL(/^https?:\/\//.test(address) ? address : `https://${address}`).origin;
};

// The full address of a page or file, such as https://example.com/catalogs. Null while there is no live site.
export const getFullUrl = (path) => {
  const origin = getOrigin();
  return origin ? new URL(path, origin).href : null;
};

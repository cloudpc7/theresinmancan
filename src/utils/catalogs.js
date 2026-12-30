// The address of the catalog, of a collection's panel, or of a piece's details in it.
export const getCatalogPath = (collectionId, pieceId) => ['/catalogs', collectionId, pieceId].filter(Boolean).join('/');

const isAvailable = ({ sold }) => !sold;

export const getAvailable = (pieces) => pieces.filter(isAvailable);
export const countAvailable = (pieces) => getAvailable(pieces).length;
export const isSoldOut = (pieces) => pieces.length > 0 && countAvailable(pieces) === 0;

// Keeps the order otherwise.
export const sortAvailableFirst = (pieces) => pieces.toSorted((a, b) => isAvailable(b) - isAvailable(a));

// The short line that says how many pieces a collection has, and how many can still be bought.
export function getCatalogStatus(pieces) {
  if (pieces.length === 0) return 'No pieces listed yet';
  if (isSoldOut(pieces)) return 'Sold out';
  const available = countAvailable(pieces);
  return available === pieces.length ? `${available} available` : `${pieces.length} pieces, ${available} available`;
}

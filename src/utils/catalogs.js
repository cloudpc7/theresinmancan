const isAvailable = ({ sold }) => !sold;

export const getAvailable = (pieces) => pieces.filter(isAvailable);
export const countAvailable = (pieces) => getAvailable(pieces).length;

// Keeps the order otherwise.
export const sortAvailableFirst = (pieces) => pieces.toSorted((a, b) => isAvailable(b) - isAvailable(a));

// The short line that says how many pieces a collection has, and how many can still be bought.
export function getCatalogStatus(pieces) {
  if (pieces.length === 0) return 'No pieces listed yet';
  const available = countAvailable(pieces);
  if (available === 0) return 'Sold out';
  return available === pieces.length ? `${available} available` : `${pieces.length} pieces, ${available} available`;
}

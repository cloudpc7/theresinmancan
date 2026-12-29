import { pickProducts } from './products.js';
import data from '../data/collections.json';
import { sortAvailableFirst } from '../utils/catalogs.js';
import { getPhoto } from '../utils/photos.js';

export const ALL_GROUPS = 'all';

// The filter buttons, in display order. Each catalog's group is one of these values.
export const CATALOG_GROUPS = [
  { value: ALL_GROUPS, label: 'All catalogs' },
  { value: 'garden', label: 'Garden and wildlife' },
  { value: 'pyramids', label: 'Pyramids' },
  { value: 'ocean', label: 'Ocean' },
  { value: 'marble', label: 'Marble' },
];

// The collections live in data/collections.json, in display order. pieces are ids from the same file.
// The site moves the sold ones to the end.
export const CATALOGS = data.collections.map((catalog) => ({
  ...catalog,
  photo: getPhoto(catalog.photo),
  pieces: sortAvailableFirst(pickProducts(catalog.pieces)),
}));

// Opens the details of the piece, in the first collection that has it.
export const getCatalogLink = (pieceId) => {
  const { id } = CATALOGS.find(({ pieces }) => pieces.some((piece) => piece.id === pieceId));
  return `/catalogs?collection=${id}&piece=${pieceId}`;
};

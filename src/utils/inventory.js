import data from '../data/collections.json';
import { getCatalogPath, sortAvailableFirst } from './catalogs.js';
import { getPhoto } from './photos.js';

// The pieces with these ids, in this order. An id that isn't there is skipped.
export const pickProducts = (products, ids) => ids.map((id) => products.find((product) => product.id === id)).filter(Boolean);

// The piece with this id, if the collection has it.
export const findPiece = (catalogs, collectionId, pieceId) =>
  catalogs.find(({ id }) => id === collectionId)?.pieces.find(({ id }) => id === pieceId);

// Opens the details of the piece, in the first collection that has it. Null when no collection does.
export const getCatalogLink = (catalogs, pieceId) => {
  const catalog = catalogs.find(({ pieces }) => pieces.some(({ id }) => id === pieceId));
  return catalog ? getCatalogPath(catalog.id, pieceId) : null;
};

// thumb is the small photo in the catalog's windows. photo is the large one, for the home page.
// Both are names of files in assets/optimized. A piece without a photo has null there.
// The sold pieces move to the end of each collection.
const makeInventory = ({ pieces, collections }) => {
  const products = pieces.map((piece) => ({ ...piece, thumb: getPhoto(piece.thumb), photo: getPhoto(piece.photo) }));
  const catalogs = collections.map((collection) => ({
    ...collection,
    photo: getPhoto(collection.photo),
    pieces: sortAvailableFirst(pickProducts(products, collection.pieces)),
  }));
  return { products, catalogs };
};

// The pieces and collections that the site was built with. The pages start with these, and keep them when the database
// can't be reached.
export const BUILT_IN_INVENTORY = makeInventory(data);

const isText = (value) => typeof value === 'string' && value.trim() !== '';
const isPiece = ({ name, price, sold, photoAlt }) =>
  isText(name) && Number.isFinite(price) && typeof sold === 'boolean' && isText(photoAlt);
const isCollection = ({ name, description, group, photo, photoAlt, pieces }) =>
  [name, description, group, photoAlt].every(isText) && Boolean(getPhoto(photo)) && Array.isArray(pieces);

// Someone types the database by hand. One with a mistake in it is shown like the site was built with, or not at all.
const replaceBroken = (items, isGood, builtIn) =>
  items.map((item) => (isGood(item) ? item : builtIn.find(({ id }) => id === item.id))).filter(Boolean);

const getPlace = ({ order }) => (Number.isFinite(order) ? order : Number.MAX_VALUE);

// Makes the inventory from the documents in the database, which sorts them by id.
export const readInventory = ({ pieces, collections }) =>
  makeInventory({
    pieces: replaceBroken(pieces, isPiece, data.pieces),
    collections: replaceBroken(collections.toSorted((a, b) => getPlace(a) - getPlace(b)), isCollection, data.collections),
  });

import data from '../data/collections.json';
import { getPhoto } from '../utils/photos.js';

// The pieces live in data/collections.json. price is in US dollars.
// thumb is the small photo in the catalog's windows. photo is the large one, for the home page.
// Both are names of files in assets/optimized. A piece without a photo has null there.
export const PRODUCTS = data.pieces.map((piece) => ({
  ...piece,
  thumb: getPhoto(piece.thumb),
  photo: getPhoto(piece.photo),
}));

export const pickProducts = (ids) => ids.map((id) => PRODUCTS.find((product) => product.id === id));

// The home page's featured cards, in display order. Each needs a description, photo and photoAlt.
export const FEATURED_PRODUCTS = pickProducts([
  'black-cheetah-selenite-golden-pyramid',
  'green-turtle-over-turquoise-waters',
  'elephant-in-front-of-crystal-boulder-mountain',
]);

// The home page's carousel, in display order. Each needs a photo with a clear background and a photoAlt.
export const CAROUSEL_PRODUCTS = pickProducts([
  'green-turtle-over-turquoise-waters',
  'turquoise-pearlescent-shell-pyramid',
  'butterfly-dreams-standing-coaster',
]);

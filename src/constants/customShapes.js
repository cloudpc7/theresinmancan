import coaster from '../assets/optimized/card-butterfly-coaster.webp';
import windowPhoto from '../assets/optimized/catalog-butterfly-fantasy.webp';
import pyramid from '../assets/optimized/custom-pyramid.webp';
import sphere from '../assets/optimized/custom-sphere.webp';

// The shapes people can ask for, in display order, each with an example that has been made.
// The photos need a clear background, and the piece has to touch the bottom edge so it stands on the shelf.
export const CUSTOM_SHAPES = [
  { shape: 'pyramid', photo: pyramid, photoAlt: 'A blue dolphin diving through a clear and turquoise resin pyramid' },
  { shape: 'sphere', photo: sphere, photoAlt: 'A white daisy, a dandelion and a pearly butterfly in a clear resin sphere' },
  { shape: 'window', photo: windowPhoto, photoAlt: 'A small clock, two butterflies and dried flowers in an upright block of clear resin' },
  { shape: 'coaster', photo: coaster, photoAlt: 'A black and cream butterfly in a round clear resin disc on a stand' },
];

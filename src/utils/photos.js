const FOLDER = '../assets/optimized/';
const PHOTOS = import.meta.glob('../assets/optimized/*.{webp,png,jpg,jpeg}', { eager: true, query: '?url', import: 'default' });

// The address of a photo, from the name of its file in assets/optimized.
export const getPhoto = (fileName) => PHOTOS[FOLDER + fileName];

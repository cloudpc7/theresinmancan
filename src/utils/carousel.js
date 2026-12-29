const MIN_SWIPE_PX = 40;

// Past the last item comes the first, and before the first comes the last.
export const wrapIndex = (index, count) => (index + count) % count;

// How many places an item sits from the middle: 0 is the middle, 1 is on its right and -1 is on its left.
export const getSlideOffset = (index, current, count) => wrapIndex(index - current + 1, count) - 1;

// Turns a finger's start and end points into a step: 1 for a swipe left (next), -1 for a swipe right (previous).
// Taps and up and down scrolling give 0.
export function getSwipeStep(start, end) {
  if (!start) return 0;
  const x = end.clientX - start.clientX;
  const y = end.clientY - start.clientY;
  if (Math.abs(x) < MIN_SWIPE_PX || Math.abs(x) < Math.abs(y)) return 0;
  return x < 0 ? 1 : -1;
}

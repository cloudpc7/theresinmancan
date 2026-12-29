import color from '../assets/optimized/light-color.webp';
import warm from '../assets/optimized/light-warm.webp';
import white from '../assets/optimized/light-white.webp';

// The kinds of light in data/collections.json, in display order. Each photo is of a piece that is lit by that kind.
// The photos need a clear background. glow is the color of the light under the piece.
export const LIGHTS = [
  {
    name: 'Warm',
    description: 'A golden glow from below.',
    photo: warm,
    photoAlt: 'A clear resin pyramid with a black and gold cheetah face, lit gold from below',
    glow: 'var(--color-gold-300)',
  },
  {
    name: 'White',
    description: 'Clear and bright, so the resin shows its own colors.',
    photo: white,
    photoAlt: 'A dark dolphin below a pale sphere in a turquoise resin cube, lit from inside',
    glow: 'var(--color-primary-200)',
  },
  {
    name: 'Color-changing',
    description: 'Moves through different colors. Some come with a remote.',
    photo: color,
    photoAlt: 'A striped glass octopus in a resin sphere on a round wooden stand, lit blue and red',
    glow: 'var(--color-primary-500)',
  },
];

// General advice for cured epoxy resin, in display order.
export const CARE_TIPS = [
  { id: 'dust', label: 'Dust', advice: 'Use a soft, dry cloth.' },
  {
    id: 'fingerprints',
    label: 'Fingerprints',
    advice: 'Wipe with a damp cloth and a little mild soap, then dry. Keep the light and its stand dry.',
  },
  { id: 'sunlight', label: 'Sunlight', advice: 'Keep it out of direct sun, which can yellow or crack resin over time.' },
  { id: 'heat', label: 'Heat', advice: 'Keep it away from hot cups, heaters and hot cars. Heat can soften resin.' },
  { id: 'cleaners', label: 'Cleaners', advice: 'Skip alcohol, solvents and scouring pads. They can dull or scratch it.' },
];

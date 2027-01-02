// Small as a dragon is on most screens, its scales and hollows make a form duller than its painting: so much more colourful and brighter it is shown, wherever it is seen. Pure.
import { COLOURS } from '../../data/dragonColours.js';

export const FRESH = 1.14;
const BRIGHT = 1.14, PALE = [0.78, 0.92]; // a hide so light is not made brighter any more, or snow would lose its shades
export const brightOf = (species) => { const [from, to] = PALE, light = COLOURS[species]?.body[0] ?? 0; return BRIGHT - (BRIGHT - 1) * Math.min(1, Math.max(0, (light - from) / (to - from))); };

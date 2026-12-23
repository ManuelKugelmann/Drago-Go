// Holds strong colours back: bright skin gets a little deeper, every colour less strong, violet and pink most, ochre, rust and moss least. Pure, in OKLab.
import { HELD_BACK, LESS } from '../../data/dragonCalm.js';
import { ELEMENTS } from '../../data/dragonElements.js';

const STRONGEST = 0.15; // no colour gets stronger than this
const KEPT = 0.86, WARM_KEPT = 0.06, VIOLET_LOST = 0.2; // shares of their strength
const WARM = 1.3, VIOLET = -0.75; // hues, radians
const BRIGHT = 0.62, DEEPER = 0.1; // brighter skin than this gets so much of the rest deeper
const TINGED = 0.05; // from this strength on a colour counts as one, below it is grey or white and stays

/** How much is held back on this dragon, 0: it keeps the colours it was painted in. */
export const heldBack = (species, look) => HELD_BACK * ((Object.hasOwn(ELEMENTS, look?.element ?? '') ? LESS.element[look.element] : LESS.species[species]) ?? 1);

/** [light, a, b] -> the calmer colour. much: of heldBack */
export function calmed([light, a, b], much) {
    const strong = Math.hypot(a, b);
    if (!much || strong < 1e-4) return [light, a, b];
    const hue = Math.atan2(b, a), kept = KEPT + WARM_KEPT * Math.cos(hue - WARM) - VIOLET_LOST * (0.5 + 0.5 * Math.cos(hue - VIOLET)) ** 4;
    const wanted = (STRONGEST * Math.tanh(strong / STRONGEST) * kept) / strong, share = Math.max(0, 1 + (wanted - 1) * much), tinged = Math.min(1, strong / TINGED) * much;
    return [light - tinged * (DEEPER * Math.max(0, light - BRIGHT) + 0.012), a * share + 0.002 * tinged, b * share + 0.006 * tinged];
}

// Holds strong colours back: bright skin gets a little deeper, every colour less strong, violet and pink most, ochre, rust and moss least. Pure, in OKLab.
import { HELD_BACK, LESS } from '../../data/dragonCalm.js';
import { ELEMENTS } from '../../data/dragonElements.js';

const STRONGEST = 0.15; // no colour gets stronger than this
const KEPT = 0.86, WARM_KEPT = 0.06, VIOLET_LOST = 0.2; // shares of their strength
const WARM = 1.3, VIOLET = -0.75; // hues, radians
const WARM_A = Math.cos(WARM), WARM_B = Math.sin(WARM), VIOLET_A = Math.cos(VIOLET), VIOLET_B = Math.sin(VIOLET);
const BRIGHT = 0.62, DEEPER = 0.1; // brighter skin than this gets so much of the rest deeper
const TINGED = 0.05; // from this strength on a colour counts as one, below it is grey or white and stays

/** How much is held back on this dragon, 0: it keeps the colours it was painted in. */
export const heldBack = (species, look) => HELD_BACK * ((Object.hasOwn(ELEMENTS, look?.element ?? '') ? LESS.element[look.element] : LESS.species[species]) ?? 1);

/** Makes a colour [light, a, b] the calmer one, in place: it runs for thousands of colours in one go. much: of heldBack */
export function calm(lab, much) {
    const light = lab[0], a = lab[1], b = lab[2], strong = Math.sqrt(a * a + b * b);
    if (!much || strong < 1e-4) return;
    const violet = 0.5 + (0.5 * (a * VIOLET_A + b * VIOLET_B)) / strong, near = violet * violet; // how near its hue is to violet, 0..1
    const kept = KEPT + (WARM_KEPT * (a * WARM_A + b * WARM_B)) / strong - VIOLET_LOST * near * near;
    const wanted = (STRONGEST * Math.tanh(strong / STRONGEST) * kept) / strong, share = Math.max(0, 1 + (wanted - 1) * much), tinged = Math.min(1, strong / TINGED) * much;
    lab[0] = light - tinged * (DEEPER * Math.max(0, light - BRIGHT) + 0.012);
    lab[1] = a * share + 0.002 * tinged;
    lab[2] = b * share + 0.006 * tinged;
}

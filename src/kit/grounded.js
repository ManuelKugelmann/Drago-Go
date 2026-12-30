// Signs and things to tap belong to the painted place they stand in: they take its light
// (data/grounds.js; .hanging-sign in style.css shows it).
import { groundOf } from '../data/grounds.js';
import { hangLights } from '../parallax/light.js';

const DIM = 0.2; // as in .hanging-sign (style.css): so much of its brightness a sign keeps in any dark
const LEAST = 0.76, LUMA = [0.3, 0.59, 0.11]; // what is written on it can be read at every hour and in every place: it never looks darker than this

const WARM = 0.5; // so much of the hour's hue a sign does not take: by moonlight wood stays wood, as on the screens that only dim their signs (style.css), and does not turn grey
const DARK = 2; // towards the night everything takes the hue of the moon, and that of the place counts less; not where the ground itself glows

/** What the light of the hour looks like in this place, on its things or on any other colour [r, g, b, faded]. light: as in data/light.js. Pure. */
export function tonedFor(id, light, [r, g, b, faded = 0] = light.things) {
    const { tone, glows } = groundOf(id), share = glows ? 1 : 1 - DARK * (1 - light.signs), at = (i) => 1 + (tone[i] - 1) * share;
    return [r * at(0), g * at(1), b * at(2), faded];
}

/** The same light where the ground is painted dark: only so much of it reaches there, but nothing gets darker by that than a sign may be. Pure. */
export function inShade([r, g, b, faded = 0], keeps = 1) {
    const looks = LUMA[0] * r + LUMA[1] * g + LUMA[2] * b, share = Math.max(keeps, Math.min(1, LEAST / looks));
    return [r * share, g * share, b * share, faded];
}

/** The colour the signs of this place are seen in: as bright as they are at this hour, in the hue of its things. Pure. */
export function signsFor(id, light) {
    const [r, g, b, faded = 0] = light.things, bright = DIM + (1 - DIM) * light.signs, most = Math.max(r, g, b), hue = (part) => bright * (WARM + (1 - WARM) * (part / most));
    const seen = tonedFor(id, light, [hue(r), hue(g), hue(b)]), looks = LUMA.reduce((sum, share, i) => sum + share * seen[i], 0), lift = Math.max(1, LEAST / looks);
    return [seen[0] * lift, seen[1] * lift, seen[2] * lift, faded];
}

/** screen: with the signs of a place; id: which place; light: of the hour there (encounter/light.js, base/world/hours.js). */
export function groundSigns(screen, id, light) {
    hangLights(screen, { signs: signsFor(id, light) });
}

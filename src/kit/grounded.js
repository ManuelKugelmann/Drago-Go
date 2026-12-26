// Signs and things to tap belong to the painted place they stand in: they take its light, and something that grows or lies there stands before the pegs of the signs
// (data/grounds.js; bubbles.css and .hanging-sign in style.css show it).
import { artUrl } from '../art.js';
import { groundOf } from '../data/grounds.js';
import { hangLights } from '../parallax/light.js';

const DIM = 0.2; // as in .hanging-sign (style.css): so much of its brightness a sign keeps in any dark
const LEAST = 0.76, LUMA = [0.3, 0.59, 0.11], PALE = 2.5; // what is written on it can be read at every hour and in every place: it never looks darker than this

const DARK = 2; // towards the night everything takes the hue of the moon, and that of the place counts less; not where the ground itself glows

/** What the light of the hour looks like in this place, on its things or on any other colour [r, g, b, faded]. light: as in data/light.js. Pure. */
export function tonedFor(id, light, [r, g, b, faded = 0] = light.things) {
    const { tone, glows } = groundOf(id), share = glows ? 1 : 1 - DARK * (1 - light.signs), at = (i) => 1 + (tone[i] - 1) * share;
    return [r * at(0), g * at(1), b * at(2), faded];
}

/** The colour the signs of this place are seen in: as bright as they are at this hour, in the hue of its things. Pure. */
export function signsFor(id, light) {
    const [r, g, b, faded = 0] = light.things, bright = (DIM + (1 - DIM) * light.signs) / Math.max(r, g, b);
    const seen = tonedFor(id, light, [r * bright, g * bright, b * bright]), looks = LUMA.reduce((sum, share, i) => sum + share * seen[i], 0), lift = Math.max(1, LEAST / looks);
    return [seen[0] * lift, seen[1] * lift, seen[2] * lift, faded * PALE];
}

/** screen: with the signs of a place; id: which place; light: of the hour there (encounter/light.js, base/world/hours.js), white: how much snow lies. */
export function groundSigns(screen, id, light) {
    hangLights(screen, { signs: signsFor(id, light) });
    (light.white > 0.5 ? groundOf('ice') : groundOf(id)).feet.forEach((foot, i) => {
        if (!foot) return;
        screen.style.setProperty(`--foot-${i}`, artUrl(foot[0]));
        screen.style.setProperty(`--foot-${i}-high`, `${foot[1]}em`);
    });
}

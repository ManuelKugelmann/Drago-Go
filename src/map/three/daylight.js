// The light of the 3D map through the day. Pure data. Colours as [r, g, b] 0–1.
// light: every colour is multiplied by it, and faded: so much of its own colour each one loses before, 0–1; evening and night are those of all painted places (LIGHTS in data/light.js),
// a little lighter, so that the child finds its way. haze: what far things fade into. sky: its blue overhead.
// mist: the same over the land, below the horizon, so that far land does not look like a lake. lamps: how brightly the windows shine (0–1). The night is blue and friendly, never black.
import { blendLight, mix } from './sunlit.js';

export const DAYLIGHT = {
    day: { light: [1.02, 1, 0.94], faded: 0, haze: [0.72, 0.83, 0.82], mist: [0.64, 0.77, 0.79], sky: [0.22, 0.50, 0.68], glow: [1.0, 0.91, 0.66], lamps: 0 },
    dusk: { light: [1.02, 0.90, 0.76], faded: 0.2, haze: [0.95, 0.74, 0.60], mist: [0.78, 0.68, 0.62], sky: [0.55, 0.54, 0.64], glow: [1.0, 0.80, 0.48], lamps: 0.7 },
    night: { light: [0.42, 0.54, 0.77], faded: 0.28, haze: [0.22, 0.36, 0.58], mist: [0.20, 0.31, 0.47], sky: [0.07, 0.15, 0.36], glow: [0.36, 0.54, 0.78], lamps: 1 }
};

/** In the hollow world, under a vault of rock (`sky` is its stone) with openings the light falls through: it follows the hours outside, softer and a little greener, and by night the crystals glow. */
export const VAULTLIGHT = {
    day: { light: [0.99, 1.0, 0.93], faded: 0.04, haze: [0.80, 0.86, 0.74], mist: [0.62, 0.76, 0.69], sky: [0.40, 0.51, 0.49], glow: [1.0, 0.93, 0.68], lamps: 0.25 },
    dusk: { light: [0.98, 0.87, 0.74], faded: 0.2, haze: [0.88, 0.69, 0.54], mist: [0.68, 0.60, 0.54], sky: [0.40, 0.37, 0.39], glow: [1.0, 0.76, 0.44], lamps: 0.75 },
    night: { light: [0.42, 0.56, 0.72], faded: 0.28, haze: [0.20, 0.37, 0.48], mist: [0.18, 0.31, 0.41], sky: [0.07, 0.14, 0.23], glow: [0.38, 0.66, 0.72], lamps: 1 }
};

/** Grey weather: every colour is multiplied by it (less so where snow lies, it makes the day brighter), the haze by the second one. */
const DULL = [0.86, 0.90, 0.95], PALE = [0.97, 1.0, 1.03];

/** Snow keeps white in warm light: this much of the yellow is taken out of it, or a snowy evening looks like a desert. */
export const COOLER = 0.5;
const ON_WHITE = 0.7; // and so much of the violet between dusk and night (blendLight in sunlit.js): white ground takes on every tint in full

const grey = (color) => { const tone = 0.3 * color[0] + 0.55 * color[1] + 0.15 * color[2]; return PALE.map((part) => tone * part); };

/**
 * dark: of darkNow() in sunset.js, or 'day', 'dusk', 'night'. The light of that hour in a weather (map/weather.js), under the open sky or under the vault. -> as above, and weather: how sharp shadows are, clouds, fog and lying snow, each 0–1
 */
export function lightOf(dark, { clouds, fog, white }, vault = false) {
    const hours = vault ? VAULTLIGHT : DAYLIGHT, day = blendLight(dark, (time) => hours[time], 1 - ON_WHITE * white), dull = Math.max(Math.min(1, Math.max(0, (clouds - 0.45) / 0.5)), fog);
    const haze = mix(day.haze, grey(day.haze), 0.7 * dull), sky = mix(day.sky, haze, Math.min(1, 0.72 * dull + 0.28 * fog));
    const [red, green, sea] = mix(day.light, day.light.map((part, i) => part * DULL[i]), dull * (1 - 0.6 * white));
    return {
        light: [red, green, sea + COOLER * white * Math.max(0, red - sea)], faded: day.faded, haze, sky, glow: mix(day.glow, haze, dull), mist: mix(mix(day.mist, grey(day.mist), 0.4 * dull), haze, fog), lamps: day.lamps,
        weather: [1 - 0.65 * dull, clouds, fog, white]
    };
}

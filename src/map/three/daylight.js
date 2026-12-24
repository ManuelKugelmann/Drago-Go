// The light of the 3D map through the day. Pure data. Colours as [r, g, b] 0–1.
// light: every colour is multiplied by it. haze: what far things fade into. sky: its blue overhead.
// mist: the same over the land, below the horizon, so that far land does not look like a lake. lamps: how brightly the windows shine (0–1). The night is blue and friendly, never black.
export const DAYLIGHT = {
    day: { light: [1.02, 1, 0.94], haze: [0.72, 0.83, 0.82], mist: [0.64, 0.77, 0.79], sky: [0.22, 0.50, 0.68], glow: [1.0, 0.91, 0.66], lamps: 0 },
    dusk: { light: [1.04, 0.85, 0.74], haze: [0.96, 0.66, 0.58], mist: [0.76, 0.63, 0.64], sky: [0.53, 0.48, 0.66], glow: [1.0, 0.80, 0.48], lamps: 0.7 },
    night: { light: [0.50, 0.60, 0.80], haze: [0.22, 0.38, 0.62], mist: [0.20, 0.31, 0.47], sky: [0.07, 0.15, 0.36], glow: [0.36, 0.54, 0.78], lamps: 1 }
};

/** Grey weather: every colour is multiplied by it (less so where snow lies, it makes the day brighter), the haze by the second one. */
const DULL = [0.86, 0.90, 0.95], PALE = [0.97, 1.0, 1.03];

const mix = (a, b, part) => a.map((one, i) => one + (b[i] - one) * part);
const grey = (color) => { const tone = 0.3 * color[0] + 0.55 * color[1] + 0.15 * color[2]; return PALE.map((part) => tone * part); };

/**
 * The light of a time of day in a weather (map/weather.js). -> as above, and weather: how sharp shadows are, clouds, fog and lying snow, each 0–1
 */
export function lightOf(daytime, { clouds, fog, white }) {
    const day = DAYLIGHT[daytime] ?? DAYLIGHT.day, dull = Math.max(Math.min(1, Math.max(0, (clouds - 0.45) / 0.5)), fog);
    const haze = mix(day.haze, grey(day.haze), 0.7 * dull), sky = mix(day.sky, haze, Math.min(1, 0.72 * dull + 0.28 * fog));
    return {
        light: mix(day.light, day.light.map((part, i) => part * DULL[i]), dull * (1 - 0.6 * white)), haze, sky, glow: mix(day.glow, haze, dull), mist: mix(mix(day.mist, grey(day.mist), 0.4 * dull), haze, fog), lamps: day.lamps,
        weather: [1 - 0.65 * dull, clouds, fog, white]
    };
}

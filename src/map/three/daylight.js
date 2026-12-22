// The light of the 3D map through the day. Pure data. Colours as [r, g, b] 0–1.
// light: every colour is multiplied by it. haze: what far things fade into. sky: its blue overhead.
// mist: the same over the land, below the horizon, so that far land does not look like a lake. lamps: how brightly the windows shine (0–1). The night is blue and friendly, never black.
export const DAYLIGHT = {
    day: { light: [1, 1, 1], haze: [0.72, 0.88, 0.95], mist: [0.66, 0.82, 0.78], sky: [0.28, 0.60, 0.90], lamps: 0 },
    dusk: { light: [1.04, 0.86, 0.74], haze: [0.98, 0.83, 0.70], mist: [0.85, 0.75, 0.60], sky: [0.63, 0.60, 0.80], lamps: 0.7 },
    night: { light: [0.52, 0.60, 0.84], haze: [0.29, 0.37, 0.58], mist: [0.25, 0.35, 0.51], sky: [0.13, 0.18, 0.38], lamps: 1 }
};

/** Grey weather: every colour is multiplied by it (less so where snow lies, it makes the day brighter), the haze by the second one. */
const DULL = [0.86, 0.90, 0.95], PALE = [0.97, 1.0, 1.03];
/** In thick fog one sees so much less far (shares of HAZE in scale.js); the dragons around the child are still to be seen. */
const FOG_REACH = [0.36, 0.2];

const mix = (a, b, part) => a.map((one, i) => one + (b[i] - one) * part);
const grey = (color) => { const tone = 0.3 * color[0] + 0.55 * color[1] + 0.15 * color[2]; return PALE.map((part) => tone * part); };

/**
 * The light of a time of day in a weather (map/weather.js). -> as above, and reach: the shares of the distance from which on, and at which, all is
 * haze; weather: how sharp shadows are, clouds, fog and lying snow, each 0–1
 */
export function lightOf(daytime, { clouds, fog, white }) {
    const day = DAYLIGHT[daytime] ?? DAYLIGHT.day, dull = Math.max(Math.min(1, Math.max(0, (clouds - 0.45) / 0.5)), fog);
    const haze = mix(day.haze, grey(day.haze), 0.7 * dull), sky = mix(day.sky, haze, Math.min(1, 0.72 * dull + 0.28 * fog));
    return {
        light: mix(day.light, day.light.map((part, i) => part * DULL[i]), dull * (1 - 0.6 * white)), haze, sky, mist: mix(mix(day.mist, grey(day.mist), 0.4 * dull), haze, fog), lamps: day.lamps,
        reach: FOG_REACH.map((part) => 1 - part * fog), weather: [1 - 0.65 * dull, clouds, fog, white]
    };
}

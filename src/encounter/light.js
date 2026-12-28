// The light of the hour and of the weather on a meeting place. Pure.
import { LIGHTS } from '../data/light.js';
import { PLACES } from '../data/meetings.js';
import { isWinter, winterLight } from '../kit/winter.js';

/** id: of data/scenes.js. time: 'day', 'dusk' or 'night'. weather: as in map/weather.js, for snow in golden light looks like sand. -> { place, dragon, things, motes, sun }, as in LIGHTS, and lamps: the picture of what shines there; by day it is LIGHTS.day itself.
 *  A place may have its own light, and its own for the dragon and the things there (`there` in meetings.js). */
export function lightOf(id, time, weather = null) {
    const light = weather && isWinter(weather) ? winterLight(time) : LIGHTS[time], { light: own, lamps = null } = PLACES[id] ?? {};
    return time === 'day' ? light : { ...light, ...own?.there?.[time], place: own?.[time] ?? light.place, lamps };
}

const OVERCAST = { from: 0.45, place: [0.88, 0.92, 0.97], dragon: [0.95, 0.97, 1], faded: 0.16, soft: 0.65 }; // clouds: from which share on, what they do to the light at most
const WET = 0.08; // so much darker is what rain has made wet
const FOG = { color: [0.86, 0.89, 0.92], near: 8.6, far: [260, 42] }; // it begins behind the dragon; how far one sees, without and with all of it: the hills stay as a pale edge
const mix = (from, to, share) => from + (to - from) * share;
/** How overcast it is, 0..1. */
export const greyOf = (clouds) => Math.max(0, (clouds - OVERCAST.from) / (1 - OVERCAST.from));

/**
 * weather: as in map/weather.js. -> the same light while the weather is friendly, else also direct: how much of the sun comes through, 0..1;
 * air: { color, near, far, share } of the fog; white: how much snow lies.
 */
export function weathered(light, { clouds, fog, rain, white }) {
    const grey = greyOf(clouds);
    if (!grey && !fog && !rain && !white) return light;
    const under = (colour, most, dark = 0) => [0, 1, 2].map((i) => colour[i] * mix(1, most[i], grey) * (1 - dark));
    return {
        ...light,
        place: [...under(light.place, OVERCAST.place, WET * rain), Math.min(1, (light.place[3] ?? 0) + OVERCAST.faded * grey)],
        dragon: [...under(light.dragon, OVERCAST.dragon), light.dragon[3] ?? 0],
        things: [...under(light.things, OVERCAST.dragon), light.things[3] ?? 0],
        direct: 1 - OVERCAST.soft * grey,
        air: fog ? { color: FOG.color.map((one, i) => one * light.place[i]), near: FOG.near, far: mix(...FOG.far, fog), share: fog } : null,
        white,
    };
}

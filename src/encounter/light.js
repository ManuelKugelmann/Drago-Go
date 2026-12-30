// The light of the hour and of the weather on a meeting place. Pure.
import { LIGHTS } from '../data/light.js';
import { PLACES } from '../data/meetings.js';
import { isWinter, winterLight } from '../kit/winter.js';

/** id: of data/scenes.js. time: 'day', 'dusk' or 'night'. weather: as in map/weather.js, for snow in golden light looks like sand. -> { place, dragon, things, motes, sun }, as in LIGHTS, lamps: the picture of what shines there, and hour: the light of the hour everywhere, whatever the place makes of it; by day it is LIGHTS.day itself.
 *  A place may have its own light, and its own for the dragon and the things there (`there` in meetings.js). */
export function lightOf(id, time, weather = null) {
    const light = weather && isWinter(weather) ? winterLight(time) : LIGHTS[time], { light: own, lamps = null } = PLACES[id] ?? {};
    return time === 'day' ? light : { ...light, ...own?.there?.[time], place: own?.[time] ?? light.place, hour: light.place, lamps };
}

const OVERCAST = { from: 0.45, place: [0.88, 0.92, 0.97], dragon: [0.95, 0.97, 1], faded: 0.34, soft: 0.65 }; // clouds: from which share on, what they do to the light at most
const WET = 0.08; // so much darker is what rain has made wet
const SKY = { dry: [0.72, 0.76, 0.82], wet: [0.6, 0.65, 0.72] }; // the colour of its clouds, by day: rain falls out of darker ones
const FOG = { color: [0.86, 0.89, 0.92], near: 8.6, far: [260, 42], faded: 2, dim: 0.6 }; // it begins behind the dragon; how far one sees, without and with all of it: the hills stay as a pale edge; by night it is greyer than the light (faded: times as the paintings) and darker (dim)
const mix = (from, to, share) => from + (to - from) * share;
/** How overcast it is, 0..1. */
export const greyOf = (clouds) => Math.max(0, (clouds - OVERCAST.from) / (1 - OVERCAST.from));

/** A golden light behind clouds: what red has more than blue is spread over all three. */
const COOLS = [-0.6, -0.2, 0.4], cooled = (colour, grey) => colour.slice(0, 3).map((one, i) => one + COOLS[i] * grey * Math.max(0, colour[0] - colour[2]));

/** The colour of the fog in this light. */
function misty({ hour, place }, clouds) {
    const own = hour ?? place, { 3: faded = 0 } = own, lit = cooled(own, clouds).map((one, i) => one * FOG.color[i]), grey = 0.3 * lit[0] + 0.59 * lit[1] + 0.11 * lit[2];
    return lit.map((one) => mix(one, grey, Math.min(1, faded * FOG.faded)) * (1 - FOG.dim * faded));
}

/**
 * weather: as in map/weather.js. -> the same light while the weather is friendly, else also direct: how much of the sun comes through, 0..1; sky: { share, color } of what covers the painted one (overcast.js);
 * air: { color, near, far, share } of the fog; white: how much snow lies.
 */
export function weathered(light, { clouds, fog, rain, white }) {
    const grey = greyOf(clouds);
    if (!grey && !fog && !rain && !white) return light;
    const under = (colour, most, dark = 0) => cooled(colour, grey).map((one, i) => one * mix(1, most[i], grey) * (1 - dark));
    return {
        ...light,
        place: [...under(light.place, OVERCAST.place, WET * rain), Math.min(1, (light.place[3] ?? 0) + OVERCAST.faded * grey)],
        dragon: [...under(light.dragon, OVERCAST.dragon), light.dragon[3] ?? 0],
        things: [...under(light.things, OVERCAST.dragon), light.things[3] ?? 0],
        direct: 1 - OVERCAST.soft * grey,
        sky: grey ? { share: grey, color: SKY.dry.map((one, i) => mix(one, SKY.wet[i], rain)) } : null,
        air: fog ? { color: misty(light, grey), near: FOG.near, far: mix(...FOG.far, fog), share: fog } : null,
        white,
    };
}

// The light of the hour on a meeting place.
import { LIGHTS } from '../data/light.js';
import { PLACES } from '../data/meetings.js';
import { daytime } from '../map/life.js';

/** id: of data/scenes.js. hour: 0 to 23. -> { place, dragon, motes }, as in LIGHTS, and lamps: the picture of what shines there; by day it is LIGHTS.day itself. Pure. */
export function lightOf(id, hour) {
    const time = daytime(hour), light = LIGHTS[time], { light: own, lamps = null } = PLACES[id] ?? {};
    return time === 'day' ? light : { ...light, place: own?.[time] ?? light.place, lamps };
}

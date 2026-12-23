// The light of the hour on a meeting place.
import { LIGHTS } from '../data/light.js';
import { PLACES } from '../data/meetings.js';
import { daytime } from '../map/life.js';

/** id: of data/scenes.js. hour: 0 to 23. -> { place, dragon, motes }, as in LIGHTS; by day it is LIGHTS.day itself. Pure. */
export function lightOf(id, hour) {
    const time = daytime(hour), own = PLACES[id]?.light?.[time];
    return own ? { ...LIGHTS[time], place: own } : LIGHTS[time];
}

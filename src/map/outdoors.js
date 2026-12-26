// The weather outside as the map knows it just now, for places under the same sky that are opened over the map (farm/farm.js).
// Only in memory: it follows from where the child is and is never stored.
import { FAIR } from './weather.js';

let sky = FAIR;

/** As in weather.js; friendly as long as nobody knows better. */
export const skyOutside = () => sky;
export function tellSky(weather) { sky = weather; }

// The weather outside as the map knows it just now, for what the home shows of it (base/hollow/hollow.js), and the sky of the hollow world.
// Only in memory: it follows from where the child is and is never stored.
import { FAIR } from './weather.js';

let sky = FAIR;

/** As in weather.js; friendly as long as nobody knows better. */
export const skyOutside = () => sky;
export function tellSky(weather) { sky = weather; }

/** Where garden, field, market, station and all games lie: in the hollow world, where no season and no weather from outside comes in. */
export const skyInside = () => FAIR;

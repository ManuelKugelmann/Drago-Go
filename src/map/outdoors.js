// The weather outside as the map knows it just now, for what the home shows of it (base/hollow/hollow.js), and the sky of the hollow world.
// Only in memory: it follows from where the child is and is never stored.
import { FAIR } from './weather.js';

let sky = FAIR;

/** As in weather.js; friendly as long as nobody knows better. */
export const skyOutside = () => sky;
export function tellSky(weather) { sky = weather; }

const ICY = { ...FAIR, white: 1 };
let lives = null, home = false;
const icy = () => lives === 'ice' && !home;

/** Who lives in the valley of the hollow world the child is in on the map (data/hollowWorld.js), null outside. */
export function tellValley(kind) { lives = kind; }
/** The child is in the home now, which lies in none of them, wherever on the map it was opened. */
export function tellHome(is) { home = is; }

/** Where garden, field, market, station and all games lie: in the hollow world, where no season and no weather from outside comes in. Only among the ice dragons snow lies, always: where a game behind a portal there can be white, it is (games/in-snow.js). */
export const skyInside = () => (icy() ? ICY : FAIR);

/** kind: of a dragon. -> in whose land a game lies that shows the land of the dragon that goes along: behind a portal in a valley in the land of those who live there, whoever goes along; at home, outside and at the lake, which is for all, in its own. */
export const landInside = (kind) => (!home && lives) || kind;

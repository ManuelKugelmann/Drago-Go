// How what lies behind the built land of the 3D map is seen: the country (country.js) and the mountains (panorama.js) come from a coarse picture of the
// heights (relief.js), sink behind the curve of the earth, and are painted taller than they are. Pure.

/** The level of the coarse heights: a piece is some 200 km wide, one of its points 400 m. */
export const RIDGE_ZOOM = 7;
/** Pieces this near are fetched: mostly one or two, and they reach as far as anything can be seen. */
export const RIDGE_FETCH_M = 40_000;
/** When the child has gone this far, what lies behind the built land is looked at anew. */
export const LOOK_AGAIN_M = 250;

/** Here the built land ends (view/solid/world.js), and the country behind it begins (country.js). */
export const RIM_M = 640;
/** How high over the child the eye usually is. */
export const EYE_M = 115;
/** Twice the radius of the earth, a little more because the air bends the light: far things sink behind the curve. */
const CURVE_M = (2 * 6_371_000) / 0.87;

/** Far hills are painted taller than they are, as one remembers them; what is tall already grows little. Angles over the horizon. */
const TIMES = 2.5, TALLEST = (13 * Math.PI) / 180;
export const taller = (angle, times = TIMES) => (angle <= 0 ? angle : TALLEST * (1 - Math.exp((-angle * times) / TALLEST)));

/** How steep one looks up from the eye to a place so high (both over the sea) and so far away; below 0: down to it. */
export const riseTo = (there, eye, away) => (there - eye - away ** 2 / CURVE_M) / away;

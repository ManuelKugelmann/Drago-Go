// What moves in a painting by itself, by the clock: its water ripples, what grows sways and bends under gusts, its clouds billow and their shadows
// drift over the land (stage.js draws it, by the small picture of what moves there: scripts/living-places.py, data/living.js). Pure.
// The stage is told angles that go round, never the seconds themselves: a number that only grows would break up on a graphics chip of medium precision.

const ROUND = Math.PI * 2;
const PACES = [1.3, 0.8, 1.1, 0.33]; // radians a second: two for the ripples, the sway of what stands, the gusts that run over it (as on the map: plant-materials.js)
const DRIFT = 0.07;                  // the same for the shadows of the clouds
const DRAUGHT = 0.4;                 // so much of a fair day's wind there is under the vault of the hollow world
const CALM = 0.4, BLOWN = 3;         // how much what stands sways without any wind, and how much more with all of it: 1 on a fair day (weather.js)
const SHADE = 0.1;                   // so much darker the ground is under a cloud, in full sun

const turned = (seconds, pace) => (seconds * pace) % ROUND;

/**
 * seconds: of any clock that goes on. open: the place lies under the open sky; sun: how much of the direct sun is there, 0..1; wind: of the weather, 0..1.
 * -> { waves: four angles, air: [the angle of the clouds' shadows, how strong the wind is, how dark those shadows are, how much the clouds billow] }
 */
export function livingAt(seconds, { open = true, sun = 1, wind = 0.2 } = {}) {
    return { waves: PACES.map((pace) => turned(seconds, pace)), air: [turned(seconds, DRIFT), open ? CALM + BLOWN * wind : DRAUGHT, open ? SHADE * Math.max(0, Math.min(1, sun)) : 0, open ? 1 : 0] };
}

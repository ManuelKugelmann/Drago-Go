// Where a dragon on its bones is rounder, slimmer, larger or somewhere else than its painting: the places for swell (body.js), px of the painting. Pure.
import { ON_HEAD, placesOf } from '../shape.js';
import { moved } from './skin.js';

const BELLY_REACH = 215; // px of the painting
const NEARER = { head: [11, 190], tail: [7, 210] }; // px of the painting the head goes against the way of the eye, and the tail with it; how far round them

/** pose: of poseOf (pose.js). body: of body.js. The rest as for drawRig. */
export function placesIn({ joints: { neck, tail }, face }, pose, body, { spots = [], snout = [], spotAt, cell, aside = 0 }) {
    const middle = moved(pose.body[0], [(tail[0][0] + 3 * neck[0][0]) / 4, (tail[0][1] + neck[0][1]) / 2]);
    const all = [...spots, ...snout], onHead = all.filter(({ at }) => ON_HEAD.has(at)), others = all.filter(({ at }) => !ON_HEAD.has(at));
    const spotOn = (move) => (name) => { const at = spotAt(name); return at && moved(move, at); };
    const places = [[...middle, BELLY_REACH, body.belly], ...placesOf(onHead, spotOn(pose.head), cell * (1 + body.head)), ...placesOf(others, spotOn(pose.body[0]), cell)].filter(([, , , share, right, down]) => share || right || down);
    if (aside) places.push([...moved(pose.head, face.at), NEARER.head[1], 0, -NEARER.head[0] * aside], [...moved(pose.body.at(-1), tail.at(-1)), NEARER.tail[1], 0, NEARER.tail[0] * aside]);
    return places;
}

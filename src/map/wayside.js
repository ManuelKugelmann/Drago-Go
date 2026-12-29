// Signposts, gates and springs beside the ways of the hollow world (data/wayside.js): where they stand, which valley a signpost shows, where a gate leads, and the question about the points of the compass. Pure.
import { HOLLOW } from '../data/hollowWorld.js';
import { COMPASS, GATE_PAIRS, WAYSIDE, WAYSIDE_THINGS, WAYSIDE_WORDS } from '../data/wayside.js';
import { shuffled } from '../tasks/chance.js';
import { distanceMeters } from './geo.js';
import { placeAt } from './valleys.js';

const CHOICES = 4;
const valleyOf = (id) => HOLLOW.valleys.find((one) => one.id === id);
const PLACES = Object.entries(WAYSIDE).flatMap(([id, things]) => Object.entries(things).map(([kind, [dx, dy]]) => { const { x, y } = valleyOf(id); return { key: `${kind}:${id}`, kind, id, ...placeAt([x + dx, y + dy]) }; }));
export const waysideAt = (kind, id) => PLACES.find((one) => one.kind === kind && one.id === id);
/** What stands around a place, as places of the map (places.js), the nearest first. */
export const waysideAround = (me, radius) => PLACES.map((place) => ({ ...place, distance: distanceMeters(me, place) })).filter(({ distance }) => distance <= radius).sort((a, b) => a.distance - b.distance);
/** Whether something that grows there would hide one of them. */
export const besideWayside = (spot) => PLACES.some((one) => distanceMeters(spot, one) <= WAYSIDE_THINGS[one.kind].bare);

/** The valley the gate of this one leads to. */
export const gateTo = (id) => GATE_PAIRS.find((pair) => pair.includes(id)).find((other) => other !== id);

/** The valley a signpost shows: the nearest one the child has not found yet, or, when all are found, another one every day. found: ids; day: any number that is another one tomorrow. */
export function shownFrom(id, found, day) {
    const here = valleyOf(id), others = HOLLOW.valleys.filter((one) => one.id !== id).sort((a, b) => Math.hypot(a.x - here.x, a.y - here.y) - Math.hypot(b.x - here.x, b.y - here.y));
    return (others.find((one) => !found.includes(one.id)) ?? others[day % others.length]).id;
}

/** Which point of the compass (COMPASS) one valley is from another. */
export function directionOf(from, to) {
    const [a, b] = [valleyOf(from), valleyOf(to)];
    return (Math.round(Math.atan2(b.x - a.x, b.y - a.y) / (Math.PI / 4)) + COMPASS.length) % COMPASS.length;
}
const named = (id) => valleyOf(id).name.replace(/^das /, '');

/** In which direction the other valley lies, to be picked out of four. */
export function compassTask(from, to, random) {
    const right = directionOf(from, to), [answer, where] = COMPASS[right], { compass, why } = WAYSIDE_WORDS.sign;
    const others = shuffled(random, COMPASS.map(([name]) => name).filter((name) => name !== answer)).slice(0, CHOICES - 1);
    return { input: 'choice', question: compass(`Das ${named(to)}`, named(from), where), answer, choices: shuffled(random, [answer, ...others]), why: why(where, answer) };
}

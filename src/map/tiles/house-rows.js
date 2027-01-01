// The houses of one piece as the land survey has measured them, in a file of their own (public/map/houses.bin, made by scripts/area/houses.mjs; area.js reads it). They take the
// place of those on the map, whose roofs nobody knows; only churches, towers and what the survey does not have stay from there. Pure.
//
// A row of whole numbers, low bits first, seven to a byte (`signed` ones folded): how many houses the map has there; how many of them stay, and which (each as the step from the one before);
// how many colours, and each as its length and its letters; how many houses, and for each of them: the number of its colour (0: none), 1 if it stands in a row with the one before it and has the same roof, how many parts, and for each part:
//   how high its walls are (STEP_M); how many corners its roof has, 0 for a flat one;
//   flat: how many rings, each as how many corners, and the signed step to each from the one before (to the right, down: HOUSE_STEPS across the piece)
//   else: each corner as such a step, and a third one up (STEP_M above the walls); how many planes, for each how many rings, for each how many corners and the signed steps between their numbers

/** Places inside a piece are counted in so many steps, some twenty centimetres each; heights in metres. */
export const HOUSE_STEPS = 8192, STEP_M = 0.2;

import { boxOf } from './decode.js';
import { middle, signedArea } from '../three/rings.js';
import { underRoof } from '../three/survey.js';

function reader(bytes) {
    let at = 0;
    const next = () => { let value = 0, by = 1, byte; do { byte = bytes[at++]; value += (byte & 127) * by; by *= 128; } while (byte > 127); return value; };
    const signed = () => { const value = next(); return value % 2 ? -(value + 1) / 2 : value / 2; };
    return { next, signed, text: (long) => String.fromCharCode(...bytes.subarray(at, (at += long))) };
}

/** things: of the map, as decodeTile() gives them. -> the same with the houses of the survey in the place of those it knows; as they are if the two do not belong together */
export function withSurvey(things, bytes, tile, frame) {
    if (!bytes?.length) return things;
    const { next, signed, text } = reader(bytes), { left, top, size } = frame.ofTile(tile.x, tile.y, tile.z), step = size / HOUSE_STEPS, isHouse = ({ layer, kind }) => layer === 'building' && kind === 'area';
    if (next() !== things.filter(isHouse).length) return things; // another map than the one it was made for
    const stay = new Set(), repeat = (times, run) => Array.from({ length: times }, run);
    let nth = -1, x = 0, y = 0, row = null;
    repeat(next(), () => stay.add(nth += next()));
    const colours = [undefined, ...repeat(next(), () => text(next()))], found = [];
    const corner = () => { x += signed(); y += signed(); return [left + x * step, top - y * step]; };
    repeat(next(), () => {
        const colour = colours[next()], inRow = next() === 1, parts = repeat(next(), () => {
            const wall = next() * STEP_M, corners = next();
            if (!corners) return { wall, rings: repeat(next(), () => repeat(next(), corner)) };
            let z = 0, number = 0;
            const points = repeat(corners, () => [...corner(), (z += signed()) * STEP_M]), planes = repeat(next(), () => repeat(next(), () => repeat(next(), () => (number += signed()))));
            return { wall, roof: { points, planes } };
        });
        const like = middle(parts[0].rings?.[0] ?? parts[0].roof.points); // all parts of a house have one colour, and the land under them is that in one place
        if (!inRow || !row) row = like;
        const all = parts.map(({ wall, rings, roof }) => { const under = roof && underRoof(roof); return { wall, rings: rings ?? under?.rings, roof: under && { ...roof, rise: under.rise } }; }).filter((one) => one.rings);
        const area = all.reduce((sum, one) => sum + Math.abs(signedArea(one.rings[0])), 0), high = Math.max(...all.map((one) => one.wall)); // of the whole house: what its walls are made of goes by that
        for (const { wall, rings, roof } of all) {
            found.push({ layer: 'building', class: undefined, kind: 'area', parts: [rings], box: boxOf(rings[0]), props: { render_height: wall + (roof?.rise ?? 0), colour, survey: { wall, roof, like, row, area, high } } });
        }
    });
    let at = -1;
    return [...things.filter((one) => !isHouse(one) || stay.has(++at)), ...found];
}

/** What the page has to know of a house, whose roof it never draws. */
export const withoutRoof = (thing) => (thing.props.survey ? { ...thing, props: { render_height: thing.props.render_height, colour: thing.props.colour } } : thing);

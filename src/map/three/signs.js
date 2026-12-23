// The names of the streets: which of them are written on the 3D map, and where. The places are fixed, so a name
// does not wander along with the child. Pure.
import { distanceToLine } from '../tiles/ask.js';

/** So many signs stand around the child at the most, and none farther away than this. */
export const MOST_SIGNS = 24, SIGNS_M = 340;
/** Signs stand at least this far apart; the same name comes again only after the second distance. */
const APART_M = 55, AGAIN_M = 120;
/** A shorter stretch of street gets no sign of its own. */
const SHORTEST_M = 45;
/** Large streets first: where there is no room for all, their names stay. */
const RANK = ['primary', 'secondary', 'tertiary', 'minor', 'service', 'track', 'path', 'trunk'];
/** Single letters are the ways of an airfield. */
const SHORTEST_NAME = 2;
/** A letter takes about so many metres of the street. A name that finds no room is written smaller, but no smaller than this share. */
const LETTER_M = 2.9, SMALLEST = 0.62;
/** A name keeps so far from both ends of its street, or it runs into the crossing. */
const END_M = 9;
/** So sharp a bend (turn per metre) no name follows. */
const MOST_BEND = 0.012;

const lengthOf = (line) => line.reduce((sum, [x, y], i) => sum + (i ? Math.hypot(x - line[i - 1][0], y - line[i - 1][1]) : 0), 0);

/** The point after so many metres of a line. */
function along(line, metres) {
    let left = metres;
    for (let i = 1; i < line.length; i++) {
        const dx = line[i][0] - line[i - 1][0], dy = line[i][1] - line[i - 1][1], step = Math.hypot(dx, dy);
        if (step >= left && step > 0) return [line[i - 1][0] + (dx * left) / step, line[i - 1][1] + (dy * left) / step];
        left -= step;
    }
    return line[line.length - 1];
}

/** Where a name of this length lies best on a line: near this middle, but where the street runs straightest. room: metres it has for itself. */
function lieAt(line, middle, room, long) {
    let best = null;
    for (const share of [0, -0.25, 0.25, -0.5, 0.5]) {
        const at = middle + share * (room - long), [[ax, ay], [x, y], [bx, by]] = [at - long / 2, at, at + long / 2].map((s) => along(line, Math.max(0, s)));
        const turn = Math.atan2(by - ay, bx - ax), before = Math.atan2(y - ay, x - ax), after = Math.atan2(by - y, bx - x), bend = (Math.atan2(Math.sin(after - before), Math.cos(after - before)) * 2) / long;
        if (!best || Math.abs(bend) < Math.abs(best.bend) - 0.0005) best = { x, y, turn, bend };
    }
    return best;
}

/** Whether a sign may stand here beside those that stand already. */
const roomFor = (sign, others) => others.every((one) => { const away = Math.hypot(one.x - sign.x, one.y - sign.y); return away >= (one.name === sign.name ? AGAIN_M : APART_M); });

/** names: the named ways of a map piece (layer transportation_name); edges: [x0, y0, x1, y1] of the piece; bridges: bridgesOf(), a name would lie under them. -> [{ name, x, y, turn: the direction of the street there, bend: its turn per metre, size: 1 or less }] */
export function signsOf(names, [x0, y0, x1, y1], bridges = []) {
    const covered = ({ x, y, turn }, long) => bridges.some(({ line, width }) => [-0.5, -0.25, 0, 0.25, 0.5].some((part) => distanceToLine(x + Math.cos(turn) * long * part, y + Math.sin(turn) * long * part, line) < width / 2 + 1));
    const places = [];
    for (const { kind: form, class: kind, parts, props } of names) {
        // some names belong to a junction, a single point
        if (form !== 'line') continue;
        // a passage inside a house or a tunnel is not to be seen from here
        if (!(props.name?.length >= SHORTEST_NAME) || !RANK.includes(kind) || props.brunnel === 'tunnel' || props.indoor || (kind === 'path' && props.subclass !== 'pedestrian')) continue;
        for (const line of parts) {
            const length = lengthOf(line);
            if (length < SHORTEST_M) continue;
            for (let i = 0, count = Math.max(1, Math.floor((length - 2 * END_M) / AGAIN_M)), room = (length - 2 * END_M) / count; i < count; i++) {
                const size = Math.min(1, room / (props.name.length * LETTER_M));
                if (size < SMALLEST) continue;
                const sign = { name: props.name, ...lieAt(line, END_M + room * (i + 0.5), room, props.name.length * LETTER_M * size), size };
                if (Math.abs(sign.bend) > MOST_BEND || covered(sign, props.name.length * LETTER_M * size)) continue;
                if (sign.x >= x0 && sign.y >= y0 && sign.x < x1 && sign.y < y1) places.push({ sign, rank: RANK.indexOf(kind), length });
            }
        }
    }
    places.sort((a, b) => a.rank - b.rank || b.length - a.length || a.sign.x - b.sign.x);
    const signs = [];
    for (const { sign } of places) if (roomFor(sign, signs)) signs.push(sign);
    return signs;
}

/** The signs around the child, the nearest first. all: those of several pieces, which know nothing of each other. */
export function signsAround(all, x, y) {
    const near = all.map((sign) => ({ sign, away: Math.hypot(sign.x - x, sign.y - y) })).filter(({ away }) => away <= SIGNS_M).sort((a, b) => a.away - b.away), signs = [];
    for (const { sign } of near) if (signs.length < MOST_SIGNS && roomFor(sign, signs)) signs.push(sign);
    return signs;
}

/**
 * Which cell of the picture a name is painted in. One that is still written keeps its cell, so only new names have to be painted.
 * cells: Map name -> cell, brought in line with the names here. -> the names that are new
 */
export function keepCells(names, cells) {
    const wanted = new Set(names);
    for (const name of [...cells.keys()]) if (!wanted.has(name)) cells.delete(name);
    const taken = new Set(cells.values()), fresh = [...wanted].filter((name) => !cells.has(name));
    let free = 0;
    for (const name of fresh) {
        while (taken.has(free)) free++;
        cells.set(name, free++);
    }
    return fresh;
}

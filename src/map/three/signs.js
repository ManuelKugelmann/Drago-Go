// The names of the streets: which of them get a sign on the 3D map, and where it stands. The places are fixed, so a sign
// does not wander along with the child. Pure.
import { WAY_M } from './scale.js';

/** So many signs stand around the child at the most, and none farther away than this. */
export const MOST_SIGNS = 24, SIGNS_M = 340;
/** Signs stand at least this far apart; the same name comes again only after the second distance. */
const APART_M = 55, AGAIN_M = 190;
/** A shorter stretch of street gets no sign of its own. */
const SHORTEST_M = 45;
/** Large streets first: where there is no room for all, their names stay. */
const RANK = ['primary', 'secondary', 'tertiary', 'minor', 'service', 'track', 'path', 'trunk'];
/** Up to this many letters stand in one line. */
const LINE = 16;

const lengthOf = (line) => line.reduce((sum, [x, y], i) => sum + (i ? Math.hypot(x - line[i - 1][0], y - line[i - 1][1]) : 0), 0);

/** The point after so many metres of a line, and the direction there. */
function along(line, metres) {
    let left = metres;
    for (let i = 1; i < line.length; i++) {
        const dx = line[i][0] - line[i - 1][0], dy = line[i][1] - line[i - 1][1], step = Math.hypot(dx, dy);
        if (step >= left && step > 0) return [line[i - 1][0] + (dx * left) / step, line[i - 1][1] + (dy * left) / step, dx / step, dy / step];
        left -= step;
    }
    return null;
}

/** Whether a sign may stand here beside those that stand already. */
const roomFor = (sign, others) => others.every((one) => { const away = Math.hypot(one.x - sign.x, one.y - sign.y); return away >= (one.name === sign.name ? AGAIN_M : APART_M); });

/** names: the named ways of a map piece (layer transportation_name); edges: [x0, y0, x1, y1] of the piece. -> [{ name, x, y }] */
export function signsOf(names, [x0, y0, x1, y1]) {
    const places = [];
    for (const { kind: form, class: kind, parts, props } of names) {
        // some names belong to a junction, a single point
        if (form !== 'line') continue;
        // a passage inside a house or a tunnel is not to be seen from here
        if (!props.name || !RANK.includes(kind) || props.brunnel === 'tunnel' || props.indoor || (kind === 'path' && props.subclass !== 'pedestrian')) continue;
        for (const line of parts) {
            const length = lengthOf(line);
            if (length < SHORTEST_M) continue;
            for (let i = 0, count = Math.max(1, Math.round(length / AGAIN_M)); i < count; i++) {
                const [x, y, dx, dy] = along(line, (length * (i + 0.5)) / count) ?? line[0];
                // at the edge of the street, not in the middle
                const side = (WAY_M[kind] ?? 4) / 2 + 0.5, sign = { name: props.name, x: x + dy * side, y: y - dx * side };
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

/** A long name in two lines, broken where it has a gap or a hyphen, as evenly as possible. */
export function nameLines(name) {
    if (name.length <= LINE) return [name];
    let best = [name], longest = name.length;
    for (let i = 1; i < name.length; i++) {
        if (name[i - 1] !== ' ' && name[i - 1] !== '-') continue;
        const lines = [name.slice(0, i).trim(), name.slice(i)], most = Math.max(...lines.map((line) => line.length));
        if (most < longest) { best = lines; longest = most; }
    }
    return best;
}

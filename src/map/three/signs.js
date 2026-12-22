// The names of the streets: which of them are written on the 3D map, and where. The places are fixed, so a name
// does not wander along with the child. Pure.
/** So many signs stand around the child at the most, and none farther away than this. */
export const MOST_SIGNS = 24, SIGNS_M = 340;
/** Signs stand at least this far apart; the same name comes again only after the second distance. */
const APART_M = 55, AGAIN_M = 190;
/** A shorter stretch of street gets no sign of its own. */
const SHORTEST_M = 45;
/** Large streets first: where there is no room for all, their names stay. */
const RANK = ['primary', 'secondary', 'tertiary', 'minor', 'service', 'track', 'path', 'trunk'];
/** Single letters are the ways of an airfield. */
const SHORTEST_NAME = 3;
/** A name lies along this many metres of its street, to either side of its middle. */
const HALF_M = 16;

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

/** Whether a sign may stand here beside those that stand already. */
const roomFor = (sign, others) => others.every((one) => { const away = Math.hypot(one.x - sign.x, one.y - sign.y); return away >= (one.name === sign.name ? AGAIN_M : APART_M); });

/** names: the named ways of a map piece (layer transportation_name); edges: [x0, y0, x1, y1] of the piece. -> [{ name, x, y, turn: the direction of the street there }] */
export function signsOf(names, [x0, y0, x1, y1]) {
    const places = [];
    for (const { kind: form, class: kind, parts, props } of names) {
        // some names belong to a junction, a single point
        if (form !== 'line') continue;
        // a passage inside a house or a tunnel is not to be seen from here
        if (!(props.name?.length >= SHORTEST_NAME) || !RANK.includes(kind) || props.brunnel === 'tunnel' || props.indoor || (kind === 'path' && props.subclass !== 'pedestrian')) continue;
        for (const line of parts) {
            const length = lengthOf(line);
            if (length < SHORTEST_M) continue;
            for (let i = 0, count = Math.max(1, Math.round(length / AGAIN_M)); i < count; i++) {
                const middle = (length * (i + 0.5)) / count, [x, y] = along(line, middle), [ax, ay] = along(line, middle - HALF_M), [bx, by] = along(line, middle + HALF_M);
                const sign = { name: props.name, x, y, turn: Math.atan2(by - ay, bx - ax) };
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

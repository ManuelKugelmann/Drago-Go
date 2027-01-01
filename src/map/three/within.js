// Houses that stand inside another one: the map draws some large buildings twice, as a whole and once more in parts. Pure.
import { inside, signedArea } from './rings.js';

const CELL_M = 40, GRID = 8;
/** A house stands inside another with nearly all of itself, or beside it; hardly anything lies between the two. */
const INSIDE = 0.85;

export const boxOf = (ring) => {
    const xs = ring.map((p) => p[0]), ys = ring.map((p) => p[1]);
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
};
const covers = ([ring, ...holes], x, y) => inside(x, y, ring) && !holes.some((hole) => inside(x, y, hole));

/** The share of a house that lies in another one, 0 to 1. Both: { rings, box } */
export function shareIn({ rings, box: [x0, y0, x1, y1] }, other) {
    let all = 0, shared = 0;
    for (let i = 0; i < GRID; i++) for (let k = 0; k < GRID; k++) {
        const x = x0 + ((i + 0.5) / GRID) * (x1 - x0), y = y0 + ((k + 0.5) / GRID) * (y1 - y0);
        if (!covers(rings, x, y)) continue;
        all++;
        if (covers(other.rings, x, y)) shared++;
    }
    return all ? shared / all : 0;
}

/**
 * Marks as `gone` what stands inside a larger house and is not higher: nothing of it can be seen but its walls and eaves,
 * where they poke out of the larger one. Towers and the parts of churches stay, and
 * what stands on its roof. built: how high the walls of a house are drawn.
 */
export function dropInner(houses, built) {
    const all = houses.map((house) => ({ house, rings: house.rings, box: boxOf(house.rings[0]), area: Math.abs(signedArea(house.rings[0])) })), cells = new Map();
    const cellOf = (metres) => Math.floor(metres / CELL_M);
    for (const one of all) {
        const [x0, y0, x1, y1] = one.box;
        for (let i = cellOf(x0); i <= cellOf(x1); i++) for (let k = cellOf(y0); k <= cellOf(y1); k++) {
            const key = `${i}:${k}`;
            if (!cells.has(key)) cells.set(key, []);
            cells.get(key).push(one);
        }
    }
    for (const one of all) {
        const { house, box, area } = one, x = (box[0] + box[2]) / 2, y = (box[1] + box[3]) / 2;
        if (house.church || house.top) continue;
        house.gone ||= cells.get(`${cellOf(x)}:${cellOf(y)}`).some((other) => other !== one && !other.house.gone && other.area >= area
            && other.house.base <= house.base && house.base < other.house.height && built(house.height) <= built(other.house.height)
            && other.box[0] <= x && other.box[2] >= x && other.box[1] <= y && other.box[3] >= y && shareIn(one, other) >= INSIDE);
    }
}

// How far every point of the land lies from the edge of what is dug away: less than nought inside a hole, more in the ground. One net of points over the whole land, DIG.fine of them along
// a cell, whoever asks. Where the shovel cut through a cell its points are stored (cells.js: `dug`); everywhere else they follow from the clods of the cells that are gone. Pure.
import { DIG } from '../data/land.js';
import { cellAt, dugIn, isGround } from './cells.js';

const SIGNS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+-', MIDDLE = (SIGNS.length - 1) / 2; // one sign for a point
const KEPT = 24000; // cells whose clods are remembered
const { fine: FINE, far: FAR } = DIG, POINTS = FINE * FINE;

/** Where the points of a cell lie in it, row by row. */
export const NET = Array.from({ length: POINTS }, (_, n) => [(n % FINE + 0.5) / FINE, (Math.floor(n / FINE) + 0.5) / FINE]);
const all = (far) => new Float32Array(POINTS).fill(far), SOLID = all(FAR), OPEN = all(-FAR);

/** The points of a cell as they are stored, and back. More open is never written as less open. */
export const written = (points) => Array.from(points, (far) => SIGNS[Math.round((Math.max(-FAR, Math.min(FAR, far)) / FAR + 1) * MIDDLE)]).join('');
export const read = (text) => Float32Array.from(text, (sign) => (SIGNS.indexOf(sign) / MIDDLE - 1) * FAR);

const keyOf = (x, y) => (x + 2e6) * 8e6 + y + 2e6;
/** ask(land, x, y), remembered for as long as the land's cells stay what they are: a stroke of the shovel asks for the same ones again and again. */
export function remembered(ask) {
    let of = {}, known = new Map();
    return (land, x, y) => {
        if (of.cells !== land.cells || of.hits !== land.hits || of.things !== land.things) [of, known] = [land, new Map()];
        const key = keyOf(x, y);
        let one = known.get(key);
        if (one === undefined) known.set(key, one = ask(land, x, y));
        return one;
    };
}

/**
 * ground: of ground.js; clods: of clods.js; soil(cell): whether it is natural ground, or earth that was set back. ->
 *   apart(x, y, is)    for the points of a cell: how far each lies from the clods of all cells for which is(x, y) holds; less than nought in one of them
 *   natural(land, x, y) the points of a cell as they are without the shovel's cut: holes have the shape of their clods
 *   at(land, x, y)     the points of a cell as they are now
 */
export function createField({ ground, clods, soil }) {
    const sites = new Map();
    function siteOf(x, y) {
        const key = keyOf(x, y);
        let site = sites.get(key);
        if (!site) {
            if (sites.size > KEPT) sites.clear();
            sites.set(key, site = clods.siteOf(x, y));
        }
        return site;
    }
    function apart(x, y, is) {
        const flags = [], round = []; // the cells round it, and whose they are
        for (let v = y - 1; v <= y + 1; v++) for (let u = x - 1; u <= x + 1; u++) { flags.push(is(u, v)); round.push(siteOf(u, v)); }
        if (flags.every((one) => one === flags[0])) return flags[0] ? OPEN : SOLID;
        return Float32Array.from(NET, ([u, v]) => {
            const px = x + u, py = y + v;
            let own = 0, near = Infinity, least = FAR;
            round.forEach(([sx, sy], n) => { const far = (sx - px) ** 2 + (sy - py) ** 2; if (far < near) [near, own] = [far, n]; });
            const [ox, oy] = round[own];
            round.forEach(([sx, sy], n) => { if (flags[n] !== flags[own]) least = Math.min(least, ((sx - px) ** 2 + (sy - py) ** 2 - near) / (2 * Math.hypot(sx - ox, sy - oy))); });
            return flags[own] ? -least : least;
        });
    }
    /** Whether a cell of the ground is gone. The air over a pit counts with it, so that its walls stand upright to the lawn. */
    const gone = remembered((land, x, y) => {
        const lawn = ground.lawnAt(x);
        return y >= lawn - 2 && !soil(cellAt(ground, land, x, Math.max(y, lawn)));
    });
    const natural = remembered((land, x, y) => (y < ground.lawnAt(x) - 4 ? SOLID : apart(x, y, (u, v) => gone(land, u, v))));
    const at = (land, x, y) => { const cut = dugIn(land, x, y); return cut ? read(cut) : natural(land, x, y); };
    return { apart, natural, at };
}

/** Whether two cells look the same: further from the edge than from one point to the next it does not matter how far. */
export const alike = (one, other) => one.every((far, n) => Math.abs(far - other[n]) < 0.5 / MIDDLE || (far * other[n] > 0 && Math.min(Math.abs(far), Math.abs(other[n])) > 1 / FINE));

/** How much of a cell is dug away, 0 .. 1. */
export const openShare = (points) => points.reduce((sum, far) => sum + (far < 0), 0) / POINTS;

// How far every point of the land lies from the edge of what is dug away: less than nought inside a hole, more in the ground. One net of points over the whole land, DIG.fine of them along
// a cell, whoever asks. Where the shovel cut through a cell its points are stored (cells.js: `dug`); everywhere else they follow from the clods of the cells that are gone. Pure.
import { DIG } from '../data/land.js';
import { cellAt, dugIn, isGround } from './cells.js';

const SIGNS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+-', MIDDLE = (SIGNS.length - 1) / 2; // one sign for a point
const KEPT = 24000; // cells that are remembered: every picture asks for the same ones again
const { fine: FINE, far: FAR } = DIG, POINTS = FINE * FINE, FOOTS = FINE + 1; // points up or down from the middle of a cell in which its floor is looked for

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
        if (one === undefined) {
            if (known.size > KEPT) known.clear();
            known.set(key, one = ask(land, x, y));
        }
        return one;
    };
}

/**
 * ground: of ground.js; clods: of clods.js; soil(cell): whether it is natural ground, or earth that was set back. ->
 *   apart(x, y, is)    for the points of a cell: how far each lies from the clods of all cells for which is(x, y) holds; less than nought in one of them.
 *                       Cells for which it is null are left out: the points there go by the nearest of the others
 *   natural(land, x, y) the points of a cell as they are without the shovel's cut: holes have the shape of their clods
 *   at(land, x, y)     the points of a cell as they are now
 *   floorAt(land, x, y) where the ground of a hole begins at x, near the line y somebody stands on, or null: there is no hole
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
        const told = flags.filter((one) => one !== null);
        if (told.every((one) => one === told[0])) return told[0] ? OPEN : SOLID;
        return Float32Array.from(NET, ([u, v]) => {
            const px = x + u, py = y + v;
            let own = 0, near = Infinity, least = FAR;
            round.forEach(([sx, sy], n) => { const far = (sx - px) ** 2 + (sy - py) ** 2; if (far < near && flags[n] !== null) [near, own] = [far, n]; });
            const [ox, oy] = round[own];
            round.forEach(([sx, sy], n) => { if (flags[n] !== null && flags[n] !== flags[own]) least = Math.min(least, ((sx - px) ** 2 + (sy - py) ** 2 - near) / (2 * Math.hypot(sx - ox, sy - oy))); });
            return flags[own] ? -least : least;
        });
    }
    /** Whether a cell of the ground is gone; null: a piece was built there, that is neither. The air over a pit counts with it, so that its walls stand upright to the lawn. */
    const gone = remembered((land, x, y) => {
        const lawn = ground.lawnAt(x);
        if (y < lawn - 2) return false;
        const cell = cellAt(ground, land, x, Math.max(y, lawn));
        return soil(cell) ? false : isGround(cell) ? null : true;
    });
    const natural = remembered((land, x, y) => (y < ground.lawnAt(x) - 4 ? SOLID : apart(x, y, (u, v) => gone(land, u, v))));
    const at = (land, x, y) => { const cut = dugIn(land, x, y); return cut ? read(cut) : natural(land, x, y); };
    /** The same down one column of the net: from the middle of the cell somebody stands in to the edge under it, or up to the edge if ground was left there. */
    function floorIn(land, column, y) {
        const cell = Math.floor(column / FINE), along = column - cell * FINE, farIn = (row) => at(land, cell, Math.floor(row / FINE))[(row - Math.floor(row / FINE) * FINE) * FINE + along];
        const from = Math.floor((y - 0.5) * FINE), step = farIn(from) < 0 ? 1 : -1;
        for (let row = from, n = 0; n < FOOTS; n++, row += step) {
            const here = farIn(row), next = farIn(row + step);
            if (here < 0 !== next < 0) return (row + 0.5 + (step * here) / (here - next)) / FINE;
        }
        return null;
    }
    function floorAt(land, x, y) {
        const along = x * FINE - 0.5, column = Math.floor(along), one = floorIn(land, column, y), other = floorIn(land, column + 1, y);
        return one === null || other === null ? one ?? other : one + (other - one) * (along - column);
    }
    return { apart, natural, at, floorAt };
}

/** Whether two cells look the same: further from the edge than from one point to the next it does not matter how far. */
export const alike = (one, other) => one.every((far, n) => Math.abs(far - other[n]) < 0.5 / MIDDLE || (far * other[n] > 0 && Math.min(Math.abs(far), Math.abs(other[n])) > 1 / FINE));

/** How much of a cell is dug away, 0 .. 1. */
export const openShare = (points) => points.reduce((sum, far) => sum + (far < 0), 0) / POINTS;

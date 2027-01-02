// The shovel cuts along the finger: a round blade that takes away what it goes over. The same stroke makes the same hole from whichever end it is drawn, in one go or in many steps:
// a point remembers only how near the blade came. Lumps, the deep rock and the ground that bears something stay whole, with their own edges. Pure.
import { DIG } from '../data/land.js';
import { bearsBeam } from './beams.js';
import { cellAt, dugIn, isGround, withCut } from './cells.js';
import { NET, alike, openShare, remembered, written } from './field.js';
import { bears } from './garden.js';
import { chance } from './ground.js';

const AROUND = DIG.blade * (1 + DIG.uneven) + DIG.far, HALF = Math.SQRT1_2; // cells: so far from its middle line the blade changes anything; from a cell's middle to its corner

/** How far a point lies from the way between a and b. */
function besideWay(x, y, [ax, ay], [bx, by]) {
    const dx = bx - ax, dy = by - ay, long = dx * dx + dy * dy, share = long ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / long)) : 0;
    return Math.hypot(x - ax - dx * share, y - ay - dy * share);
}

/** field: of field.js, ground and soil as there; seed: of the land. Points are [x, y] in cells. -> { gives, stroke, taken, tidied, fitted } */
export function createShovel({ field, ground, soil, seed }) {
    /** The blade is not quite even: a little wider here and narrower there, always the same at one place. */
    function bladeAt(x, y) {
        const u = x * DIG.uneasy, v = y * DIG.uneasy, i = Math.floor(u), j = Math.floor(v), soft = (t) => t * t * (3 - 2 * t), across = soft(u - i), down = soft(v - j), one = (a, b) => chance(seed, 211, i + a, j + b) * 2 - 1;
        return DIG.blade * (1 + DIG.uneven * ((one(0, 0) * (1 - across) + one(1, 0) * across) * (1 - down) + (one(0, 1) * (1 - across) + one(1, 1) * across) * down));
    }
    /** Whether the blade takes ground away there; false: it glides off; null: there is no ground. */
    const gives = remembered((land, x, y) => { const cell = cellAt(ground, land, x, y); return soil(cell) ? !cell.lump && cell.kind !== 'deep' && !bears(land.things, x, y) && !bearsBeam(land.beams, x, y) : null; });

    /** The cells the blade reaches on the way from a to b. */
    function* reached(a, b) {
        for (let y = Math.floor(Math.min(a[1], b[1]) - AROUND); y <= Math.floor(Math.max(a[1], b[1]) + AROUND); y++) {
            for (let x = Math.floor(Math.min(a[0], b[0]) - AROUND); x <= Math.floor(Math.max(a[0], b[0]) + AROUND); x++) if (besideWay(x + 0.5, y + 0.5, a, b) <= AROUND + HALF) yield [x, y];
        }
    }
    const reachedOn = (way) => [...new Map(way.flatMap((b, n) => [...reached(way[Math.max(0, n - 1)], b)].map((cell) => [`${cell}`, cell]))).values()];

    /** The land when the blade has gone from a to b. Only the shape changes: what the cells are stays as it is until the finger is lifted. */
    function stroke(land, a, b = a) {
        let next = land;
        for (const [x, y] of reached(a, b)) {
            const cell = cellAt(ground, land, x, y);
            if (isGround(cell) && !soil(cell)) continue; // what is built stands or comes away whole: a cut in it would mean nothing
            const before = field.at(land, x, y), firm = field.apart(x, y, (u, v) => gives(land, u, v) === false);
            const cut = written(before.map((far, n) => {
                const px = x + NET[n][0], py = y + NET[n][1];
                return Math.min(far, Math.max(besideWay(px, py, a, b) - bladeAt(px, py), -firm[n]));
            }));
            if (cut !== written(before)) next = withCut(next, x, y, cut);
        }
        return next;
    }
    /** These cells have changed: earth was set back into them, or a piece was taken out. Where the shovel had cut through one beside them, that is filled or opened as far as their clods reach. */
    const fitted = (land, cells) => cells.reduce((done, [cx, cy]) => {
        const cell = cellAt(ground, done, cx, cy), earth = soil(cell);
        if (!earth && isGround(cell)) return done; // a piece: neither ground nor hole
        let next = done;
        for (let y = cy - 1; y <= cy + 1; y++) for (let x = cx - 1; x <= cx + 1; x++) {
            const cut = dugIn(next, x, y);
            if (!cut) continue;
            const clod = field.apart(x, y, (u, v) => u === cx && v === cy), now = written(field.at(next, x, y).map((far, n) => (earth ? Math.max(far, -clod[n]) : Math.min(far, clod[n]))));
            if (now !== cut) next = withCut(next, x, y, now);
        }
        return next;
    }, land);
    /** The finger is lifted: the cells along its way that are more than half gone and still count as ground. way: all its points */
    const taken = (land, way) => reachedOn(way).filter(([x, y]) => gives(land, x, y) && openShare(field.at(land, x, y)) > 0.5);
    /** And when they are taken: the land without the cuts that tell nothing the cells do not tell themselves. */
    const tidied = (land, way) => reachedOn(way).reduce((next, [x, y]) => (dugIn(next, x, y) && alike(field.at(next, x, y), field.natural(next, x, y)) ? withCut(next, x, y, null) : next), land);
    return { gives, stroke, taken, tidied, fitted };
}

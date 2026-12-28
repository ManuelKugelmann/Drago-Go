// A second way to judge a bridge, for the tests of "Brückenbauer": the forces in its bars from a linear system of
// equations (every free joint in balance), without time steps. Finds bridges that hold much faster than driving over them.
import { STRENGTH } from '../src/games/builder/truss.js';
import { WOOD, blueprint, createSite, join, joints, lay, madeOf, strutFault, strutsLeft } from '../src/games/builder/site.js';
import { AXLE } from '../src/games/builder/crossing.js';

const STIFF = 1300, WEIGHT = 0.06;

/** The greatest load (1 = gives way) of any bar while the wagon rolls over; Infinity when the bridge can fold. A bar may be stronger and heavier than
 *  wood (strong, heavy: a girder of steel); a rope is taken as a bar that also pushes. */
export function greatestLoad({ nodes, bars }, { gap, cart }) {
    const free = nodes.map((node, index) => index).filter((index) => !nodes[index].fixed);
    const row = new Map(free.map((index, at) => [index, at * 2])), size = free.length * 2;
    const stiffness = Array.from({ length: size }, () => new Float64Array(size));
    const parts = bars.map((bar) => {
        const p = nodes[bar.a], q = nodes[bar.b], long = Math.hypot(q.x - p.x, q.y - p.y);
        return { ...bar, long, ux: (q.x - p.x) / long, uy: (q.y - p.y) / long, k: STIFF / long };
    });
    for (const { a, b, ux, uy, k } of parts) {
        for (const [i, si] of [[a, 1], [b, -1]]) for (const [j, sj] of [[a, 1], [b, -1]]) {
            if (!row.has(i) || !row.has(j)) continue;
            const r = row.get(i), c = row.get(j), s = si * sj * k;
            stiffness[r][c] += s * ux * ux; stiffness[r][c + 1] += s * ux * uy;
            stiffness[r + 1][c] += s * ux * uy; stiffness[r + 1][c + 1] += s * uy * uy;
        }
    }
    const inverse = invert(stiffness);
    if (!inverse) return Infinity;
    let worst = 0;
    for (let middle = -AXLE; middle <= gap + AXLE; middle += 0.25) {
        const force = new Float64Array(size), bend = new Map();
        const press = (index, weight) => { if (row.has(index)) force[row.get(index) + 1] -= weight; };
        for (const { a, b, long, heavy = 1 } of parts) { press(a, (WEIGHT * heavy * long) / 2); press(b, (WEIGHT * heavy * long) / 2); }
        for (const x of [middle - AXLE, middle + AXLE]) {
            const plank = parts.find((bar) => bar.kind === 'plank' && x > 0 && x < gap && nodes[bar.a].x <= x && nodes[bar.b].x >= x);
            if (!plank) continue;
            const along = (x - nodes[plank.a].x) / plank.long, weight = (1 + cart) / 2;
            press(plank.a, weight * (1 - along));
            press(plank.b, weight * along);
            bend.set(plank, (bend.get(plank) ?? 0) + weight * along * (1 - along) * plank.long);
        }
        const moved = inverse.map((line) => line.reduce((sum, value, index) => sum + value * force[index], 0));
        const way = (index, axis) => (row.has(index) ? moved[row.get(index) + axis] : 0);
        for (const bar of parts) {
            const pull = Math.abs(bar.k * ((way(bar.b, 0) - way(bar.a, 0)) * bar.ux + (way(bar.b, 1) - way(bar.a, 1)) * bar.uy));
            worst = Math.max(worst, pull / (STRENGTH[bar.kind] * (bar.strong ?? 1)), (bend.get(bar) ?? 0) / STRENGTH.bend);
        }
    }
    return worst;
}

function invert(matrix) {
    const size = matrix.length, left = matrix.map((line) => Array.from(line)), right = left.map((_, i) => Array.from({ length: size }, (_, j) => (i === j ? 1 : 0)));
    for (let c = 0; c < size; c++) {
        let pivot = c;
        for (let r = c + 1; r < size; r++) if (Math.abs(left[r][c]) > Math.abs(left[pivot][c])) pivot = r;
        if (Math.abs(left[pivot][c]) < 1e-6) return null; // it can move without any bar being stretched
        [left[c], left[pivot]] = [left[pivot], left[c]];
        [right[c], right[pivot]] = [right[pivot], right[c]];
        const by = left[c][c];
        for (let j = 0; j < size; j++) { left[c][j] /= by; right[c][j] /= by; }
        for (let r = 0; r < size; r++) {
            const times = left[r][c];
            if (r === c || times === 0) continue;
            for (let j = 0; j < size; j++) { left[r][j] -= times * left[c][j]; right[r][j] -= times * right[c][j]; }
        }
    }
    return right;
}

/** The level with each of its piles in turn (data: pile and piles). */
export const withPiles = (level) => [level.pile, ...(level.piles ?? [])].map((pile) => ({ ...level, pile }));

const plain = (level) => level.pile.map((cells) => ({ cells, value: cells, text: String(cells) }));
export const newSite = (level) => createSite(level, plain(level));

/** Every way to fill the gap from the pile, as lists of plank ids from left to right (planks of one length count once). */
export function decksOf(level) {
    const decks = new Map();
    (function go(ids, sum) {
        if (sum === level.gap) { const key = ids.map((id) => level.pile[id]).join('+'); if (!decks.has(key)) decks.set(key, ids); return; }
        level.pile.forEach((cells, id) => { if (!ids.includes(id) && sum + cells <= level.gap) go([...ids, id], sum + cells); });
    })([], 0);
    return decks;
}

/** A site with this deck laid. */
export function decked(level, ids) {
    const site = newSite(level);
    for (const id of ids) if (!lay(site, id, 0)) throw new Error(`${level.id}: ${ids} does not fit`);
    return site;
}

/** Every pair of joints a strut may join on this deck. */
export function strutPairs(site) {
    const keys = joints(site).map((joint) => joint.key), pairs = [];
    keys.forEach((a, i) => keys.slice(i + 1).forEach((b) => { if (!strutFault(site, a, b)) pairs.push([a, b]); }));
    return pairs;
}

/** The sets of struts that hold on this deck with a greatest load of at most `most`: [{ pairs, load }], the calmest first. `cap`: struts at most. */
export function holding(level, ids, most = 0.9, cap = level.struts) {
    const site = decked(level, ids), pairs = strutPairs(site), found = [];
    (function choose(from, chosen) {
        if (chosen.length) {
            const tried = { ...site, struts: chosen.map(([a, b], i) => ({ id: `s${i}`, a, b, ...(madeOf(site, a, b) === WOOD ? {} : { of: madeOf(site, a, b) }) })) }; // as join() makes them
            const load = greatestLoad(blueprint(tried), level);
            if (load <= most) { found.push({ pairs: [...chosen], load }); return; }
        }
        if (chosen.length === cap) return;
        for (let i = from; i < pairs.length; i++) choose(i + 1, [...chosen, pairs[i]]);
    })(0, []);
    return found.sort((a, b) => a.load - b.load);
}

export function braced(level, ids, pairs) {
    const site = decked(level, ids);
    for (const [a, b] of pairs) if (!join(site, a, b)) throw new Error(`${level.id}: no strut ${a} – ${b} (${strutFault(site, a, b)}, ${strutsLeft(site)} left)`);
    return site;
}

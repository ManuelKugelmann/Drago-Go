// The tower of a church the map draws as one outline together with its hall, and nobody has told its height: most churches of a
// town are like that. It is a guess, made from the shape of the hall. Pure.
import { inside, signedArea, wound } from './rings.js';

/** From this area on a church has a tower beside its door, a smaller one a turret on its ridge. */
const TOWER_FROM_M2 = 230;
/** How wide a tower is: a share of the width of the hall, within these limits. It stands out of the front so far, or two walls would lie in each other. */
const TOWER = { share: 0.42, least: 4.5, most: 7, out: 0.35, high: (hall) => Math.min(27, hall * 1.4 + 7) };
const TURRET = { share: 0.24, least: 1.7, most: 2.6, above: 5, from: 0.55 };
/** The place is looked for in steps, along so much of the hall. */
const STEP_M = 0.5, ALONG = 0.4;

/** The direction of the longest wall, turned so that it leads to the east: the door of an old church is in the west. One that runs from south to north has it in the south, where the child sees it. */
function axisOf(ring) {
    let best = [1, 0], longest = 0;
    ring.forEach(([x, y], i) => {
        const [nx, ny] = ring[(i + 1) % ring.length], long = Math.hypot(nx - x, ny - y);
        if (long > longest) { longest = long; best = [(nx - x) / long, (ny - y) / long]; }
    });
    return (Math.abs(best[0]) > 0.5 ? best[0] : best[1]) < 0 ? [-best[0], -best[1]] : best;
}

/** The widest stretch of the outline across the axis, so far along it. ring: along, across. -> [from, to] or null */
function across(ring, along) {
    const cuts = [];
    ring.forEach(([a, b], i) => {
        const [c, d] = ring[(i + 1) % ring.length];
        if ((a > along) !== (c > along)) cuts.push(b + ((d - b) * (along - a)) / (c - a));
    });
    cuts.sort((a, b) => a - b);
    let best = null;
    for (let i = 0; i + 1 < cuts.length; i += 2) if (!best || cuts[i + 1] - cuts[i] > best[1] - best[0]) best = [cuts[i], cuts[i + 1]];
    return best;
}

/**
 * hall: a house (houses.js) without courtyards. told: whether the map knows how high it is; then it would know of a tower, too, and it only gets a turret.
 * -> { ring, height, base } or null where there is no room
 */
export function steepleOf({ rings: [outline], height }, told = false) {
    const ring = wound(outline, true), [ex, ey] = axisOf(ring), turned = ring.map(([x, y]) => [x * ex + y * ey, y * ex - x * ey]);
    // the axis is that of the longest wall; a hall that is wider than long has its front there
    const start = Math.min(...turned.map((p) => p[0])), end = Math.max(...turned.map((p) => p[0]));
    const large = !told && Math.abs(signedArea(ring)) >= TOWER_FROM_M2, kind = large ? TOWER : TURRET;
    for (let at = start; at < start + (end - start) * ALONG; at += STEP_M) {
        const cut = across(turned, at + 1);
        if (!cut) continue;
        const wide = cut[1] - cut[0], side = Math.min(kind.most, Math.max(kind.least, wide * kind.share)), half = side / 2;
        if (side > wide * 0.85) continue;
        // a turret rides where the ridge has reached its height
        const along = large ? at + half - TOWER.out : at + Math.max(2.5, wide / 2), mid = (cut[0] + cut[1]) / 2;
        const square = [[-half, -half], [half, -half], [half, half], [-half, half]].map(([a, b]) => [along + a, mid + b]);
        const back = ([a, b]) => [a * ex - b * ey, a * ey + b * ex];
        // the front of a tower stands out; everything behind it has to lie in the hall
        if (!square.every(([a, b]) => inside(...back([Math.max(a, at + 0.2), b]), ring))) continue;
        return { ring: square.map(back), height: large ? TOWER.high(height) : height + TURRET.above, base: large ? 0 : height * TURRET.from };
    }
    return null;
}

// The hinge of the jaw of a dragon as a 3D form. The workshop turned it right behind the corner of the mouth, so that a mouth opened like a flap; here it lies far back in
// the cheek, and the corner of the jaw goes down with it, from there forward. The corner of the mouth itself stays shut: the cheek between it and the edge of the jaw stretches. Pure.
import { PIECE } from './rig.js';

const FLAP = [0.1, -0.03]; // from where the workshop put the bone to the corner of the mouth, in lengths of its lips
const BACK = [-0.42, 0.04]; // from there to the hinge, too
const UNDER = [6, 40], BEHIND = [75, 125]; // degrees under the line from the hinge to the corner of the mouth: from where on, and where wholly, the cheek goes with the jaw; and where that is over
const CLOSE = [0.08, 0.3]; // lengths of its lips: as near to the hinge nothing turns
const SKIN = 1.5, TEETH = 4.5, FRONT = 0.03; // rougher than SKIN is what lies in its mouth, up to TEETH; so near to its middle and to the line of its lips the tip of its snout is looked for
const UPPER = 1e-4; // of what lies ahead of the corner of the mouth the workshop gave the lower half to the jaw, more and more, and the upper one not at all

const eased = ([from, to], value) => { const t = Math.min(1, Math.max(0, (value - from) / (to - from))); return t * t * (3 - 2 * t); };
const known = new WeakMap(); // of one surface it is worked out once, for all dragons of the kind

/** surface: of rig.js, bones: [{ key }] in its order, at: { key: [x, y, z] } at rest -> { surface: with other `bones` and `weights`, hinge: [x, y, 0], or null where the mouth is not cut } */
export function hinged(surface, bones, at, cut) {
    if (!cut) return { surface, hinge: null };
    if (!known.has(surface)) known.set(surface, turnedBy(surface, bones, at));
    return known.get(surface);
}

function turnedBy(surface, bones, at) {
    const { positions, pieces, rough } = surface, count = positions.length / 3, place = Object.fromEntries(bones.map(({ key }, i) => [key, i])), [x0, y0] = at.jaw;
    let tip = x0;
    for (let i = 0; i < count; i++) if (pieces[i] === PIECE.body && rough[i] >= 0 && rough[i] < SKIN && Math.abs(positions[i * 3 + 1] - y0) < FRONT * 2 && Math.abs(positions[i * 3 + 2]) < FRONT) tip = Math.max(tip, positions[i * 3]);
    const long = (tip - x0) / (1 + FLAP[0]), corner = [x0 + FLAP[0] * long, y0 + FLAP[1] * long], hinge = [corner[0] + BACK[0] * long, corner[1] + BACK[1] * long, 0], level = Math.atan2(corner[1] - hinge[1], corner[0] - hinge[0]);
    const held = surface.bones.slice(), weights = surface.weights.slice();
    for (let i = 0; i < count; i++) {
        if (pieces[i] !== PIECE.body || rough[i] < 0 || rough[i] > TEETH) continue;
        const dx = positions[i * 3] - hinge[0], dy = positions[i * 3 + 1] - hinge[1], under = ((level - Math.atan2(dy, dx)) * 180) / Math.PI;
        const goes = under <= 0 || under > 180 ? 0 : eased(UNDER, under) * (1 - eased(BEHIND, under)) * eased(CLOSE, Math.hypot(dx, dy) / long);
        if (!goes) continue;
        const pulls = new Map();
        for (let k = i * 4; k < i * 4 + 4; k++) if (weights[k]) pulls.set(held[k], (pulls.get(held[k]) ?? 0) + weights[k]);
        const skull = pulls.get(place.head) ?? 0, jaw = pulls.get(place.jaw) ?? 0, more = Math.max(jaw, (skull + jaw) * goes);
        if (more <= jaw || (jaw < UPPER && positions[i * 3] > corner[0])) continue;
        pulls.set(place.jaw, more);
        pulls.set(place.head, skull + jaw - more);
        const most = [...pulls].filter(([, weight]) => weight > 0).sort((a, b) => b[1] - a[1]).slice(0, 4), sum = most.reduce((all, [, weight]) => all + weight, 0);
        for (let k = 0; k < 4; k++) { held[i * 4 + k] = most[k]?.[0] ?? 0; weights[i * 4 + k] = (most[k]?.[1] ?? 0) / sum; }
    }
    hung(surface, place, held, weights, (x, y) => y < corner[1] && x > hinge[0]);
    return { surface: { ...surface, bones: held, weights }, hinge, corner, long };
}

/** What hangs from the edge of its jaw, icicles, goes where the skin at its root goes, each in one piece. */
function hung({ positions, pieces, index }, place, held, weights, isLow) {
    const parts = new Map(), of = (i) => { while (parts.get(i) !== i) i = parts.get(i); return i; };
    for (let i = 0; i < pieces.length; i++) if (pieces[i] !== PIECE.body && held[i * 4] === place.head && weights[i * 4] > 0.99 && isLow(positions[i * 3], positions[i * 3 + 1])) parts.set(i, i);
    for (let i = 0; i < index.length; i += 3) for (const k of [1, 2]) if (parts.has(index[i]) && parts.has(index[i + k])) parts.set(of(index[i + k]), of(index[i]));
    const roots = new Map(); // the highest point of each
    for (const i of parts.keys()) { const part = of(i); if (!(positions[roots.get(part) * 3 + 1] > positions[i * 3 + 1])) roots.set(part, i); }
    for (const [part, top] of roots) {
        let seat = -1, least = Infinity;
        for (let i = 0; i < pieces.length; i++) if (pieces[i] === PIECE.body) { const far = Math.hypot(...[0, 1, 2].map((k) => positions[i * 3 + k] - positions[top * 3 + k])); if (far < least) { least = far; seat = i; } }
        for (const i of parts.keys()) if (of(i) === part) { held.copyWithin(i * 4, seat * 4, seat * 4 + 4); weights.copyWithin(i * 4, seat * 4, seat * 4 + 4); }
    }
}

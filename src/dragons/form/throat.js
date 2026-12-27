// The skin of the throat of a dragon as a 3D form goes with its neck. As the bones were bound, much of it hung on the skull down to the breast: when the neck lies down and the skull stays level, it stood out in a corner. Pure.
import { PIECE } from './rig.js';

const HOLDS = [0.25, 1]; // of the way from the foot of the neck up to the skull: from where on, and where in full, the skull may hold the skin
const STEM = [0.3, 0.8]; // what it lets go is held by the lower bone of the neck up to there, by the upper one from there on
const FACE = [0.8, 0.97]; // what hangs on skull and jaw so much is its face and stays as it is

const eased = ([from, to], value) => { const t = Math.min(1, Math.max(0, (value - from) / (to - from))); return t * t * (3 - 2 * t); };

const known = new WeakMap(); // of one surface it is worked out once, for all dragons of the kind

/** surface: of rig.js, bones: [{ key }] in its order, at: { key: [x, y, z] } at rest -> the same surface with other `bones` and `weights`: four for each point */
export function throated(surface, bones, at) {
    if (!known.has(surface)) known.set(surface, { ...surface, ...heldBy(surface, bones, at) });
    return known.get(surface);
}

function heldBy(surface, bones, at) {
    const place = Object.fromEntries(bones.map(({ key }, i) => [key, i])), held = surface.bones.slice(), weights = surface.weights.slice(), low = at.neck1[1], high = at.head[1] - low;
    for (let i = 0; i < surface.positions.length / 3; i++) {
        const way = (surface.positions[i * 3 + 1] - low) / high;
        if (surface.pieces[i] !== PIECE.body || way >= 1) continue;
        const pulls = new Map();
        for (let k = i * 4; k < i * 4 + 4; k++) if (weights[k]) pulls.set(held[k], (pulls.get(held[k]) ?? 0) + weights[k]);
        const skull = pulls.get(place.head) ?? 0, much = skull - eased(HOLDS, way), free = much * (1 - eased(FACE, skull + (pulls.get(place.jaw) ?? 0)));
        if (free <= 0) continue;
        const upper = eased(STEM, way);
        for (const [key, more] of [['head', -free], ['neck1', free * (1 - upper)], ['neck2', free * upper]]) pulls.set(place[key], (pulls.get(place[key]) ?? 0) + more);
        const most = [...pulls].sort((a, b) => b[1] - a[1]).slice(0, 4), sum = most.reduce((all, [, weight]) => all + weight, 0);
        for (let k = 0; k < 4; k++) { held[i * 4 + k] = most[k]?.[0] ?? 0; weights[i * 4 + k] = (most[k]?.[1] ?? 0) / sum; }
    }
    return { bones: held, weights };
}

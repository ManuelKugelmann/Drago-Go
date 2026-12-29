// The skull of a dragon as a 3D form after an animal's (`skull` of data/dragonHeadShapes.js): flat or high, broad or narrow behind its eyes, with cheeks or a crest. What lies ahead of its eyes is its muzzle (muzzle.js). Pure.
import { headShapeOf } from '../../data/dragonHeadShapes.js';
import { PIECE } from './rig.js';

const SKIN = 1.5; // rougher is what lies in its mouth
const HELD = [0.15, 0.8]; // how much of a point the head has to hold to go along: below, and wholly; between them is the neck
const AHEAD = 0.42; // shares of the way from its eyes to the back of its head: so far ahead of its eyes the skull runs out into the muzzle
const UNDER = 0.5; // so far under its eyes the cheeks stand out
const SLIM = 0.3; // half as broad as this is a crest
const YOUNG = 0.6; // of a hatchling's, as with the muzzle: all babies are round
const PLAIN = { long: 1, high: [1, 1, 1], wide: [1, 1, 1], deep: 1, cheeks: [0, 0, 1], crest: [0, 1] };

const eased = (t) => { const k = Math.min(1, Math.max(0, t)); return k * k * (3 - 2 * k); };
/** From the first at the eyes over the second in the middle to the third at the back. */
const along = ([eyes, middle, back], b) => (b < 0.5 ? eyes + (middle - eyes) * eased(b * 2) : middle + (back - middle) * eased(b * 2 - 1));
const known = new WeakMap();

/** How much of a point the bones of the head hold. */
export const heldBy = ({ bones, weights }, order, i) => { let sum = 0; for (let k = i * 4; k < i * 4 + 4; k++) if (bones[k] === order.head || bones[k] === order.jaw) sum += weights[k]; return sum; };

/** Where the skull of a kind lies, as it was made: { eye: [x, y], back: the x of the back of its head, top: how high it is over its eyes }, heights */
export function skullOf(rig, surface, order) {
    if (!known.has(surface)) {
        const [x, y] = (rig.eyeWas?.at ?? rig.sockets.eyeL.at), { positions, pieces, rough } = surface;
        let back = x - 0.1, top = 0.05;
        for (let i = 0; i < pieces.length; i++) {
            if (pieces[i] !== PIECE.body || rough[i] < 0 || rough[i] > SKIN || positions[i * 3 + 1] < y - 0.03 || heldBy(surface, order, i) < 0.6) continue;
            back = Math.min(back, positions[i * 3]);
            top = Math.max(top, positions[i * 3 + 1] - y);
        }
        known.set(surface, { eye: [x, y], back, top });
    }
    return known.get(surface);
}

/** look: of the dragon, place: of skullOf() -> put(x, y, z, held: of heldBy(), out): what is added to that point is written into `out`; null: its skull stays as it is */
export function skulled(look, { eye, back, top }, growth = 1) {
    const animal = headShapeOf(look);
    if (!animal) return null;
    const { long, high, wide, deep, cheeks, crest } = { ...PLAIN, ...animal.skull }, size = eye[0] - back, much = animal.much * (YOUNG + (1 - YOUNG) * Math.min(1, growth));
    return function put(x, y, z, held, out) {
        out[0] = out[1] = out[2] = 0;
        const share = much * eased((held - HELD[0]) / (HELD[1] - HELD[0])), b = (eye[0] - x) / size, up = y - eye[1];
        if (share <= 0 || b < -AHEAD || up < -size * 2.5) return false;
        const ahead = b < 0 ? eased(1 + b / AHEAD) : 1, at = Math.min(1, Math.max(0, b)), over = up > 0;
        out[0] = b > 0 ? -(long - 1) * b * size * eased(b * 2) : 0;
        out[1] = up * ((over ? along(high, at) : deep) - 1) * ahead;
        out[2] = z * (along(wide, at) - 1) * ahead;
        if (cheeks[0]) out[2] += Math.sign(z) * eased(Math.abs(z) / (size * 0.25)) * cheeks[0] * size * Math.exp(-(((b - cheeks[1]) / cheeks[2]) ** 2) - (((up / size + UNDER) / (cheeks[2] * 1.4)) ** 2)) * ahead;
        if (crest[0] && over) { const ridge = Math.exp(-((z / (size * SLIM)) ** 2)) * eased(up / top) * eased(1 - Math.abs(b - crest[1]) / 0.9); out[1] += crest[0] * size * ridge; out[0] -= crest[0] * size * 0.5 * ridge; }
        out[0] *= share; out[1] *= share; out[2] *= share;
        return true;
    };
}

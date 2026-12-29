// Another muzzle on a dragon as a 3D form (`form` of data/dragonSnouts.js): all that lies ahead of its eyes gets longer, flatter, broader, with a bridge of its own and a tip
// that hangs over its jaw. Worked out where its kind was made, so what is drawn there (lips, nostrils, gums) goes along. Pure.
import { headShapeOf } from '../../data/dragonHeadShapes.js';
import { BLUNT, SNOUTS } from '../../data/dragonSnouts.js';
import { PIECE } from './rig.js';

const SKIN = 1.5, FRONT = 0.03; // rougher is what lies in its mouth; so near to its middle the tip of its snout is looked for
const CLEAR = 0.022; // so far ahead of the middle of its eye it begins, heights
const CHIN = [0.17, 0.13]; // under the line of its lips: from there on nothing belongs to its head any more
const ROOT = 3.5; // a bump that reaches back to its eyes starts from nothing there, over the first part of its muzzle
const EVEN = 0.12;
const NOSE = 0.045; // over the line of its lips: from there on down its chin draws back
const YOUNG = 0.6; // of a hatchling's
const PLAIN = { long: 0, top: [1, 1], low: [1, 1], wide: [1, 1], lift: 0, bumps: [], hook: 0, back: 0, chin: 0 };

const eased = (t) => { const k = Math.min(1, Math.max(0, t)); return k * k * (3 - 2 * k); };
/** From 1 at its root over the first in the middle to the second at its tip. */
const between = ([middle, tip], u) => (u < 0.5 ? 1 + (middle - 1) * eased(u * 2) : middle + (tip - middle) * eased(u * 2 - 1));
/** The same for one that gets shorter, evenly all along: one half as long would else fold over itself. */
const shorter = (u) => (u * u * (1 + EVEN)) / (u + EVEN);
const known = new WeakMap(); // the tip of a surface
const tipOf = ({ positions, pieces, rough }) => { let tip = -Infinity; for (let i = 0; i < pieces.length; i++) if (pieces[i] === PIECE.body && rough[i] >= 0 && rough[i] < SKIN && Math.abs(positions[i * 3 + 2]) < FRONT) tip = Math.max(tip, positions[i * 3]); return tip; };

/** Where the muzzle of a kind lies: { from, long, lip: the height of its lips in front }, heights. rig: with `head`, `lips`, `face`, `eyeWas`? */
export function muzzleOf(rig, surface) {
    if (!known.has(surface)) known.set(surface, tipOf(surface));
    const from = (rig.eyeWas?.at ?? rig.sockets.eyeL.at)[0] + CLEAR; // where its kind has its eyes, also when its own sit farther ahead
    return { from, long: known.get(surface) - from, lip: rig.head[1] - (rig.lips?.[4] ?? 0.08) * (rig.face?.[1] ?? 1) };
}

/** dragon: { species, look }, place: of muzzleOf(), growth: 0..1 -> put(x, y, z, jaw: 0..1, how much a point goes with the jaw, out): what is added to that point is written into `out`; null: nothing is. Without a snout of its own it has that of the animal its head is like, or that of its kind */
export function muzzled(dragon, place, growth = 1) {
    const { look, species } = dragon, born = Object.hasOwn(SNOUTS, look?.snout ?? '') ? SNOUTS[look.snout].form : null, animal = born ? null : headShapeOf(look), other = born ?? animal?.muzzle, form = other ?? (Object.hasOwn(BLUNT.kinds, species) ? BLUNT.form : null), age = Math.min(1, growth);
    if (!form) return null;
    const { long, top, low, wide, lift, bumps, hook, back, chin } = { ...PLAIN, ...form }, much = other ? (animal?.much ?? 1) * (YOUNG + (1 - YOUNG) * age) : BLUNT.kinds[species] * (1 + (BLUNT.grown - 1) * age), { from, long: size, lip } = place;
    return function put(x, y, z, jaw, out) {
        out[0] = out[1] = out[2] = 0;
        if (x <= from || y < lip - CHIN[0]) return false;
        const u = Math.min(1.05, (x - from) / size), high = y - lip, share = much * eased((y - lip + CHIN[0]) / (CHIN[0] - CHIN[1])), up = eased(high / 0.03);
        let dx = long * size * (animal && long < 0 ? shorter(u) : u * eased(u * 1.4)), dy = high * (between(high > 0 ? top : low, u) - 1) + lift * size * u * u, dz = z * (between(wide, u) - 1);
        for (const [at, tall, reach, round = 0] of bumps) { const near = Math.exp(-(((u - at) / reach) ** 2)) * (animal ? eased(u * ROOT) : 1); dy += tall * size * near * up; dz += z * round * near * up; }
        if (chin) dx -= chin * size * eased((u - 0.5) / 0.5) * eased((NOSE - high) / (NOSE + CHIN[1] * 0.5)); // both lips alike, or they would gape
        if (hook || back) { // its upper lip comes down over the jaw, which ends behind that
            const tip = eased((u - 0.62) / 0.38), slim = Math.exp(-((z / 0.03) ** 2));
            dy -= hook * size * tip * tip * slim * (1 - jaw) * eased((0.05 - high) / 0.05);
            dx -= back * size * tip * jaw;
        }
        out[0] = dx * share; out[1] = dy * share; out[2] = dz * share;
        return true;
    };
}

const STEP = 1e-3;
/** How a face that looks `n` looks once its place has been moved so: into `out`. */
export function facing(put, x, y, z, jaw, n, out) {
    const at = [0, 0, 0], rows = [0, 1, 2].map((k) => { const more = [0, 0, 0], here = [x, y, z]; here[k] += STEP; put(x, y, z, jaw, at); put(...here, jaw, more); return more.map((value, i) => (value - at[i]) / STEP + (i === k ? 1 : 0)); });
    const [a, b, c] = rows, over = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]]; // the edges of a small cube, as they lie now: its faces are their products
    const faces = [over(b, c), over(c, a), over(a, b)], way = [0, 1, 2].map((i) => faces.reduce((sum, face, k) => sum + face[i] * n[k], 0)), size = Math.hypot(...way) || 1;
    for (let i = 0; i < 3; i++) out[i] = way[i] / size;
}

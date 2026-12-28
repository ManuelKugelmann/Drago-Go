// Eyes farther ahead in a head or farther to its sides (data/dragonEyeSeats.js): they go round the upright line of the head, along its skin, and their brows with them. Pure.
import { EYES_APART, eyeSeatOf } from '../../data/dragonEyeSeats.js';
import { hatchlingOf } from '../painted/body.js';
import { EYE_SIZE } from './eyeballs.js';
import { bonesOf, PIECE } from './rig.js';

const AROUND = Math.PI / 180, PAINTED = 38, FARTHEST = 30; // degrees they may lie beside the direction they look in
const CORNER = [0.017, -0.005], CLEAR = 1.42, SMALLER = 0.4, FLATTER = 0.6, BEHIND = [-1.15, -0.6]; // the corner of its mouth, from where the workshop put the bone of its jaw; so many halves of an eye it lies higher than that, or its lids would be cut into its lips, more in the small face of a hatchling, whose eyes stand so much less out of its head; one that lies wholly ahead of it need not
const BROW = { places: 6, from: -0.72, to: 1.02, nose: 1.5, high: 1.86, ear: 1.36, top: 0.42 }; // halves of an eye from its middle: where a brow begins and ends, how high it lies there and where it is highest: a calm bow, a little higher than the eye is, looks kind; one that comes down at the nose looks cross, one that comes down at the ear sad

/**
 * The bulge of the eye that was painted goes back. A head with its eyes at its sides is slim in front of them, so both are seen from ahead, and broad between them; that of a hunter is broad and flat in front.
 * aside: 1 far to its sides, 0 as painted, less than 0 a hunter
 */
function skullOf({ at, to }, seat, half, aside) {
    const spot = (point, reach, much) => [...point, reach, much, 0, 0];
    return [spot([0, 1, 2].map((k) => at[k] - to[k] * half), half * 1.7, -0.3), spot([at[0] + half * 0.6, at[1] + half * 0.3, 0], at[2] * 1.35, -0.3 * aside), spot([seat[0], seat[1], 0], seat[2] * 1.3, 0.12 * aside)];
}

const NEARLY = 1e-6;
/** How far from `middle` ([ahead, aside] = [x, 0]) the skin of the left side is at this height in this direction; the farthest of them, as a horn or a fin is no skin. */
function skinFrom(x, y, turn, { positions, pieces, index, ends }) {
    const ax = Math.cos(turn), az = Math.sin(turn);
    let far = 0;
    for (let k = 0; k < ends[0] / 2; k += 3) {
        const one = index[k] * 3, two = index[k + 1] * 3, three = index[k + 2] * 3, upA = positions[one + 1] - y, upB = positions[two + 1] - y, upC = positions[three + 1] - y;
        if ((upA > NEARLY && upB > NEARLY && upC > NEARLY) || (upA < -NEARLY && upB < -NEARLY && upC < -NEARLY)) continue; // most of them: this is asked for thousands of triangles many times over
        if (pieces[one / 3] !== PIECE.body || pieces[two / 3] !== PIECE.body || pieces[three / 3] !== PIECE.body) continue;
        // along the way, across it and up, from the middle: where the triangle is crossed at 0 | 0
        const goA = (positions[one] - x) * ax + positions[one + 2] * az, goB = (positions[two] - x) * ax + positions[two + 2] * az, goC = (positions[three] - x) * ax + positions[three + 2] * az;
        const offA = positions[one + 2] * ax - (positions[one] - x) * az, offB = positions[two + 2] * ax - (positions[two] - x) * az, offC = positions[three + 2] * ax - (positions[three] - x) * az;
        const whole = (offB - offA) * (upC - upA) - (offC - offA) * (upB - upA);
        if (Math.abs(whole) < 1e-12) continue;
        const u = (upA * (offC - offA) - offA * (upC - upA)) / whole, v = (offA * (upB - upA) - upA * (offB - offA)) / whole;
        if (u >= -NEARLY && v >= -NEARLY && u + v <= 1 + NEARLY) far = Math.max(far, goA + (goB - goA) * u + (goC - goA) * v);
    }
    return far;
}

/** Over an eye [x, y, z] that looks `to`. */
function browOver(at, to, half) {
    const wide = Math.hypot(to[0], to[2]), ear = [-to[2] / wide, 0, to[0] / wide];
    return Array.from({ length: BROW.places }, (_, i) => {
        const k = i / (BROW.places - 1), low = k < BROW.top ? BROW.nose : BROW.ear, off = (k - BROW.top) / (k < BROW.top ? BROW.top : 1 - BROW.top), along = (BROW.from + (BROW.to - BROW.from) * k) * half;
        return [at[0] + ear[0] * along, at[1] + (BROW.high - (BROW.high - low) * off * off) * half, at[2] + ear[2] * along];
    });
}

/** How much farther up an eye has to lie than `up`, so that its lids stay clear of the corner of its mouth. */
function overMouth(rig, [x, y], up, half, clear) {
    const jaw = bonesOf(rig.bones).find(({ key }) => key === 'jaw');
    if (!rig.cut || !jaw) return 0;
    const [ahead, over] = [jaw.at[0] + CORNER[0] - x, y + up - jaw.at[1] - CORNER[1]].map((far) => far / half), near = Math.min(1, Math.max(0, (ahead - BEHIND[0]) / (BEHIND[1] - BEHIND[0])));
    return Math.max(0, clear - over) * near * half;
}

/**
 * rig, surface: of loadForm(), size: of its eyes, growth: of the dragon. -> the rig for this dragon, with its eyes and brows where it has them.
 * An eye that stands out of its head has a `seat`: the place on the skin under it. eyeWas: where it was painted, spots: how its skull follows, as in spotsOf() (reshape.js).
 */
export function seatedIn(rig, surface, dragon, size = 1, growth = 1) {
    const { eyeL } = rig.sockets, [tx, ty, tz] = eyeL.to, was = Math.atan2(tz, tx), { side, dome } = eyeSeatOf(dragon), turn = side * AROUND, half = EYE_SIZE * size, [raised, up, out] = dome.map((much) => much * half * (1 - FLATTER * hatchlingOf(growth))), higher = raised + overMouth(rig, eyeL.at, raised + up, half, CLEAR + SMALLER * hatchlingOf(growth));
    const [x, y, z] = eyeL.at, middle = x - (z * tx) / tz, wide = Math.hypot(tx, tz), before = skinFrom(middle, y, was, surface) || Math.hypot(x - middle, z), far = Math.hypot(x - middle, z);
    // They look where they look, and lie as far apart as a face needs it
    const shareAt = (lies) => (skinFrom(middle, y + higher, lies, surface) || before) / before, apart = (lies) => (Math.sin(lies) * far * shareAt(lies)) / half - Math.cos(turn) * wide, least = apart(turn);
    let lies = turn;
    for (let k = 1; k <= FARTHEST && (least < EYES_APART[0] ? apart(lies) < EYES_APART[0] : apart(lies) > EYES_APART[1]); k++) lies = turn + (least < EYES_APART[0] ? k : -k) * AROUND;
    if (Math.abs(turn - was) < 0.03 && Math.abs(lies - was) < 0.03 && !up && !higher) return { ...rig, ...(rig.brow && { brow: browOver(eyeL.at, eyeL.to, half) }) };
    const share = shareAt(lies), moved = ([px, py, pz]) => { const from = Math.atan2(pz, px - middle) + lies - was, far = Math.hypot(px - middle, pz) * share; return [middle + Math.cos(from) * far, py + higher, Math.sin(from) * far]; };
    const to = [Math.cos(turn) * wide, ty, Math.sin(turn) * wide], seat = moved(eyeL.at), at = [seat[0] + to[0] * out, seat[1] + up, seat[2] + to[2] * out];
    return { ...rig, eyeWas: { at: eyeL.at, spots: skullOf(eyeL, seat, half, (side - PAINTED) / 20) }, sockets: { ...rig.sockets, eyeL: { ...eyeL, at, seat, to } }, ...(rig.brow && { brow: browOver(at, to, half) }), grow: { ...rig.grow, anchor: rig.grow.anchor ?? eyeL.at } };
}

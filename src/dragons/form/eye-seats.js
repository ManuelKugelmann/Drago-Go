// Eyes farther ahead in a head or farther to its sides (data/dragonEyeSeats.js): they go round the upright line of the head, along its skin, and their brows with them. Pure.
import { EYES_APART, eyeSeatOf } from '../../data/dragonEyeSeats.js';
import { EYE_SIZE } from './eyeballs.js';
import { PIECE } from './rig.js';

const AROUND = Math.PI / 180, PAINTED = 38, BROW = 0.8, FARTHEST = 30; // so much of the way up its brows go along; degrees they may lie beside the direction they look in

/**
 * The bulge of the eye that was painted goes back. A head with its eyes at its sides is slim in front of them, so both are seen from ahead, and broad between them; that of a hunter is broad and flat in front.
 * aside: 1 far to its sides, 0 as painted, less than 0 a hunter
 */
function skullOf({ at, to }, seat, half, aside) {
    const spot = (point, reach, much) => [...point, reach, much, 0, 0];
    return [spot([0, 1, 2].map((k) => at[k] - to[k] * half), half * 1.7, -0.3), spot([at[0] + half * 0.6, at[1] + half * 0.3, 0], at[2] * 1.35, -0.3 * aside), spot([seat[0], seat[1], 0], seat[2] * 1.3, 0.12 * aside)];
}

/** How far from `middle` ([ahead, aside] = [x, 0]) the skin of the left side is at this height in this direction; the farthest of them, as a horn or a fin is no skin. */
function skinFrom(x, y, turn, { positions, pieces, index, ends }) {
    const ax = Math.cos(turn), az = Math.sin(turn);
    let far = 0;
    for (let k = 0; k < ends[0] / 2; k += 3) {
        const three = [index[k], index[k + 1], index[k + 2]];
        if (three.some((i) => pieces[i] !== PIECE.body)) continue;
        // along the way, across it and up, from the middle: where the triangle is crossed at 0 | 0
        const [a, b, c] = three.map((i) => { const px = positions[i * 3] - x, pz = positions[i * 3 + 2]; return [px * ax + pz * az, pz * ax - px * az, positions[i * 3 + 1] - y]; });
        const whole = (b[1] - a[1]) * (c[2] - a[2]) - (c[1] - a[1]) * (b[2] - a[2]);
        if (Math.abs(whole) < 1e-12) continue;
        const u = (a[2] * (c[1] - a[1]) - a[1] * (c[2] - a[2])) / whole, v = (a[1] * (b[2] - a[2]) - a[2] * (b[1] - a[1])) / whole;
        if (u >= -1e-6 && v >= -1e-6 && u + v <= 1 + 1e-6) far = Math.max(far, a[0] + (b[0] - a[0]) * u + (c[0] - a[0]) * v);
    }
    return far;
}

/**
 * rig, surface: of loadForm(), size: of its eyes. -> the rig for this dragon, with its eyes and brows where it has them; the same one if they are where they were painted.
 * An eye that stands out of its head has a `seat`: the place on the skin under it. eyeWas: where it was painted, spots: how its skull follows, as in spotsOf() (reshape.js).
 */
export function seatedIn(rig, surface, dragon, size = 1) {
    const { eyeL } = rig.sockets, [tx, ty, tz] = eyeL.to, was = Math.atan2(tz, tx), { side, dome } = eyeSeatOf(dragon), turn = side * AROUND, half = EYE_SIZE * size, [higher, up, out] = dome.map((much) => much * half);
    const [x, y, z] = eyeL.at, middle = x - (z * tx) / tz, wide = Math.hypot(tx, tz), before = skinFrom(middle, y, was, surface) || Math.hypot(x - middle, z), far = Math.hypot(x - middle, z);
    // They look where they look, and lie as far apart as a face needs it
    const shareAt = (lies) => (skinFrom(middle, y + higher, lies, surface) || before) / before, apart = (lies) => (Math.sin(lies) * far * shareAt(lies)) / half - Math.cos(turn) * wide, least = apart(turn);
    let lies = turn;
    for (let k = 1; k <= FARTHEST && (least < EYES_APART[0] ? apart(lies) < EYES_APART[0] : apart(lies) > EYES_APART[1]); k++) lies = turn + (least < EYES_APART[0] ? k : -k) * AROUND;
    if (Math.abs(turn - was) < 0.03 && Math.abs(lies - was) < 0.03 && !up) return rig;
    const share = shareAt(lies), moved = ([px, py, pz]) => { const from = Math.atan2(pz, px - middle) + lies - was, far = Math.hypot(px - middle, pz) * share; return [middle + Math.cos(from) * far, py + higher, Math.sin(from) * far]; };
    const to = [Math.cos(turn) * wide, ty, Math.sin(turn) * wide], raised = ([px, py, pz], much = 1) => [px + to[0] * out * much, py + up * much, pz + to[2] * out * much];
    return { ...rig, eyeWas: { at: eyeL.at, spots: skullOf(eyeL, moved(eyeL.at), half, (side - PAINTED) / 20) }, sockets: { ...rig.sockets, eyeL: { ...eyeL, at: raised(moved(eyeL.at)), seat: moved(eyeL.at), to } }, ...(rig.brow && { brow: rig.brow.map((point) => raised(moved(point), BROW)) }), grow: { ...rig.grow, anchor: rig.grow.anchor ?? eyeL.at } };
}

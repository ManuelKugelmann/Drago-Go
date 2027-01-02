// One dragon out of the form of its kind: its age, build, shape and muzzle move the points of the net, what it wears is added (worn.js). Pure.
// The numbers are those of the painted dragons (painted/body.js, data/dragonShapes.js ...), so both show the same dragon.
import { breastOf } from '../../data/dragonBreasts.js';
import { CLAWS } from '../../data/dragonClaws.js';
import { AGES, BUILD, FEET, LONGER_HORNS, OLD, SEAT } from '../../data/dragonFormParts.js';
import { neckOf } from '../../data/dragonNecks.js';
import { POINTS } from '../../data/dragonPoints.js';
import { HIPS, SHAPES } from '../../data/dragonShapes.js';
import { WING_SHAPES, WINGS } from '../../data/dragonWears.js';
import { WRISTS } from '../../data/dragonWingTypes.js';
import { bodyOf, NO_MORE } from '../painted/body.js';
import { agedBody, oldOf } from './ages.js';
import { eyeballOf } from '../../data/dragonEyeballs.js';
import { ballsOf, EYEBALL, eyeOf, hollowed, lidsOf } from './eyeballs.js';
import { givenUp, grownOn, PLACED } from './grown.js';
import { bonesOf, HANDS_FROM, PIECE } from './rig.js';
import { coreOf, parted } from './parted.js';
import { CARD, HIDE } from './shade.js';
import { ROOTED } from './rooted.js';
import { skinOf } from './skin.js';
import { evened } from './skull.js';
import { foldedAt } from './wing-tips.js';
import { hinged } from './hinge.js';
import { heldBy, skulled, skullOf } from './cranium.js';
import { facing, muzzled, muzzleOf } from './muzzle.js';
import { throated } from './throat.js';
import { wornBy } from './worn.js';

const PX = 1 / 775; // px of a painting -> heights of the form
const FLOOR = 0.925; // where the soles are in a cell of the sheet
const ROUND = 0.4; // so much of the painted width its trunk gets wider all round
const FLAT = 0.2; // what of a body would lie under its soles is pressed flat to so much
const ROOTS = 0.13; // so far round a horn it is darker
const SPROUTS = [0.72, 1]; // how large what grows on its skin is on a young one, against a grown one

const KEEL = { hip: 0.35, tail1: 0, chest: 1, neck1: 0.8, neck2: 0.25 }, AHEAD = [-0.13, 0.06]; // how much of each part gets narrow in front, as a bird's breast is; from so far behind its middle line, and there altogether, heights
const HIDE_AT = [[0.04, -0.02, 0.06], [0, 0.03, 0]]; // where the hide is that a wing grows out of, from the shoulder: before it and above it, where no kind has a crack or a dark patch
const ELBOW = 0.45, BENDS = [0.78, 1.33]; // where the second bone of a wing begins, a share of its length; shares of the first one between which it takes over
const smooth = (t) => { const k = Math.min(1, Math.max(0, t)); return k * k * (3 - 2 * k); };
const dotted = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const unit = (way) => { const size = Math.hypot(...way) || 1; return way.map((value) => value / size); };
const wingsOf = (look, grown) => { const { long = 1, wide = 1 } = WING_SHAPES[look?.wingShape] ?? {}, much = (WINGS[look?.wings] ?? 1) * grown; return { long: long * much, wide: wide * much }; };

/** Out of two of AGES, by growth 0..1. */
export const byAge = ([young, grown], growth = 1) => young + (grown - young) * Math.min(1, Math.max(0, growth));

/** The places that swell or move: [x, y, z (of the left side), reach, share, right, up], heights. */
export function spotsOf(rig, { species, look }, body, growth) {
    const { stand } = POINTS[species], eye = rig.grow.anchor ?? rig.sockets.eyeL.at, scale = eye[1] / (FLOOR - stand.eye[1]), side = { eye: eye[2], horn: rig.grow.horns[0]?.line[0][2] ?? 0 };
    const spot = (at, { off = [0, 0], reach, grow = 0, move = [0, 0] }) => {
        const [x, y] = [stand[at][0] + off[0] - stand.eye[0], stand[at][1] + off[1] - stand.eye[1]];
        return [eye[0] + x * scale, eye[1] - y * scale, side[at] ?? 0, reach * scale, grow, move[0] * scale, -move[1] * scale];
    };
    return [...[HIPS, { at: 'snout', reach: 0.15, move: [byAge(AGES.snout, growth), 0] }, ...body.spots, ...(SHAPES[look?.shape] ?? [])].map((one) => spot(one.at, one)), ...(rig.eyeWas?.spots ?? [])].filter(([x]) => Number.isFinite(x));
}

/** -> how far each bone moves: { key: [x, y, z] }. Longer legs lift all but the paws, a longer neck takes the head along. */
export function shiftsOf(bones, { short, neck, tail = 0, arms = 0 }) {
    const at = Object.fromEntries(bones.map((bone) => [bone.key, bone.at])), rise = -short * PX, long = neck * PX, way = add(at.head, at.neck1, -1), size = Math.hypot(...way), hands = at.fore3L[1] > HANDS_FROM;
    const up = (share) => [0, rise * share, 0], reach = (key) => add(at[key], at[`fore1${key[5]}`], -1).map((value, i) => value * (BUILD.arms - arms) + up(1)[i]), ahead = (share) => way.map((value, i) => (value / size) * long * share + (i === 1 ? rise : 0));
    return Object.fromEntries(bones.map(({ key }) => {
        const leg = key.startsWith('hind') || (key.startsWith('fore') && !hands), joint = Number(key[4]);
        if (leg) return [key, joint > 2 ? up(0) : up(joint === 1 ? 1 : at[key][1] / at[key.replace('2', '1')][1])];
        if (key.startsWith('fore')) return [key, reach(key)];
        if (key.startsWith('tail')) return [key, add(up(1), add(at.tail1, at[key], -1), tail)];
        return [key, key === 'neck2' ? ahead(0.5) : key === 'head' || key === 'jaw' ? ahead(1) : up(1)];
    }));
}

/**
 * rig: with `grow`, surface: of surfaceOf(), dragon: { species, look, seed }, colours: of worn.js
 * -> { body: of bodyOf(), bones: as in bonesOf() with their new places, positions, normals, made: where each point was before (eyes, mouth and markings are drawn there), uvs, weights, rough, bones held, tones: [r, g, b, 1 and more if it has a colour of its own: how many rings from the root; else r: how near something grows on it], index, folds: { from, at, out } of the wings that can fold or null }
 */
export function reshaped(rig, bound, dragon, { growth, fed, colours, fins = Infinity, eyeSize = rig.eye?.size ?? 1 }) {
    const { look } = dragon, body = agedBody(look, bodyOf(dragon, { growth, fed }), growth), bones = bonesOf(rig.bones), order = Object.fromEntries(bones.map(({ key }, i) => [key, i])), at = Object.fromEntries(bones.map((bone) => [bone.key, bone.at])), { surface, hinge } = hinged(throated(bound, bones, at), bones, at, rig.cut), eye = eyeOf({ ...rig.sockets.eyeL, size: eyeSize, form: eyeballOf(dragon) });
    const spots = spotsOf(rig, dragon, body, growth), shifts = shiftsOf(bones, { ...body, neck: body.neck + (neckOf(look)?.long ?? 0) }), shiftAt = bones.map(({ key }) => shifts[key]), count = surface.positions.length / 3;
    const wings = wingsOf(look, body.wings), arm = add(at.wing2L, at.wing1L, -1), long = Math.hypot(...arm), spread = arm.map((value) => value / long), whole = long / ELBOW, claws = rig.grow.claws, clawed = look?.claws === 'long' && Object.hasOwn(CLAWS, 'long') ? FEET.long : null;
    const horns = rig.grow.horns.map(({ line }) => line), hornLong = (LONGER_HORNS[dragon.species] ?? 1) * byAge(AGES.horns, growth) * body.horns;
    const next = bones.map(({ key, at: here }) => { const follows = bones.find(({ key: other, up }) => up === key && other.slice(0, 4) === (key === 'hip' ? 'ches' : key === 'chest' ? 'neck' : key.slice(0, 4)))?.at; return follows && BUILD.round[key.replace(/[LR]$/, '')] ? { here, share: BUILD.round[key.replace(/[LR]$/, '')], way: unit(add(follows, here, -1)) } : null; }), trunk = bones.map(({ key }) => (key === 'hip' || key === 'chest' ? 1 : key === 'tail1' ? 0.6 : key.startsWith('hind1') ? 0.4 : 0)), middle = [at.hip, at.chest, at.neck1];

    const spot = [0, 0, 0]; // thousands of points in one go: they are worked out in here, without a list for each
    const snouted = muzzled(dragon, muzzleOf(rig, surface), growth), skull = skulled(look, skullOf(rig, surface, order), growth), ahead = [0, 0, 0], behind = [0, 0, 0];
    /** Its muzzle and its skull after an animal: what is added to this point. held: how much of it goes with the head */
    const animal = (snouted || skull) && ((x, y, z, jaw, out, held = 1) => {
        const one = Boolean(snouted?.(x, y, z, jaw, out));
        if (!one) out[0] = out[1] = out[2] = 0;
        if (!skull?.(x, y, z, held, behind)) return one;
        for (let k = 0; k < 3; k++) out[k] += behind[k];
        return true;
    });
    /** Swells and moves a point as it was modelled, into `spot`. */
    function swell(x, y, z, jaw = 0, held = 1) {
        const side = Math.abs(z), middle = (z < 0 ? -1 : 1) * Math.min(1, side / 0.02); // the middle line stays in the middle
        let px = x, py = y, pz = z;
        for (let i = 0; i < spots.length; i++) {
            const one = spots[i], dx = x - one[0], dy = y - one[1], dz = side - one[2], off = (dx * dx + dy * dy + dz * dz) / (one[3] * one[3]);
            if (off > NO_MORE) continue;
            const near = Math.exp(-off), share = one[4];
            px += (dx * share + one[5]) * near;
            py += (dy * share + one[6]) * near;
            pz += dz * share * near * middle;
        }
        if (animal?.(x, y, z, jaw, ahead, held)) { px += ahead[0]; py += ahead[1]; pz += ahead[2]; }
        spot[0] = px; spot[1] = py; spot[2] = pz;
    }
    const swollen = ([x, y, z], held = 1) => { swell(x, y, z, 0, held); return [...spot]; };
    /** Farther from the line of its spine, or nearer: `spot`, in place. */
    function rounder(share) {
        const [a, b] = spot[1] < middle[1][1] ? lower : upper, ax = b[0] - a[0], ay = b[1] - a[1], t = Math.max(0, Math.min(1, ((spot[0] - a[0]) * ax + (spot[1] - a[1]) * ay) / (ax * ax + ay * ay)));
        spot[0] += (spot[0] - a[0] - ax * t) * share;
        spot[1] += (spot[1] - a[1] - ay * t) * share;
        spot[2] += spot[2] * share;
    }
    /** A young horn is small all over, a long one grows at its tip, which gets sharper. */
    function horned(x, y, z) {
        const side = z < 0 ? -1 : 1, here = [x, y, z * side];
        let least = Infinity, own = null, share = 0;
        for (const horn of horns) for (let i = 0; i < horn.length - 1; i++) {
            const way = add(horn[i + 1], horn[i], -1), off = add(here, horn[i], -1), t = Math.min(1, Math.max(0, (off[0] * way[0] + off[1] * way[1] + off[2] * way[2]) / (way[0] ** 2 + way[1] ** 2 + way[2] ** 2))), away = far(off, way.map((value) => value * t));
            if (away < least) { least = away; own = horn; share = (i + t) / (horn.length - 1); }
        }
        const small = Math.min(1, hornLong), root = own[0], point = add(root, add(here, root, -1), small), tip = add(own.at(-1), own.at(-2), -1), more = (Math.max(0, hornLong - 1) * far(own.at(-1), root) * share * share) / Math.hypot(...tip);
        swell(root[0], root[1], root[2] * side);
        const moved = [spot[0] - root[0], spot[1] - root[1], spot[2] * side - root[2]]; // in one piece with its root
        for (let k = 0; k < 3; k++) spot[k] = point[k] + tip[k] * more + moved[k];
        spot[2] *= side;
    }
    /** A wing grows from its shoulder. looks: the way it faces there, changed in place. */
    function winged(x, y, z, looks) {
        const side = z < 0 ? -1 : 1, root = z < 0 ? at.wing1R : at.wing1L, a = x - root[0], b = y - root[1], [aside, along1, across1] = foldedAt((a * spread[0] + b * spread[1]) / whole, (b * spread[0] - a * spread[1]) / whole), c = z - root[2] + side * aside * whole, out = a * spread[0] + b * spread[1] + c * spread[2], along = out * wings.long - out * wings.wide;
        spot[0] = root[0] + spread[0] * along + a * wings.wide;
        spot[1] = root[1] + spread[1] * along + b * wings.wide;
        spot[2] = root[2] + spread[2] * along + c * wings.wide;
        if (looks && (along1 || across1)) {
            const way = unit([looks[0] - side * (along1 * spread[0] - across1 * spread[1]) * looks[2], looks[1] - side * (along1 * spread[1] + across1 * spread[0]) * looks[2], looks[2]]);
            for (let k = 0; k < 3; k++) looks[k] = way[k];
        }
    }
    /** A longer claw, or one of another width: grows from its root. */
    function longer(x, y, z) {
        const side = z < 0 ? -1 : 1, here = [x, y, z * side], claw = claws.reduce((best, one) => (far(one, here) < far(best, here) ? one : best)), out = [0, 1, 2].reduce((sum, k) => sum + (here[k] - claw[k]) * claw[k + 3], 0);
        const [a, b, c] = [0, 1, 2].map((k) => claw[k] + claw[k + 3] * out * clawed.long + (here[k] - claw[k] - claw[k + 3] * out) * clawed.wide);
        swell(a, b, c * side, 0, 0);
    }
    const jawOf = (i) => { let sum = 0; for (let k = i * 4; k < i * 4 + 4; k++) if (holds[k] === order.jaw) sum += pulls[k]; return sum; };
    const breast = bones.map(({ key }) => KEEL[key] ?? 0), narrow = 1 - breastOf(dragon), stands = unit(add(at.neck2, at.hip, -1)), bent = []; // [point, how its normal goes]
    const lower = [middle[0], middle[1]], upper = [middle[1], middle[2]], { pieces: belongs, bones: holds, weights: pulls, positions: was } = surface, positions = new Float32Array(was), faces = surface.normals.slice();
    for (let i = 0; i < count; i++) {
        const x = was[i * 3], y = was[i * 3 + 1], z = was[i * 3 + 2], piece = belongs[i];
        if (piece === PIECE.wing) winged(x, y, z, faces.subarray(i * 3, i * 3 + 3));
        else if (piece === PIECE.horns && horns.length) horned(x, y, z);
        else if (clawed && piece === PIECE.claws) longer(x, y, z); else swell(x, y, z, animal ? jawOf(i) : 0, skull ? heldBy(surface, order, i) : 1);
        let fat = 0, keel = 0, dx = 0, dy = 0, dz = 0;
        const px = spot[0], py = spot[1], pz = spot[2];
        for (let k = i * 4; k < i * 4 + 4; k++) {
            const weight = pulls[k];
            if (!weight) continue;
            const bone = holds[k], shift = shiftAt[bone];
            fat += trunk[bone] * weight;
            keel += breast[bone] * weight;
            if (next[bone] && piece !== PIECE.wing) { // round the line of this bone
                const { here, way, share } = next[bone], a = px - here[0], b = py - here[1], c = pz - here[2], t = a * way[0] + b * way[1] + c * way[2], much = share * weight;
                dx += (a - way[0] * t) * much; dy += (b - way[1] * t) * much; dz += (c - way[2] * t) * much;
            }
            dx += shift[0] * weight; dy += shift[1] * weight; dz += shift[2] * weight;
        }
        if (fat > 0 && piece !== PIECE.wing) rounder(body.belly * ROUND * fat);
        if (keel > 0 && narrow > 0 && piece !== PIECE.wing) {
            const t = Math.min(1, Math.max(0, ((x - at.hip[0]) * stands[1] - (y - at.hip[1]) * stands[0] - AHEAD[0]) / (AHEAD[1] - AHEAD[0]))), much = narrow * keel, share = 1 - much * t * t * (3 - 2 * t);
            bent.push(i, share, (spot[2] * much * 6 * t * (1 - t)) / (AHEAD[1] - AHEAD[0]));
            spot[2] *= share;
        }
        positions[i * 3] = spot[0] + dx;
        positions[i * 3 + 1] = spot[1] + dy;
        positions[i * 3 + 2] = spot[2] + dz;
    }
    const carry = add(add(swollen(eye.seat), shiftAt[order.head]), eye.seat, -1), moved = { ...eye, at: add(eye.at, carry), seat: add(eye.seat, carry), middle: add(eye.middle, carry) };
    hollowed(positions, surface, moved);
    if (animal) for (let i = 0; i < count; i++) if (belongs[i] === PIECE.body) { const held = skull ? heldBy(surface, order, i) : 1, x = was[i * 3], y = was[i * 3 + 1], z = was[i * 3 + 2]; if (animal(x, y, z, 0, ahead, held)) { const n = faces.subarray(i * 3, i * 3 + 3); facing((...at) => animal(...at, held), x, y, z, jawOf(i), [...n], n); } }
    const { normals, along } = evened(surface, positions, order, { at: rig.eyeWas?.at ?? eye.seat, half: eye.half }, faces);
    for (let i = 0; i < count; i++) if (belongs[i] === PIECE.horns && horns.length) { // its painted horns go where their roots go
        const place = [was[i * 3], was[i * 3 + 1], Math.abs(was[i * 3 + 2])], [x, y, z] = horns.reduce((best, line) => (far(line[0], place) < far(best, place) ? line[0] : best), horns[0][0]);
        along(add(swollen([x, y, was[i * 3 + 2] < 0 ? -z : z]), shiftAt[order.head])).forEach((value, k) => { positions[i * 3 + k] += value; });
    }
    const lids = lidsOf({ ...surface, positions }, moved), balls = ballsOf(moved, lids), asMade = ([x, y, z], left) => [x - carry[0], y - carry[1], z - (left ? carry[2] : -carry[2])]; // its eyes are carried along whole, so they stay round
    const nearest = (root) => { let best = 0, least = Infinity; for (let i = 0; i < count / 2; i++) { if (belongs[i] !== PIECE.body) continue; const a = was[i * 3] - root[0], b = was[i * 3 + 1] - root[1], c = was[i * 3 + 2] - Math.abs(root[2]), off = a * a + b * b + c * c; if (off < least) { least = off; best = i; } } return best; };
    const brow = (x) => { let best = null; for (let i = 0; i < count / 2; i++) { const a = was[i * 3], b = was[i * 3 + 1]; if (belongs[i] === PIECE.body && Math.abs(was[i * 3 + 2]) < 0.03 && b > at.head[1] && (!best || Math.abs(a - x) - b * 0.2 < Math.abs(best[0] - x) - best[1] * 0.2)) best = [a, b, 0]; } return add(best ?? at.head, [0, -0.02, 0]); };
    /** The place on the middle of its snout where its skin looks [ahead, up]. -> { at, out } */
    const snout = ([ahead, high]) => {
        let best = 0, most = -Infinity;
        for (let i = 0; i < count / 2; i++) {
            if (belongs[i] !== PIECE.body || surface.rough[i] > 1.5 || Math.abs(was[i * 3 + 2]) > 0.02 || holds[i * 4] !== order.head || was[i * 3] < eye.seat[0]) continue;
            const like = surface.normals[i * 3] * ahead + surface.normals[i * 3 + 1] * high + was[i * 3]; // and as far ahead as there is one
            if (like > most) { most = like; best = i * 3; }
        }
        return { at: [was[best], was[best + 1], 0], out: unit([surface.normals[best], surface.normals[best + 1], 0]) };
    };
    /** A place on the sheet of its painted wing, seen from the side. -> { depth: how far aside it is there, bends: how much it goes with the outer bone }, null: beside the sheet */
    const onSheet = ([x, y]) => {
        for (let k = 0; k < surface.index.length; k += 3) {
            const three = surface.index.slice(k, k + 3);
            if (!three.every((i) => belongs[i] === PIECE.wing && was[i * 3 + 2] > 0)) continue;
            const [[ax, ay], [bx, by], [cx, cy]] = Array.from(three, (i) => was.subarray(i * 3, i * 3 + 2)), whole = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy), a = ((by - cy) * (x - cx) + (cx - bx) * (y - cy)) / whole, b = ((cy - ay) * (x - cx) + (ax - cx) * (y - cy)) / whole, shares = [a, b, 1 - a - b];
            if (!shares.every((share) => share > -1e-4)) continue;
            const mixed = (of) => shares.reduce((sum, share, n) => sum + share * of(three[n]), 0);
            return { depth: mixed((i) => was[i * 3 + 2]), bends: mixed((i) => [0, 1, 2, 3].reduce((sum, n) => sum + (holds[i * 4 + n] === order.wing2L ? pulls[i * 4 + n] : 0), 0)) };
        }
        return null;
    };
    /** The same place, but so deep under the skin. */
    const seated = (point, deep) => { const i = nearest(point) * 3, out = surface.normals.subarray(i, i + 3), high = [0, 1, 2].reduce((sum, k) => sum + (point[k] - surface.positions[i + k]) * out[k], 0); return add(point, out, -high - deep); };
    const [horn] = rig.grow.horns, root = seated(horn?.line[0] ?? add(rig.sockets.eyeL.at, [-0.14, 0.12, 0]), SEAT * 0.8), tip = rig.sockets.tailTip.at, way = add(tip, at.tail6, -1), size = Math.hypot(...way);
    const spotted = look?.wingClaws && !look.wingType && Object.hasOwn(WRISTS, dragon.species) ? WRISTS[dragon.species] : null, held0 = spotted && onSheet(spotted), bends = held0?.bends, wrist = held0 && [...spotted, held0.depth]; // of its painted wing
    const { pieces, hides } = wornBy(dragon, { under: seated, seat: { root, line: horn && [root, horn.line[1]], wide: horn?.wide[0] }, brow, snout, crown: rig.grow.crown, tail: { end: tip, way: way.map((value) => value / size), wide: 0.026 }, eye: rig.sockets.eyeL.at, claws, wing: { root: at.wing1L, wrist, way: spread, long: whole } }, colours);

    const gone = givenUp(dragon), holds1 = (seat) => { let best = seat * 4; for (let k = best + 1; k < seat * 4 + 4; k++) if (pulls[k] > pulls[best]) best = k; return bones[holds[best]].key.replace(/[LR]$/, ''); }, end = nearest(tip);
    const grown = grownOn(dragon, skinOf(surface), { at, back: rig.grow.back, brow, brows: rig.brow, eye: rig.sockets.eyeL.at, tail: { end: tip, way: way.map((value) => value / size), seat: end, uv: [...surface.uvs.subarray(end * 2, end * 2 + 2)] }, holds: holds1 }, colours, byAge(SPROUTS, growth) * (1 + OLD.sprouts * oldOf(growth)), oldOf(growth));
    const more = [...pieces, ...grown].reduce((sum, { piece }) => sum + piece.at.length / 3, balls.at.length + lids.at.length), all = count + more, grownOf = (values, each) => { const out = new values.constructor(all * each); out.set(values); return out; };
    const out = { positions: grownOf(positions, 3), normals: grownOf(normals, 3), made: grownOf(was, 3), uvs: grownOf(surface.uvs, 2), weights: grownOf(surface.weights, 4), rough: grownOf(surface.rough, 1), held: grownOf(surface.bones, 4), tones: new Float32Array(all * 4) }, corners = [];
    for (let n = 0; n < bent.length; n += 3) { // where it got narrower it faces more to the side
        const [i, share, slope] = [bent[n] * 3, bent[n + 1], bent[n + 2]], [a, b, c] = out.normals.subarray(i, i + 3), side = c / share, way = [a + stands[1] * slope * side, b - stands[0] * slope * side, side];
        out.normals.set(unit(way), i);
    }
    const near = pieces.filter(({ piece }) => piece.rounds).map(({ piece }) => coreOf(piece.at.slice(0, piece.ring * 3), piece.ring)[0].at); // where hide has grown up round a root
    for (let i = 0; i < count; i++) for (const root of near) { const a = was[i * 3] - root[0], b = was[i * 3 + 1] - root[1], c = was[i * 3 + 2] - root[2], off = a * a + b * b + c * c; if (off < ROOTS * ROOTS) out.tones[i * 4] = Math.max(out.tones[i * 4], 1 - Math.sqrt(off) / ROOTS); }
    for (let i = 0; i < count; i++) if (belongs[i] === PIECE.wing) out.tones[i * 4 + 1] = 1 - Math.min(1, Math.max(0, dotted(add([was[i * 3], was[i * 3 + 1], Math.abs(was[i * 3 + 2])], at.wing1L, -1), spread)) / ROOTED);
    const hide = HIDE_AT.map((off) => nearest(add(at.wing1L, off)));
    let from = count;
    const worn = hides.horns ? [] : rig.grow.horns.flatMap(({ line, wide }) => [1, -1].map((side) => { // its horns, where they are now: what grows beside them keeps clear
        const root = swollen([line[0][0], line[0][1], line[0][2] * side]), move = [...along(add(root, shiftAt[order.head]))];
        return line.map(([x, y, z], i) => { horned(x, y, z * side); return { at: add([...spot], move), wide: wide[i] * Math.min(1, hornLong) }; });
    }));
    const folds = { from: Infinity, at: [], out: [] }; // the wings that fold, as they lie on foot
    const root0 = root, small = Math.min(hides.horns ? 1.3 : 1, look?.horns === 'buds' ? 1 : hides.horns ? byAge(AGES.horns, growth) * body.horns : hornLong);
    for (const { piece, bone, root, foot, grows, wing } of pieces) {
        const many = piece.at.length / 3, first = beginOf(piece);
        for (let i = 0; i < many; i++) {
            const as = piece.at.slice(i * 3, i * 3 + 3), k = from + i, base = grows && baseOf(piece, i, root0, first), point = grows ? add(base, add(as, base, -1), small) : as;
            let held = [order[bone ?? 'hip'], 0, 0, 0], weights = [1, 0, 0, 0];
            if (wing) {
                const side = point[2] < 0 ? 'R' : 'L', from1 = at[`wing1${side}`], far2 = wing === 'stiff' ? 0 : wing === 'painted' ? bends : smooth((dotted(add(point, from1, -1), spread) / long - BENDS[0]) / (BENDS[1] - BENDS[0]));
                held = [order[`wing1${side}`], order[`wing2${side}`], 0, 0];
                weights = [1 - far2, far2, 0, 0];
            } else if (foot) held = [order[`${root[1] > HANDS_FROM ? 'fore' : 'hind'}4${point[2] < 0 ? 'R' : 'L'}`], 0, 0, 0];
            // it goes where its root goes, in one piece
            const looks = piece.out.slice(i * 3, i * 3 + 3);
            if (wing) winged(...point, looks);
            const own = wing ? null : bone === 'head' ? root ?? rootOf(piece, i, first) : bone ? tip : root, moved = wing ? add(spot, point, -1) : add(swollen(own, bone === 'head' ? 1 : 0), own, -1), move = bone === 'head' && !wing ? along(add(swollen(own), shiftAt[order.head])).slice() : [0, 0, 0];
            held.forEach((one, j) => shiftAt[one].forEach((value, n) => { move[n] += value * weights[j]; }));
            out.positions.set(add(add(point, moved), move), k * 3);
            out.normals.set(looks, k * 3);
            if (grows && piece.rounds) { const under = nearest(as) * 2; out.made.set([PLACED + surface.uvs[under], PLACED + surface.uvs[under + 1], 9], k * 3); } // hide has the colour of the skin it grew out of
            else out.made.set([9, 9, 9], k * 3); // far from eyes, mouth and markings
            out.tones.set([...piece.tone.slice(i * 4, i * 4 + 3), 1 + piece.tone[i * 4 + 3]], k * 4);
            if (piece.folded) {
                const shut = piece.folded.at.slice(i * 3, i * 3 + 3), faced = piece.folded.out.slice(i * 3, i * 3 + 3);
                winged(...shut, faced);
                folds.from = Math.min(folds.from, k);
                folds.at.push(...add(spot, move));
                folds.out.push(...faced);
            }
            if (piece.grain) out.uvs.set(piece.grain[i], k * 2);
            if (piece.cut) out.rough[k] = CARD; // its outline is cut out of it, its contour drawn in there
            if (piece.rounds) out.uvs.set([piece.rounds[i], HIDE], k * 2);
            out.held.set(held, k * 4);
            out.weights.set(weights, k * 4);
        }
        for (const corner of piece.corners) corners.push(from + corner);
        if (grows && piece.ring && !piece.rounds) worn.push(coreOf(out.positions.subarray(from * 3, (from + many) * 3), piece.ring));
        from += many;
    }
    for (const { piece, seat, right } of grown) { // goes where the skin at its root goes, with all of that
        const many = piece.at.length / 3;
        for (let i = 0; i < many; i++) {
            const k = from + i, root = (seat[i] ?? seat) + (right ? count / 2 : 0);
            for (let n = 0; n < 3; n++) out.positions[k * 3 + n] = piece.at[i * 3 + n] + positions[root * 3 + n] - was[root * 3 + n];
            out.normals.set(piece.out.slice(i * 3, i * 3 + 3), k * 3);
            out.made.set(piece.places[i], k * 3);
            out.tones.set([...piece.tone.slice(i * 4, i * 4 + 3), 1 + piece.tone[i * 4 + 3]], k * 4);
            out.uvs.set(piece.grain[i], k * 2);
            out.held.set(surface.bones.subarray(root * 4, root * 4 + 4), k * 4);
            out.weights.set(pulls.subarray(root * 4, root * 4 + 4), k * 4);
            out.rough[k] = CARD;
        }
        parted(out.positions.subarray(from * 3, (from + many) * 3), piece.columns, worn, piece.joined);
        for (const corner of piece.corners) corners.push(from + corner);
        from += many;
    }
    balls.at.forEach((point, i) => {
        const k = from + i;
        out.positions.set(point, k * 3);
        out.normals.set(balls.out[i], k * 3);
        out.made.set(asMade(point, i < balls.at.length / 2), k * 3);
        out.held[k * 4] = order.head;
        out.weights[k * 4] = 1;
        out.rough[k] = EYEBALL;
    });
    const sewn = from + balls.at.length;
    lids.at.forEach((point, i) => {
        const k = sewn + i, holding = new Map(), tone = [0, 0];
        for (const [one, share] of lids.from[i]) {
            for (let n = one * 4; n < one * 4 + 4; n++) if (pulls[n]) { const bone = lids.lid[i] && holds[n] === order.jaw ? order.head : holds[n]; holding.set(bone, (holding.get(bone) ?? 0) + pulls[n] * share); } // a yawn does not pull at its lids
            for (let n = 0; n < 2; n++) tone[n] += out.tones[one * 4 + n] * share;
            out.rough[k] += surface.rough[one] * share;
        }
        const most = [...holding].sort(([p, x], [q, y]) => y - x || p - q).slice(0, 4), whole = most.reduce((sum, [, weight]) => sum + weight, 0);
        most.forEach(([bone, weight], n) => { out.held[k * 4 + n] = bone; out.weights[k * 4 + n] = weight / whole; });
        out.positions.set(point, k * 3);
        out.normals.set(lids.out[i], k * 3);
        out.made.set(lids.lid[i] ? asMade(point, i < lids.at.length / 2) : was.slice(lids.from[i][0][0] * 3, lids.from[i][0][0] * 3 + 3), k * 3);
        out.uvs.set(lids.uvs.slice(i * 2, i * 2 + 2), k * 2);
        out.tones.set([...tone, lids.lid[i]], k * 4);
    });
    const lift = [0, -soleOf(out, surface, order), 0]; // smaller paws of a grown one would hang in the air, the large ones of a young one go into the ground
    for (const all of [out.positions, folds.at]) for (let i = 1; i < all.length; i += 3) all[i] += lift[1];
    for (let i = 0; i < count; i++) if (belongs[i] === PIECE.body && out.positions[i * 3 + 1] < 0) out.positions[i * 3 + 1] *= FLAT; // the round heels of a baby
    for (const line of worn) for (const { at: point } of line) point[1] += lift[1];
    return { ...out, horns: worn, hide: hide.flatMap((i) => [...surface.uvs.subarray(i * 2, i * 2 + 2)]), hideFrom: hide[0], folds: folds.at.length ? folds : null, sewn: { from: sewn, of: lids.from }, lids: lids.tones, body, bones: bones.map((bone) => ({ ...bone, at: add(add(bone.key === 'jaw' && hinge ? hinge : bone.at, shifts[bone.key]), lift) })), index: Uint16Array.from([...balls.corners.map((corner) => from + corner), ...lids.corners.map((corner) => sewn + corner), ...keptOf(rig, surface, hides, gone, fins, lids.gone), ...corners]) };
}

/** What a horn grows out of: branches too come out of the one root in the skull, only the one on the brow has its own, and thorns come out of the skin. */
const baseOf = (piece, i, [x, y, z], first) => piece.skin ?? (Math.abs(first[2]) < 0.02 ? rootOf(piece, i, first) : [x, y, piece.at[i * 3 + 2] < 0 ? -z : z]);
/** The place a piece begins at: the middle of the first ring of a tube. */
const beginOf = ({ at, ring }) => (ring ? coreOf(at.slice(0, ring * 3), ring)[0].at : at.slice(0, 3));
/** A horn moves with the place it begins at. */
const rootOf = (piece, i, first) => [first[0], first[1], Math.abs(first[2])].map((value, k) => (k === 2 && piece.at[i * 3 + 2] < 0 ? -value : value));

/** How high the soles of its hind paws lie, heights. */
function soleOf({ positions }, { pieces, bones, weights }, order) {
    let low = Infinity;
    for (let i = 0; i < pieces.length; i++) if (pieces[i] === PIECE.body && weights[i * 4] > 0.5 && (bones[i * 4] === order.hind4L || bones[i * 4] === order.hind4R)) low = Math.min(low, positions[i * 3 + 1]);
    return Number.isFinite(low) ? low : 0;
}

/** The corners of the net without what the dragon has something else for. */
function keptOf(rig, { index, ends, pieces, positions }, hides, gone, fins, open) {
    const kept = [];
    for (let i = 0; i < ends[0]; i += 3) {
        const piece = pieces[index[i]];
        if (open.has(i)) continue;
        if ((hides.wing && piece === PIECE.wing) || (hides.horns && piece === PIECE.horns) || (hides.claws && piece === PIECE.claws && positions[index[i] * 3 + 1] < HANDS_FROM)) continue;
        kept.push(index[i], index[i + 1], index[i + 2]);
    }
    for (let one = 1; one < ends.length && one <= fins; one++) if (!hides[rig.grow.fins[one - 1]] && !gone.has(rig.grow.fins[one - 1])) for (let i = ends[one - 1]; i < ends[one]; i++) kept.push(index[i]);
    return kept;
}

// The parts of one dragon's look on its 3D form: horns, tail tip, fins, claws, each where the form has a place for them (rig.grow). Pure.
import { BACK_FINS } from '../../data/dragonBackFins.js';
import { CLAWS } from '../../data/dragonClaws.js';
import { BACK, BROW, BUD_COLLAR, CHEEK, COLLAR, CROWN, EGG_TOOTH, FEET, FORM_PAIRS, SEAT, SHIELD, SKULL, SPREAD, TIPS } from '../../data/dragonFormParts.js';
import { FINS } from '../../data/dragonFins.js';
import { GROWN, MISSING } from '../../data/dragonHeads.js';
import { CAP_SEAT, mushroomOf } from '../../data/dragonMushrooms.js';
import { TAIL_TIPS } from '../../data/dragonTailTips.js';
import { WING_CLAWS, WING_TYPES } from '../../data/dragonWingTypes.js';
import { hashText, seeded } from '../random.js';
import { capOn } from './cap.js';
import { along, blade, collar, horn, mirrored, mix, skin, tube, unit } from './parts.js';
import { HANDS_FROM } from './rig.js';
import { clawsAt, wingsOfType } from './wings.js';

const DEGREE = Math.PI / 180, THICK = 0.006;
const both = (pieces) => [...pieces, ...pieces.map(mirrored)];
const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/** The hide round a horn that begins with this line. */
const seated = (line, wide, hide, edge = COLLAR.horn) => collar([line[0], line.reduce((best, point) => (far(point, line[0]) <= SEAT * 1.15 ? point : best))], wide, edge, hide);
/** seat: { root, line, wide } of the horn it was painted with, brow: (x) -> a point on the middle of its forehead. */
function hornsOf(name, species, seat, brow, { lit, dark }, hide) {
    const { one, shield } = GROWN[name], pair = GROWN[name].pair && { ...GROWN[name].pair, ...FORM_PAIRS[name] }, misses = MISSING[species] ?? [], pieces = [];
    const made = ({ long, wide, bend, turn = 0, blunt, grain, tines }, root, spread, size) => horn({ root, lean: 12 + turn, bend, long: long * SKULL * size + SEAT, wide: (long * wide * SKULL * size) / 2 + 0.006, spread, seat: SEAT, blunt, grain, tines, lit, dark });
    const grown = (one, wide) => [...one.pieces, seated(one.line, wide, hide, name === 'buds' ? BUD_COLLAR : undefined)], thick = ({ long, wide }, size) => (long * wide * SKULL * size) / 2 + 0.006;
    if (pair && !misses.includes('pair')) pieces.push(...both(grown(made(pair, seat.root, SPREAD[name] ?? SPREAD.others, 1), thick(pair, 1))));
    if (one && !misses.includes('one')) pieces.push(...grown(made(one, brow(seat.root[0] + BROW.ahead), [0, 0], BROW.size), thick(one, BROW.size)));
    if (shield && !misses.includes('shield')) {
        const { ribs, to, root, long, sides, behind, lean, thick, bay, pale } = SHIELD, middle = [seat.root[0] - behind, seat.root[1] - 0.09, 0], thin = mix(hide.lit, ...pale), roots = [], tips = [], tones = [];
        for (let rib = 0; rib < ribs; rib++) for (const [on, reach, share] of rib < ribs - 1 ? bay : [bay[0]]) {
            const aside = ((rib + on) / (ribs - 1)) * 2 - 1, turn = aside * to * DEGREE, way = unit([-lean, Math.cos(turn), Math.sin(turn)]), tone = mix(hide.dark, thin, share);
            roots.push(middle.map((value, k) => value + (k ? way[k] * root : 0)));
            tips.push(roots.at(-1).map((value, k) => value + way[k] * long * reach * (1 - sides * Math.abs(aside))));
            tones.push([mix(tone, hide.dark, 0.35), tone]);
        }
        pieces.push(skin(roots, tips, thick, tones));
    }
    return pieces;
}

function tailTip(name, { end, way, wide }, colours, hide) {
    const { blades = [], knob, studs = 0, flat, bend } = TIPS[name], up = unit([-way[1], way[0], 0]);
    const pieces = blades.map(([turn, long, wide]) => blade({ root: end.map((value, i) => value - way[i] * 0.03), way: unit(way.map((value, i) => value * Math.cos(turn * DEGREE) + up[i] * Math.sin(turn * DEGREE))), across: up, long, wide, flat, bows: up.map((value) => value * Math.sign(turn || 1)), bend, around: 4, ...colours }));
    pieces.push(collar([-0.05, -0.012].map((go) => end.map((value, i) => value + way[i] * go)), wide, COLLAR.tail, hide));
    if (!knob) return pieces;
    const at = (go) => end.map((value, i) => value + way[i] * (go - 0.03));
    pieces.push(tube(knob.map(([go]) => at(go)), knob.map(([, wide]) => wide), { tones: knob.map((_, i) => mix(colours.dark, colours.lit, 0.25 + i * 0.15)), around: 8 }));
    for (let i = 0; i < studs; i++) {
        const turn = (i / studs) * Math.PI * 2, go = unit([up[0] * Math.cos(turn), up[1] * Math.cos(turn), Math.sin(turn)]);
        pieces.push(tube([0.05, 0.09, 0.125].map((out) => at(0.08).map((value, k) => value + go[k] * out)), [0.03, 0.02, 0.002], { tones: [colours.dark, colours.lit, colours.lit] }));
    }
    return pieces;
}

/** Thorns like its horns, on the middle of its head. crown: [x, y, out x, out y, half how wide, how long] */
const crownOf = (crown, species, { lit, dark }) => crown.flatMap(([x, y, a, b, wide, long]) => horn({ root: [x - a * SEAT * 0.6, y - b * SEAT * 0.6, 0], lean: Math.atan2(-a, b) / DEGREE, bend: CROWN.bend, long: long + SEAT * 0.6, wide, spread: [0, 0], steps: 4, seat: SEAT * 0.6, grain: CROWN.grain[species] ?? 'ringed', lit, dark }).pieces);

/** at, out: a point of the skin on the tip of its snout, and where that looks. The tooth sits in the skin. */
function eggTooth({ at, out }) {
    const { long } = EGG_TOOTH, deep = long * 0.5;
    return horn({ ...EGG_TOOTH, root: [at[0] - out[0] * deep, at[1] - out[1] * deep, 0], lean: Math.atan2(-out[0], out[1]) / DEGREE, long: long + deep, spread: [0, 0], seat: deep, steps: 4 }).pieces;
}

/** back: [x, y, out x, out y] from the neck to the tail. -> pieces, each with the place on the back it grows from */
function backFin(name, back, { lit, dark }) {
    const { high, over, rays, count, wide, from, to } = BACK[name], place = (share) => along(back, from + (to - from) * Math.min(1, Math.max(0, share))), foot = ([x, y, a, b], deep) => [x - a * deep, y - b * deep, 0];
    // in the bend of the tail the rays come together: there it is lower, so that none crosses the next
    const room = (share) => { const [a, b] = [place(share - 0.03), place(share + 0.03)], far = Math.hypot(b[0] - a[0], b[1] - a[1]), meets = -((b[2] - a[2]) * (b[0] - a[0]) + (b[3] - a[3]) * (b[1] - a[1])) / far ** 2; return meets > 0 ? 0.6 / meets : Infinity; }, highAt = (share) => Math.min(room(share), high * along(over, share));
    if (name === 'plates') return Array.from({ length: count }, (_, i) => {
        const share = (i + 0.5) / count, spot = place(share), next = place(Math.min(1, share + 0.03)), long = highAt(share);
        return { root: foot(spot, 0), piece: blade({ root: foot(spot, 0.015), way: unit([spot[2], spot[3], 0]), across: unit([next[0] - spot[0], next[1] - spot[1], 0]), long: long + 0.015, wide: wide * (0.6 + 0.4 * along(over, share)), flat: 0.3, lit, dark, steps: 4, around: 4 }) };
    });
    // the sail: from ray to ray, each piece hangs on its own place of the back; between two rays its edge is lower
    const steps = (rays - 1) * 2, spots = Array.from({ length: steps + 1 }, (_, i) => { const share = i / steps, spot = place(share), up = highAt(share) * (i % 2 ? 0.8 : 1), ray = mix(dark, lit, 0.35); return { root: foot(spot, 0.012), tip: foot(spot, -up), tones: i % 2 ? [lit, lit] : [ray, ray] }; });
    return spots.slice(1).map((spot, i) => ({ root: spots[i].root, end: spot.root, piece: skin([spots[i].root, spot.root], [spots[i].tip, spot.tip], THICK, [spots[i].tones, spot.tones]) }));
}

function cheekFins(rays, eye, { lit, dark }) {
    const { from, to, turn, long, out } = CHEEK, steps = (rays.length - 1) * 2, roots = [], tips = [], tones = [];
    for (let i = 0; i <= steps; i++) {
        const share = i / steps, off = mix(from, to, share), angle = (turn[0] + (turn[1] - turn[0]) * share) * DEGREE, root = [eye[0] - off[0], eye[1] - off[1], eye[2] + off[2]], way = unit([-Math.cos(angle), -Math.sin(angle), out]);
        roots.push(root);
        tips.push(root.map((value, k) => value + way[k] * long * along(rays, share) * (i % 2 ? 0.8 : 1)));
        tones.push(i % 2 ? [lit, lit] : [dark, dark]);
    }
    return both([skin(roots, tips, THICK, tones)]);
}

/** claws: [at, way, long, wide] of one side. Those of one foot lie close together. */
const feetOf = (claws) => claws.reduce((feet, claw) => { const foot = feet.find(([first]) => far(first, claw) < 0.12); if (foot) foot.push(claw); else feet.push([claw]); return feet; }, []);
function feetWear(name, claws, { lit, dark }, bright) {
    return feetOf(claws).filter(([toe]) => name !== 'hooves' || toe[1] < HANDS_FROM).flatMap((foot) => {
        const toes = [...foot].sort((a, b) => a[2] - b[2]), root = toes[0].slice(0, 3).map((_, i) => toes.reduce((sum, toe) => sum + toe[i], 0) / toes.length), { long, wide, back } = FEET.hooves;
        const pieces = name === 'webbed'
            ? [skin(toes.map((toe) => toe.slice(0, 3).map((value, i) => value * 0.5 + root[i] * 0.5 - toe[i + 3] * FEET.webbed.back)), toes.map((toe, i) => toe.slice(0, 3).map((value, k) => value + toe[k + 3] * toe[6] * FEET.webbed.reach * (i % 2 ? 0.92 : 1))), THICK * 0.8, toes.map((_, i) => (i % 2 ? [lit, lit] : [dark, lit])))]
            : [-1, 1].map((side) => tube([-0.3, 0.35, 1].map((go) => [root[0] + (go - back) * long, root[1] - Math.max(0, go) * 0.012, root[2] + side * wide * 0.78]), [0.75, 1, 0.4].map((share) => share * wide), { flat: 0.8, tones: [dark, bright.dark, bright.dark] }));
        return both(pieces).map((piece) => ({ piece, root, foot: true }));
    });
}

/**
 * places: { seat, brow, snout, crown, tail: { end, way }, back, eye, claws, wing }, colours: of tintOf (tint.js).
 * -> { pieces: [{ piece, bone: the one it hangs on (root: where in one piece), or root (and end): it goes with the body there }], hides: { horns, claws, tail, back, ear, wing, necklace, cap } what it had there before }
 */
export function wornBy({ species, look, seed }, places, colours) {
    const pieces = [], hides = { horns: false, claws: false, tail: false, back: false, ear: false, wing: false, necklace: true, cap: false }, mushroom = mushroomOf({ species, look }); // a necklace is nothing that grows
    if (mushroom) { hides.cap = true; for (const piece of capOn(mushroom, colours.cap, CAP_SEAT, seeded((seed ^ hashText('mushroom')) >>> 0))) pieces.push({ piece, bone: 'head', root: CAP_SEAT.middle }); }
    if (look?.horns && GROWN[look.horns]) { hides.horns = true; for (const piece of hornsOf(look.horns, species, places.seat, places.brow, colours.horns, colours.hide)) pieces.push({ piece, bone: 'head', grows: true }); }
    else if (places.seat.line) for (const piece of both([collar([places.seat.line[0], mix(places.seat.line[0], places.seat.line[1], Math.min(1, (SEAT * 1.15) / far(...places.seat.line)))], places.seat.wide * 0.94, COLLAR.horn, colours.hide)])) pieces.push({ piece, bone: 'head', grows: true });
    if (places.crown && !hides.horns) for (const piece of crownOf(places.crown, species, colours.horns)) pieces.push({ piece, bone: 'head', grows: true });
    if (look?.eggTooth) { const tip = places.snout(EGG_TOOTH.faces); for (const piece of eggTooth(tip)) pieces.push({ piece, bone: 'head', root: tip.at }); }
    if (look?.tail) { hides.tail = true; for (const piece of tailTip(look.tail, places.tail, colours[TAIL_TIPS[look.tail].of], colours.hide)) pieces.push({ piece, bone: 'tail6' }); }
    if (look?.back) { hides.back = true; pieces.push(...backFin(look.back, places.back, colours[BACK_FINS[look.back].of])); }
    hides.ear = Boolean(look?.fins);
    if (look && Object.hasOwn(WING_TYPES, look.wingType ?? '')) { hides.wing = true; for (const piece of wingsOfType(look.wingType, places.wing, colours, look.wingClaws)) pieces.push({ piece, wing: WING_TYPES[look.wingType].bends ? 'bends' : 'stiff' }); }
    else if (look && Object.hasOwn(WING_CLAWS, look.wingClaws ?? '')) for (const piece of clawsAt(look.wingClaws, places.wing, colours)) pieces.push({ piece, wing: 'painted' });
    if (look?.fins) for (const piece of cheekFins(FINS[look.fins].rays, places.eye, colours.wing)) pieces.push({ piece, bone: 'head' });
    if (look?.claws && look.claws !== 'long' && Object.hasOwn(CLAWS, look.claws)) { hides.claws = look.claws === 'hooves'; pieces.push(...feetWear(look.claws, places.claws, colours.wing, colours.claws)); }
    return { pieces, hides };
}

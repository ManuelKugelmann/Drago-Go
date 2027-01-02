// Other wings on a 3D form (data/dragonWingTypes.js), made of numbers like all its parts: once spread, once folded as they are held on foot. Pure.
import { TINTS } from '../../data/dragonGrowths.js';
import { WING_CLAWS, WING_TYPES } from '../../data/dragonWingTypes.js';
import { mirrored, mix, outwards, sheet, tube, unit } from './parts.js';
import { GRAIN } from './wing-shade.js';

const DEGREE = Math.PI / 180;
const THICK = 0.0035, BOW = 0.045, PLEAT = 0.007, UNDER = 0.012, LAYER = 0.014; // half of the skin, how far a wing bows to the side, how far folded rays lie before and behind each other, how far the second skin lies under the first, how far a row of feathers lies over the next; heights of the dragon
const DIM = 0.3, WARMER = 0.45; // darker ones than this get so much of the hide's colour, else nothing on them can be seen
const RIM = 0.55; // how light the edge of another colour is
const PALE = [0.95, 0.93, 0.89], LIT = 1.12;
const QUARTZ = { much: 0.4, dark: 0.62 }; // so much of clear quartz is in the crystals of a dragon that has none but in its wings, and how dark that is at the root
const ROWS = [0, 0.4, 0.74, 1], FLAP = [0, 0.55, 1], BETWEEN = [1 / 3, 2 / 3], HALFWAY = [1 / 2]; // of a skin from its root to its edge, between two rays, and between two where there are many or where it is only a flap at the body
const VANE = [0, 0.4, 0.75, 1]; // of a sheet of feathers from their roots to their tips
const LEANS = 0.3; // how much a leaf, a shard or an insect's wing is turned about its own length, each one the other way than the one before: seen from the edge they are not all gone at once
const SLIM = 0.8, DOWN = 22; // the bone of a feathered wing, and how many rows of small feathers or scales go round one as long as the wing
const FOLDED = -20; // degrees: folded, the claws at its wrist point up and ahead
const SHOULDER = { from: -0.12, ends: [0.12, 0.27], wide: [0.05, 0.088, 0.058, 0.02], flat: 0.62, sinks: [0.075, 0.025, 0, 0] }; // the muscle a wing grows out of, shares of its length; spread, its near end goes down into the back
// How wide a blade is on its way from the root to the tip; edges: a little more or less of that on the one side and on the other.
const CUTS = {
    round: { shares: [0, 0.16, 0.42, 0.72, 0.9, 1], wide: [0.12, 0.5, 0.95, 0.96, 0.62, 0.05] },
    sharp: { shares: [0, 0.12, 0.4, 0.72, 0.92, 1], wide: [0.5, 0.75, 1, 0.8, 0.35, 0.02] },
    leaf: { shares: [0, 0.1, 0.24, 0.38, 0.5, 0.58, 0.66, 0.8, 0.92, 1], wide: [0.1, 0.42, 0.8, 0.97, 1, 1, 0.95, 0.72, 0.38, 0.02], edges: [[1, 1.04, 0.94, 1.05, 0.96, 1.03, 0.95, 1.06, 0.95, 1], [1, 0.95, 1.05, 0.95, 1.02, 0.6, 1.02, 0.94, 1.08, 1]] }, // with a bite in it
    lobed: { shares: [0, 0.08, 0.2, 0.29, 0.41, 0.5, 0.62, 0.7, 0.81, 0.88, 0.95, 1], wide: [0.1, 0.28, 0.82, 0.46, 1, 0.52, 1, 0.5, 0.86, 0.5, 0.56, 0.04] },
    slim: { shares: [0, 0.16, 0.42, 0.72, 1], wide: [0.25, 0.8, 1, 0.7, 0.03] },
    wavy: { shares: [0, 0.1, 0.2, 0.3, 0.41, 0.52, 0.63, 0.74, 0.85, 0.94, 1], wide: [0.3, 0.68, 0.98, 0.82, 1.02, 0.85, 1, 0.8, 0.82, 0.5, 0.03] },
    slant: { shares: [0, 0.1, 0.8, 1], wide: [0.6, 1, 0.98, 0.1], edges: [[1, 1, 1, 7], [1, 1, 0.9, 1]] },
    disc: { shares: [0, 0.12, 0.34, 0.68, 0.88, 1], wide: [0.3, 0.7, 1, 1, 0.72, 0.18] },
};

/** A value of a row between the one before i and i, on a curve through all of them. */
const between = (row, i, share) => row[i].map((next, k) => {
    const value = row[i - 1][k], before = (row[i - 2] ?? row[i - 1])[k], after = (row[i + 1] ?? row[i])[k], from = (next - before) / 2, to = (after - value) / 2;
    return value + share * (from + share * (3 * (next - value) - 2 * from - to + share * (2 * (value - next) + from + to)));
});
/** The place so far on along a line. */
function after(line, far) {
    for (let i = 1, left = far; ; i++) {
        const [a, b] = [line[i - 1], line[i]], long = Math.hypot(b[0] - a[0], b[1] - a[1]), share = left / long;
        if (share <= 1 || i === line.length - 1) return [a[0] + (b[0] - a[0]) * share, a[1] + (b[1] - a[1]) * share];
        left -= long;
    }
}
const rounded = (line) => line.flatMap((point, i) => (i ? [between(line, i, 0.5), point] : [point]));

/** The colours of a wing of leaves or crystals: those of what else grows on the dragon, or its own, with some quartz in its crystals. */
function grownIn({ grows, grain }, painted) {
    if (!grows) return painted;
    if (painted.sorted) return { ...painted, wing: painted.sorted, horns: painted.sorted };
    const milky = (tone, light) => mix(tone, TINTS.clear.map((value) => value * light), QUARTZ.much);
    return grain === 'crystal' ? { ...painted, wing: { lit: milky(painted.wing.lit, 1), dark: milky(painted.wing.dark, QUARTZ.dark) } } : painted;
}

/**
 * seat: { root: of the left wing, way: out along it, long: of the painted one }, colours: { wing, horns, hide, claws }: each { lit, dark }
 * -> pieces of both wings as they lie in the plane they were made in, the pose turns them out; folded: { at, out } of each as it is on foot
 */
export function wingsOfType(name, seat, painted, claws) {
    const type = WING_TYPES[name], given = grownIn(type, painted), { wing, hide } = given, warm = type.warm ?? (Math.max(...wing.lit) < DIM ? WARMER : 0);
    const colours = { ...given, wing: { lit: mix(wing.lit, hide.lit, warm).map((value) => Math.min(1, value * (type.warm ? LIT : 1))), dark: mix(wing.dark, hide.dark, type.warm ? warm * 0.6 : 0) } };
    const own = { ...type, claws: claws ?? type.claws }, folded = shaped(own, seat, colours, true);
    return shaped(own, seat, colours, false).map((piece, i) => ({ ...piece, folded: { at: folded[i].at, out: folded[i].out } })).flatMap((piece) => [piece, mirrored(piece)]);
}

const CURVED = [0, 0.36, 0.74, 1], TAPER = [1.25, 0.96, 0.6, 0.06]; // a claw from the skin it sits in to its point
/** One claw. at: its root, along, back: the ways of the wing's plane, long, thick: heights */
function clawAt(at, along, back, [angle, far, thick], bend, whole, { claws, hide }) {
    let spot = at;
    const line = CURVED.map((share, i) => {
        if (i) { const turn = (angle + bend * share) * DEGREE, step = (share - CURVED[i - 1]) * far * whole; spot = spot.map((value, k) => value + (along[k] * Math.cos(turn) + back[k] * Math.sin(turn)) * step); }
        return spot;
    });
    return tube(line, TAPER.map((share) => share * thick * whole), { flat: 0.8, tones: [hide.dark, mix(hide.dark, claws.dark, 0.7), claws.dark, claws.lit], around: 4 });
}
/** Claws for a painted wing: at its wrist, on both sides. */
export const clawsAt = (name, { wrist, way, long }, colours) => (wrist ? WING_CLAWS[name].list : []).map((one) => clawAt(wrist, way, [-way[1], way[0], 0], one, WING_CLAWS[name].bend, long, colours)).flatMap((piece) => [piece, mirrored(piece)]);

function shaped({ arm: open, fans = [], blades, over, short, claws, grain: drawn, rest }, { root, way, long: whole }, colours, folds) {
    const long = whole * (folds ? rest.size : 1), arm = open?.map(([out, behind, wide], i) => [...(folds ? rest.arm[i] : [out, behind]), wide]), back = [-way[1], way[0], 0], pieces = [];
    const place = ([out, behind], aside = 0) => root.map((value, k) => value + (way[k] * out + back[k] * behind) * long + (k === 2 ? BOW * (folds ? 0.4 : 1) * Math.sin(Math.PI * Math.min(1, Math.max(0, out))) + aside : 0));
    const go = ([out, behind], angle, far) => [out + Math.cos(angle * DEGREE) * far, behind + Math.sin(angle * DEGREE) * far];
    /** Folded the rays lie close together and point back. */
    const turned = (angle, middle) => (folds ? rest.turn + (angle - middle) * rest.tight : angle), reach = (far) => far * (folds ? rest.long : 1);
    const middleOf = (angles) => (Math.min(...angles) + Math.max(...angles)) / 2;

    // its muscle goes where the wing goes, folded too
    const rays = (fans[0]?.rays ?? blades.list.map(([, , angle]) => [angle])).map(([angle]) => angle), first = arm?.slice(0, 3) ?? [[0, 0]], ahead = first.length > 2 ? first : [...first, go(first.at(-1), turned(arm ? middleOf(rays) : rays[0], middleOf(rays)), 1)], { from, ends, wide, flat, sinks } = SHOULDER;
    const muscle = tube([[from, 0.05], [0, 0], ...ends.map((far) => after(ahead, far))].map((at, i) => place(at, folds ? 0 : sinks[i] * whole)), wide.map((value) => value * whole), { flat, across: back, tones: [0, 0, 0.05, 0.12].map((share) => mix(colours.hide.lit, colours.hide.dark, share)), around: 7, rings: 4 });
    muscle.rounds = wide.flatMap(() => Array.from({ length: 7 }, (_, k) => 1 - Math.abs((k / 7) * 2 - 1)));
    pieces.push(muscle);
    if (arm) {
        const line = rounded(arm), feathered = Boolean(blades?.many), around = feathered ? 6 : 5, far = line.reduce((sum, at, i) => sum + (i && Math.hypot(at[0] - line[i - 1][0], at[1] - line[i - 1][1])), 0), bone = tube(line.map((at) => place(at)), line.map(([, , thick]) => thick * whole * (feathered ? SLIM : 1)), { tones: line.map((_, i) => mix(colours.hide.lit, colours.hide.dark, 0.25 + (0.35 * i) / line.length)), around, rings: Math.round(far * DOWN), ...(feathered && { flat: 0.6, across: back }) });
        bone.rounds = line.flatMap(() => Array.from({ length: around }, (_, k) => 1 - Math.abs((k / around) * 2 - 1)));
        pieces.push(bone);
    }
    if (arm?.length > 2) for (const one of WING_CLAWS[claws]?.list ?? []) pieces.push(clawAt(place(arm[2], 0.004), way, back, folds ? [one[0] + FOLDED, ...one.slice(1)] : one, WING_CLAWS[claws].bend, whole, colours));
    fans.forEach(({ from: seat, rays, sag, bones, rim }, n) => {
        const begin = folds ? rest.from[n] : seat, middle = middleOf(rays.map(([angle]) => angle)), { lit, dark } = colours.wing, edge = colours.horns, columns = [], shades = [], more = n || rays.length > 5 ? HALFWAY : BETWEEN, rows = rim < 1 ? [0, rim - 0.01, rim + 0.01, 1] : n ? FLAP : ROWS;
        rays.forEach(([angle, far], i) => {
            for (const share of i ? [...more, 1] : [1]) {
                const [a, b] = i ? between(rays, i, share) : [angle, far], deep = 1 - sag * Math.sin(Math.PI * share), pleat = folds ? PLEAT * Math.cos(Math.PI * (i - 1 + share)) : 0;
                columns.push(rows.map((row) => place(go(begin, turned(a, middle), reach(b) * row * (1 - (1 - deep) * row * row)), pleat * row - n * UNDER)));
                shades.push(rows.map((row) => (row > rim ? mix(edge.dark, edge.lit, RIM) : mix(dark, lit, Math.min(1, 0.25 + row)))));
            }
            if (bones) pieces.push(tube([0, 0.5, 1].map((share) => place(go(begin, turned(angle, middle), reach(far) * share), folds ? PLEAT * Math.cos(Math.PI * i) * share : 0)), [1, 0.75, 0.2].map((share) => bones * whole * share), { tones: [0.5, 0.65, 0.8].map((share) => mix(colours.hide.dark, colours.hide.lit, share)), around: 3 }));
        });
        const skin = sheet(columns, THICK, shades);
        skin.grain = [0, 1].flatMap(() => columns.flatMap((_, i) => rows.map((row) => [i / (more.length + 1), GRAIN[drawn] + row])));
        pieces.push(skin);
    });
    /** Many feathers on one sheet (shade.js): list says where and how long they are at some places, those between lie on a curve through them. */
    const plumage = ({ of, list, many, rows = 1, pale = 0 }, aside) => {
        const middle = middleOf(list.map((one) => one[2])), [lit, dark] = [colours[of].lit, colours[of].dark].map((tone) => mix(tone, PALE, pale)), last = list.length - 1, beyond = last / (many - 1) / 2, spots = [-beyond, ...list.flatMap((_, i) => (i ? [i - 0.5, i] : [i])), last + beyond];
        const at = [], tone = [], grain = [], corners = [], from = folds ? rest.from : 1;
        for (const spot of spots) {
            const i = Math.min(last, Math.max(1, Math.ceil(spot))), [out, behind, angle, far] = between(list, i, spot - i + 1), seat = [out * from, behind * from + (1 - from) * 0.06];
            for (const share of VANE) {
                at.push(...place(go(seat, turned(angle, middle), reach(far) * share), aside + (folds ? 0.012 * spot / last : 0)));
                tone.push(...mix(dark, lit, 0.35 + 0.65 * share), 0);
                grain.push([(spot / last) * (many - 1), GRAIN.plumes + (rows - 1) * 2 + share]);
            }
        }
        const deep = VANE.length;
        for (let i = 0; i < spots.length - 1; i++) for (let j = 0; j < deep - 1; j++) { const a = i * deep + j; corners.push(a, a + deep, a + 1, a + deep, a + deep + 1, a + 1); }
        pieces.push(outwards({ at, out: at.map((_, i) => (i % 3 === 2 ? 1 : 0)), tone, corners, grain, cut: true }));
    };
    const row = ({ of, flat: thin, list, cut, pale = 0, grain = drawn }, aside) => {
        const middle = middleOf(list.map((one) => one[2])), { shares, wide: widths, edges } = CUTS[cut], [lit, dark] = [colours[of].lit, colours[of].dark].map((tone) => mix(tone, PALE, pale));
        list.forEach(([out, behind, angle, far, broad], i) => {
            const seat = folds && typeof rest.from === 'number' ? [out * rest.from, behind * rest.from + (1 - rest.from) * 0.06] : folds ? rest.arm[2] : [out, behind], turn = turned(angle, middle), ends_ = [place(seat), place(go(seat, turn, reach(far)))], over_ = aside + (folds && rest.over ? rest.over : 0.003) * i;
            const [side, high] = unit([ends_[1][1] - ends_[0][1], ends_[0][0] - ends_[1][0], 0]), across = unit([side, high, Boolean(i % 2) === folds ? LEANS : -LEANS]), deeper = i % 2 ? 0.12 : 0, line = shares.map((share) => place(go(seat, turn, reach(far) * share), over_));
            const one = tube(line, widths.map((value) => value * broad * long), { flat: thin, across, tones: shares.map((share) => mix(dark, lit, Math.max(0, (cut === 'sharp' ? 0.15 : 0.35) + 0.65 * share - deeper))), around: 4 });
            if (edges) shares.forEach((_, j) => [0, 2].forEach((k, side) => { for (let n = 0; n < 3; n++) { const at = (j * 4 + k) * 3 + n; one.at[at] = line[j][n] + (one.at[at] - line[j][n]) * edges[(side + i) % 2][j]; } }));
            if (grain) one.grain = shares.flatMap((share) => Array.from({ length: 4 }, (_, k) => [Math.cos((k / 4) * Math.PI * 2), GRAIN[grain] + share + (grain === 'crystal' ? 1.5 * i : 0)]));
            pieces.push(one);
        });
    };
    for (const [each, aside] of [[blades, 0], [over, LAYER], [short, LAYER * 1.7]]) if (each) (each.many ? plumage : row)(each, aside);
    return pieces;
}

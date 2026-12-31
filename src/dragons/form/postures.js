// A posture of data/dragonPostures.js for the side of a dragon that is seen, in radians. Pure.
import { FOUR_POSTURES, POSTURES, SITTING_POSTURES } from '../../data/dragonPostures.js';

const KINDS = { stand: POSTURES, fours: FOUR_POSTURES, sit: SITTING_POSTURES }, DEGREE = Math.PI / 180;
const NECK = { neck1: 0.6, neck2: 0.4 }, LOW = { neck1: 0, neck2: 1 }; // so much of what its neck does each of the two bones takes; on four legs its trunk slants, and only the upper one turns aside
const AFTER = 0.6; // so far on its way the breast of one on four legs begins to go down: its paws have to be ahead before
const STEPS = 0.3; // so high a paw is lifted on its way to where it stands then, shares of how far that is
const FIRST = { hindL: 1, foreR: 1, hindR: -1, foreL: -1 }; // the side that is seen on which this paw goes first

const smooth = (t) => { const k = Math.min(1, Math.max(0, t)); return k * k * (3 - 2 * k); };
/** Ways as they are seen beside the ground, for bones that hang on a trunk which leans so far. */
const onTrunk = (ways, lean) => { const c = Math.cos(lean), s = Math.sin(lean); return ways.map(([x, y, z]) => [x * c + y * s, y * c - x * s, z]); };

/**
 * name: of a posture; kind: 'stand', 'fours' (stands on four legs) or 'sit'; side: 1 its left side is seen, -1 its right one; much: 0..1 how far it is in it -> null or
 * { own: how much is left of how it stands by nature, low, hip: [rolls, twists], lean, front, feet, paws: { L, R } for steppedTo(), arms: { L, R } ways, turns: { bone: [x, y, z] } }
 */
export function postureOf(name, kind, side, much) {
    const row = KINDS[kind]?.[name];
    if (!row || !much) return null;
    const { low = 0, hip = [0, 0, 0], chest = [0, 0, 0], neck = [0, 0, 0], head = [0, 0, 0], tail: [root = 0, aside = 0] = [], front = 0, wings, arms } = row, part = much * DEGREE;
    const trunk = (hip[2] + chest[2]) * DEGREE, sided = (near, far) => (side > 0 ? { L: near, R: far } : { L: far, R: near }), turned = ([rolls, turns, up]) => [-rolls * side * part, -turns * side * part, up * part];
    /** Its paws go one after the other. */
    const placed = (pair, limb) => pair && Object.fromEntries(Object.entries(sided(pair.near, pair.far)).map(([one, [ahead, up, roll]]) => [one, { ahead, up, roll, share: smooth(much * 2 - (FIRST[limb + one] === side ? 0 : 1)) }]));
    return {
        own: 1 - much, low: low * much, hip: turned(hip).slice(0, 2), lean: hip[2] * part, front: front * DEGREE * smooth((much - AFTER) / (1 - AFTER)), feet: placed(row.feet, 'hind'), paws: placed(row.paws, 'fore'),
        ...(arms && { arms: sided(onTrunk(arms.near, trunk), onTrunk(arms.far, trunk)) }),
        turns: {
            chest: turned(chest), head: turned(head), ...Object.fromEntries(Object.entries(NECK).map(([bone, share]) => [bone, turned([neck[0] * share, neck[1] * (kind === 'fours' ? LOW[bone] : share), neck[2] * share])])),
            ...Object.fromEntries([1, 2, 3, 4].map((i) => [`tail${i}`, [0, -aside * side * part, i === 1 ? root * part : 0]])),
            ...(wings && { wing1L: wings.map((value) => value * much), wing1R: [-wings[0] * much, -wings[1] * much, wings[2] * much] }),
        },
    };
}

/** Where a paw is that has its place at `from`, heights ahead, and a step to do, or none -> [ahead, up, roll] */
export function steppedTo(from, step) {
    if (!step) return [from, 0, 0];
    const { ahead, up, roll, share } = step;
    return [from + (ahead - from) * share, up * share + STEPS * Math.abs(ahead - from) * 4 * share * (1 - share), roll * share];
}

/** The ways of an arm between how it hangs and what it does then. */
export const armsBetween = (hangs, { arms, own }) => (arms ? Object.fromEntries(Object.entries(arms).map(([side, ways]) => [side, ways.map((way, i) => way.map((value, k) => value + (hangs[i][k] - value) * own))])) : hangs);

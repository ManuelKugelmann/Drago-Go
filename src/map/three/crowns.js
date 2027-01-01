// Trees with a body: a painted stem that leans, limbs, and masses of leaves on cards, so one can walk around them. The crown of a leaf tree is made of masses after
// our painted landscapes: few and large ones, loose ones at the rim, gaps with limbs in between. That of a conifer is made of tiers (conifers.js). Near the eye finer
// cards come out at the rim, small clear leaves or the crisp tips of boughs; further away they have drawn back into the crown.
// Pure numbers; the shader that sets them up is crownMaterial (view/solid/plant-materials.js). All lengths are parts of the height of the tree.
import { CARDS } from './conifers.js';
import { CELLS } from './sheet-cells.js';

/** The squares of a tree: the stem in so many pieces, one above the other; then the cards of a conifer, or the masses and limbs of a leaf tree; then so many fine cards. */
export const STEM = 3, FINE = 6;
/** So many masses of leaves make a crown; the last one is its dark heart. */
export const MASSES = 12;
/** Up to some distance from the eye a tree has a body (bodies in map/quality.js), beyond it is a picture; over so many metres the one becomes the other. */
export const FADE_M = 40;
/** Fine cards come out of the crown as the eye comes nearer than some distance (fine in map/quality.js); at this share of it they are all there. */
export const COMING_OUT = 0.45;
/** The painted trunk with its roots: how wide and high it is, how much smaller on a conifer and slimmer on a poplar, and how far its roots come out towards the eye. */
export const TRUNK = { wide: 0.28, conifer: 0.62, poplar: 0.7, out: 0.045 };
/** The stem of a leaf tree and of a conifer: at these heights its wood is so wide to either side. The first two pieces are the painted trunk, the last one is its bark once more. */
export const STEMS = [{ at: [0, 0.07, 0.28, 0.62], half: [0.139, 0.060, 0.028, 0.012] }, { at: [0, 0.043, 0.174, 0.70], half: [0.086, 0.037, 0.017, 0.010] }];
/** Each of the first so many masses is held by a limb, which leaves the stem below the crown and has an elbow; low, climb: where the lowest one leaves it and how much higher the next one does;
 * foot, elbow, tip: half its width, uneven: the slightest one is so much slighter; out: a mass nearer to the stem than that needs none. */
export const LIMBS = { count: 3, low: 0.17, climb: 0.035, foot: 0.027, elbow: 0.018, tip: 0.007, uneven: 0.65, out: 0.1 };
/** Without leaves a mass is a bough that grows out of the wood: out of the tip of the limb that holds it, else out of the stem, so much lower as it is far out (steep), but between low and top;
 * it goes on beyond its mass by so much of the size of that, and its card is so wide beside its length. Near by two fine ones grow out of each limb, at its elbow and above it. end: so wide to either side
 * the stem then ends, in the boughs that go on from there; wood: as brown as its bark they are where they begin; behind: so much paler and flatter those are that point away.
 * veil: from some way off one soft tone of twigs lies behind the whole crown, so it reads as one shape: how large, how high its middle, how thick, and how dark beside the twigs. */
export const BOUGHS = { low: 0.22, top: 0.61, steep: 0.62, beyond: 1.05, wide: 0.92, held: 1.9, fine: 1.35, back: 0.02, end: 0.006, wood: [0.47, 0.37, 0.30], behind: 0.55, veil: { size: 0.47, high: 0.66, much: 0.30, dark: 0.92 } };
/** How much a stem leans at its foot, at least and at most, and how much less a conifer does; further up it bends back. */
export const LEAN = { least: 0.07, most: 0.17, conifer: 0.25, back: 0.6 };
/** Bark in the shade and in the sun, as factors on the painted one. */
export const BARK = { dim: [0.72, 0.73, 0.84], lit: [1.38, 1.30, 1.16] };

/** How crowns are built. A mass: round the stem (degrees), so far out, so far above the middle of the crown, half its width, and which card (tree-card-1 … 5). The first three are held by limbs, to different sides. */
export const FORMS = {
    // one calm dome with a flat foot
    round: [[200, 0.17, 0.03, 0.203, 1], [344, 0.17, 0.04, 0.193, 2], [128, 0.17, 0, 0.203, 0], [272, 0.18, 0.01, 0.193, 0], [56, 0.18, 0.02, 0.193, 1], [20, 0.27, -0.07, 0.15, 3],
        [0, 0, 0.12, 0.225, 0], [110, 0.28, -0.07, 0.15, 4], [200, 0.29, -0.08, 0.139, 3], [290, 0.28, -0.07, 0.15, 4], [240, 0.13, 0.17, 0.107, 3], [0, 0, -0.02, 0.225, 2]],
    // great masses apart from each other, each on its branch
    spread: [[140, 0.21, 0.13, 0.182, 1], [255, 0.22, 0.15, 0.171, 0], [335, 0.26, 0.04, 0.193, 4], [78, 0.27, 0.01, 0.193, 3], [195, 0.27, -0.02, 0.193, 1], [292, 0.28, -0.09, 0.161, 4],
        [20, 0.05, 0.18, 0.203, 0], [32, 0.29, -0.12, 0.161, 3], [132, 0.29, -0.13, 0.161, 3], [232, 0.25, -0.16, 0.15, 2], [300, 0.08, 0.03, 0.182, 2], [0, 0, -0.04, 0.182, 2]],
    // higher than broad
    tall: [[60, 0.12, 0.17, 0.171, 1], [190, 0.13, 0.14, 0.182, 0], [310, 0.13, 0.1, 0.182, 2], [20, 0.18, 0, 0.182, 0], [135, 0.19, 0.01, 0.182, 1], [250, 0.19, -0.02, 0.182, 2],
        [0, 0.02, 0.27, 0.15, 2], [325, 0.16, -0.12, 0.161, 4], [85, 0.17, -0.13, 0.161, 3], [205, 0.18, -0.13, 0.161, 4], [95, 0.22, 0.09, 0.096, 3], [0, 0, 0, 0.203, 2]],
    // a high dome and a lower one that leans on it
    twin: [[180, 0.22, -0.06, 0.171, 0], [40, 0.12, 0.05, 0.193, 1], [300, 0.13, 0.06, 0.182, 2], [100, 0.14, 0.08, 0.182, 0], [215, 0.28, -0.1, 0.139, 3], [150, 0.28, -0.08, 0.139, 3],
        [10, 0.05, 0.18, 0.193, 0], [345, 0.21, -0.08, 0.161, 4], [70, 0.19, -0.1, 0.15, 3], [275, 0.19, -0.11, 0.15, 4], [200, 0.1, 0.1, 0.128, 3], [0, 0.04, -0.01, 0.203, 2]],
    // a column
    column: [[30, 0.05, 0.20, 0.10, 1], [210, 0.05, 0.14, 0.11, 0], [120, 0.06, 0.06, 0.12, 2], [300, 0.06, 0.01, 0.12, 1], [60, 0.06, -0.08, 0.12, 0], [240, 0.06, -0.13, 0.12, 2],
        [0, 0, 0.29, 0.09, 2], [340, 0.06, -0.20, 0.11, 4], [160, 0.06, -0.23, 0.10, 4], [90, 0.07, 0.24, 0.05, 3], [270, 0.08, -0.03, 0.08, 3], [0, 0, -0.04, 0.14, 2]]
};
const NAMES = Object.keys(FORMS);
/** After the stem so many squares are cards of a conifer, or masses and limbs in two pieces; the fine ones come after them. */
export const CROWN = Math.max(CARDS, MASSES + 2 * LIMBS.count);

const rgb = (hex) => [16, 8, 0].map((shift) => ((hex >> shift) & 255) / 255);
// middle: height of the middle of the crown; forms: the two it grows in; hung: what some of its masses are hung with; lit, dim: the leaves in the sun and in the shade, taken from the paintings.
const KINDS = {
    oak: { middle: 0.61, forms: ['spread', 'round'], lit: 0xbcc964, dim: 0x25524a },
    linden: { middle: 0.57, forms: ['tall', 'twin'], lit: 0xbfcb6e, dim: 0x275a4a },
    blossom: { middle: 0.62, forms: ['round', 'twin'], hung: 'petals', lit: 0xc2d072, dim: 0x2c5f4a },
    apple: { middle: 0.62, forms: ['round', 'spread'], hung: 'fruit', lit: 0xb5c45e, dim: 0x24543e },
    poplar: { middle: 0.56, forms: ['column', 'column'], lit: 0xbec45e, dim: 0x2b5842 },
    fir: { lit: 0x97a95a, dim: 0x24463e },
    spruce: { lit: 0x86a577, dim: 0x244a4c }
};
/** Cells of the sheet below this number are trees. */
export const TREES = 7;
const rows = Array.from({ length: TREES }, (_, cell) => Object.entries(KINDS).find(([name]) => CELLS[name] === cell)[1]);
const rad = Math.PI / 180;

/** What the shader looks up by the cell of the tree, four numbers each. body: height of the middle, its two forms, the first card of what it is hung with (−1: nothing); the middle is 0 for a conifer. */
export const CROWNS = {
    body: rows.map(({ middle = 0, forms = NAMES, hung }) => [middle, NAMES.indexOf(forms[0]), NAMES.indexOf(forms[1]), hung ? CELLS[hung] : -1]),
    lit: rows.map(({ lit }) => [...rgb(lit), 1]),
    dim: rows.map(({ dim }) => [...rgb(dim), 1]),
    /** The masses of all forms, one form after the other: x, y, z from the middle of the crown, and the card before the point and half the width behind it. */
    masses: Object.values(FORMS).flat().map(([around, out, up, half, card]) => [Math.cos(around * rad) * out, Math.sin(around * rad) * out, up, card + half])
};

/**
 * The upright squares one tree is made of -> { corners: x, y, 0 of every corner, parts: which square it is, indices }
 * parts: −1 the painted tree for afar, 0 … the pieces of the stem, then the cards, or the masses and the limbs in two pieces each, then the fine cards.
 */
export function treeSquares() {
    const corners = [], parts = [], indices = [];
    for (let part = -1; part < STEM + CROWN + FINE; part++) {
        const first = parts.length;
        corners.push(-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0);
        parts.push(part, part, part, part);
        indices.push(first, first + 1, first + 2, first, first + 2, first + 3);
    }
    return { corners: Float32Array.from(corners), parts: Float32Array.from(parts), indices };
}

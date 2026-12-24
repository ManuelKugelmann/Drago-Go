// Trees with a body: a painted trunk and a crown around it, so one can walk around them. The crown of a leaf tree is made of clumps
// of leaves, that of a conifer of tiers (conifers.js). Pure numbers; the shader that sets them up is crownMaterial (view/solid/plant-materials.js). All lengths are parts of the height of the tree.
import { CARDS, TIERS } from './conifers.js';
import { CELLS } from './sheet-cells.js';

/** So many squares make a crown: the cards of a conifer. */
export const CLUMPS = CARDS * TIERS.length;
/** Only so many of them are clumps of leaves in a leaf tree, few and large ones: calmer to look at, and less lies on top of each other; the last one is its dark heart. */
export const MASSES = 12;
/** After the clumps come the branches of a leaf tree: each goes from the trunk to one of the lower clumps, the first of them to this one. low: where it leaves the trunk, climb: how much higher the next one does;
 * foot, tip: half its width at either end; bark: the piece of the painted trunk it is made of, half its width, where it begins and how long it is. */
export const BRANCHES = { count: 6, first: 5, low: 0.27, climb: 0.022, foot: 0.026, tip: 0.008, bark: [0.035, 0.10, 0.15] };
/** Up to some distance from the eye a tree has a body (bodies in map/quality.js), beyond it is a picture; over so many metres the one becomes the other. */
export const FADE_M = 40;

const rgb = (hex) => [16, 8, 0].map((shift) => ((hex >> shift) & 255) / 255);
// middle: height of the middle of the crown; wide, high: from there to its rim; clump: how large a clump is, half its side;
// trunk: how much of the painted tree is its trunk (up to this height, so wide to
// either side); lit, dim: the leaves in the sun and in the shade, taken from the paintings.
const SHAPES = {
    oak: { middle: 0.66, wide: 0.30, high: 0.19, clump: 0.21, trunk: [0.56, 0.24], lit: 0xb9c761, dim: 0x1f5040 },
    linden: { middle: 0.66, wide: 0.29, high: 0.20, clump: 0.21, trunk: [0.56, 0.24], lit: 0xc6d06a, dim: 0x225a44 },
    blossom: { middle: 0.67, wide: 0.30, high: 0.18, clump: 0.205, trunk: [0.56, 0.24], lit: 0xd3e276, dim: 0x2a5f40 },
    apple: { middle: 0.67, wide: 0.29, high: 0.18, clump: 0.21, trunk: [0.56, 0.24], lit: 0xd7e76d, dim: 0x1f5238 },
    poplar: { middle: 0.62, wide: 0.11, high: 0.29, clump: 0.15, trunk: [0.42, 0.12], lit: 0xc9cb50, dim: 0x2f5c36 }
};
/** The colours of the conifers, and how much of the painted tree is trunk. */
const CONIFERS = { fir: { trunk: [0.27, 0.2], lit: 0x9aac4c, dim: 0x1f4433 }, spruce: { trunk: [0.27, 0.2], lit: 0x86b492, dim: 0x1f464e } };
/** Cells of the sheet below this number are trees. */
export const TREES = 7;
const rows = Array.from({ length: TREES }, (_, cell) => Object.entries({ ...SHAPES, ...CONIFERS }).find(([name]) => CELLS[name] === cell));

/** What the shader looks up by the cell of the tree, four numbers each; the last one of trunk is 1 for a conifer. */
export const CROWNS = {
    body: rows.map(([, { middle = 0, wide = 0, high = 0, clump = 0 }]) => [middle, wide, high, clump]),
    trunk: rows.map(([name, { trunk }]) => [...trunk, { apple: CELLS.fruit, blossom: CELLS.petals }[name] ?? CELLS.leaves, name in CONIFERS ? 1 : 0]),
    lit: rows.map(([, { lit }]) => [...rgb(lit), 1]),
    dim: rows.map(([, { dim }]) => [...rgb(dim), 1])
};

/**
 * The upright squares one tree is made of -> { corners: x, y, 0 of every corner, parts: which square it is, indices }
 * parts: −1 the painted tree for afar, 0 the trunk, 1 … CLUMPS the clumps and then the branches, or the cards.
 */
export function treeSquares() {
    const corners = [], parts = [], indices = [];
    for (let part = -1; part <= CLUMPS; part++) {
        const first = parts.length;
        corners.push(-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0);
        parts.push(part, part, part, part);
        indices.push(first, first + 1, first + 2, first, first + 2, first + 3);
    }
    return { corners: Float32Array.from(corners), parts: Float32Array.from(parts), indices };
}

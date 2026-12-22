// Leaf trees with a body: a painted trunk and a crown of leaf clumps around it, so one can walk around them. Firs stay pictures,
// their pointed tiers look right from everywhere. Pure numbers; the shader that sets them up is crownMaterial
// (view/solid/materials.js). All lengths are parts of the height of the tree.
import { CELLS } from './sheet-cells.js';

/** So many clumps make a crown; the last one is its dark heart. */
export const CLUMPS = 20;
/** Up to this distance from the eye a tree has a body, beyond it is a picture; over so many metres the one becomes the other. */
export const BODY_M = 400, FADE_M = 40;

const rgb = (hex) => [16, 8, 0].map((shift) => ((hex >> shift) & 255) / 255);
// middle: height of the middle of the crown; wide, high: from there to its rim; clump: how large a clump is, half its side;
// trunk: how much of the painted tree is its trunk (up to this height, so wide to
// either side); lit, dim: the leaves in the sun and in the shade, taken from the paintings.
const SHAPES = {
    oak: { middle: 0.66, wide: 0.34, high: 0.23, clump: 0.165, trunk: [0.5, 0.2], lit: 0xb9b850, dim: 0x3b5a38 },
    linden: { middle: 0.66, wide: 0.33, high: 0.24, clump: 0.165, trunk: [0.5, 0.2], lit: 0xcfcb55, dim: 0x3f6a36 },
    blossom: { middle: 0.67, wide: 0.34, high: 0.22, clump: 0.16, trunk: [0.5, 0.2], lit: 0xffd0dc, dim: 0xd0688f },
    poplar: { middle: 0.62, wide: 0.14, high: 0.33, clump: 0.12, trunk: [0.42, 0.14], lit: 0xb4c050, dim: 0x48702f },
    apple: { middle: 0.67, wide: 0.33, high: 0.22, clump: 0.165, trunk: [0.5, 0.2], lit: 0xb6bc50, dim: 0x44692f }
};
/** Cells of the sheet below this number are trees. */
export const TREES = 7;
const NONE = { middle: 0, wide: 0, high: 0, clump: 0, trunk: [0, 0], lit: 0, dim: 0 };
const rows = Array.from({ length: TREES }, (_, cell) => Object.entries(SHAPES).find(([name]) => CELLS[name] === cell) ?? ['', NONE]);

/** What the shader looks up by the cell of the tree, four numbers each. No clumps: the tree is always a picture. */
export const CROWNS = {
    body: rows.map(([, { middle, wide, high, clump }]) => [middle, wide, high, clump]),
    trunk: rows.map(([name, { trunk }]) => [...trunk, name === 'apple' ? CELLS.fruit : CELLS.leaves, 0]),
    lit: rows.map(([, { lit }]) => [...rgb(lit), 1]),
    dim: rows.map(([, { dim }]) => [...rgb(dim), 1])
};

/**
 * The upright squares one tree is made of -> { corners: x, y, 0 of every corner, parts: which square it is, indices }
 * parts: −1 the painted tree for afar, 0 the trunk, 1 … CLUMPS the clumps.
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

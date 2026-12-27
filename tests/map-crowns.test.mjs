// Trees with a body on the 3D map: the numbers the shader builds them from, and the groves they are drawn in.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { CARDS, TIERS, cutOf } from '../src/map/three/conifers.js';
import { BRANCHES, CROWNS, FORMS, MASSES, STEM, STEMS, TREES, treeSquares } from '../src/map/three/crowns.js';
import { grovesOf } from '../src/map/three/plants.js';
import { CELLS, FILES, HANGS_ON, HUNG, LEAVES, SHEET_SIDE } from '../src/map/three/sheet-cells.js';

const CONIFERS = ['fir', 'spruce'], sum = (row) => row.reduce((a, b) => a + b);

test('every cell of the sheet has a picture and lies on the sheet, trees come first', () => {
    assert.deepEqual(Object.keys(FILES).sort(), Object.keys(CELLS).sort());
    assert.equal(new Set(Object.values(CELLS)).size, Object.keys(CELLS).length);
    for (const cell of Object.values(CELLS)) assert.ok(cell >= 0 && cell < SHEET_SIDE ** 2);
    for (const file of Object.values(FILES).flat()) assert.ok(existsSync(new URL(`../public/art/sprites/${file}.webp`, import.meta.url)), file);
    for (const [name, cell] of Object.entries(CELLS)) if (cell < TREES) assert.equal(FILES[name], `tree-afar-${name}`);
});

test('the cards of leaves, and those hung with fruit and petals: one cell after the other, as the shader counts them', () => {
    for (const [kind, many] of [['leaves', LEAVES], ['fruit', HUNG], ['petals', HUNG]]) {
        const names = Object.keys(CELLS).filter((name) => name.split('-')[0] === kind);
        assert.deepEqual(names.map((name) => CELLS[name] - CELLS[kind]), Array.from({ length: many }, (_, i) => i));
    }
    assert.equal(HANGS_ON.length, HUNG);
});

test('every form of a crown stays within the picture of a tree, over its stem, and has all its masses', () => {
    for (const rows of [CROWNS.body, CROWNS.lit, CROWNS.dim]) assert.ok(rows.length === TREES && rows.every((row) => row.length === 4 && row.every(Number.isFinite)));
    assert.equal(CROWNS.masses.length, Object.keys(FORMS).length * MASSES);
    for (const [name, cell] of Object.entries(CELLS).filter(([, each]) => each < TREES)) {
        const [middle, ...forms] = CROWNS.body[cell], hung = forms.pop();
        assert.ok(sum(CROWNS.lit[cell]) > sum(CROWNS.dim[cell]) + 0.5, name);
        assert.equal(middle === 0, CONIFERS.includes(name), name);
        if (middle === 0) continue;
        assert.equal(hung, { apple: CELLS.fruit, blossom: CELLS.petals }[name] ?? -1);
        for (const form of forms) for (const [x, y, z, w] of CROWNS.masses.slice(form * MASSES, (form + 1) * MASSES)) {
            const half = w % 1, out = Math.hypot(x, y);
            assert.ok(half > 0.04 && Math.floor(w) < LEAVES, `${name}: which card, how large`);
            assert.ok(middle + z + half <= 1.1 && middle + z - half > 0.1, `${name}: too high or no stem to be seen`);
            assert.ok(out + half <= 0.52, `${name}: wider than its picture`);
        }
    }
});

test('branches leave the stem and end in their masses; a stem goes up into its crown and becomes thinner', () => {
    assert.ok(BRANCHES.count <= MASSES && BRANCHES.tip < BRANCHES.foot && BRANCHES.foot < STEMS[0].half[1]);
    const last = BRANCHES.low + BRANCHES.climb * (BRANCHES.count - 1);
    assert.ok(last < STEMS[0].at.at(-1));
    for (const { at, half } of STEMS) for (let i = 1; i < at.length; i++) assert.ok(at[i] > at[i - 1] && half[i] < half[i - 1]);
});

test('conifers: every tier reaches under the next one, which is narrower, and lies in its cell; the topmost one is the tip', () => {
    assert.equal(CARDS, MASSES + BRANCHES.count, 'as many cards as a leaf tree has masses and branches');
    TIERS.forEach((tier, i) => {
        const above = TIERS[i + 1], [x, y, wide, high] = cutOf(tier);
        assert.ok(tier.foot > tier.head && tier.wide / 2 < 0.3 && tier.low > 0.05);
        if (above) assert.ok(above.low < tier.high - 0.1 && above.foot < tier.foot && above.foot > tier.head && above.wide < tier.wide, 'no gap is seen from above');
        else assert.ok(tier.high === 1 && tier.head === 0);
        assert.ok(x > 0 && y > 0 && x + wide < 1 && y + high < 1);
    });
});

test('a tree is one picture, the pieces of its stem and its cards, a square each: no more than 44 triangles, and the leaves do not cover each other too often', () => {
    const { corners, parts, indices } = treeSquares(), squares = 1 + STEM + CARDS;
    assert.ok(squares <= 22);
    assert.equal(corners.length, squares * 12);
    assert.equal(parts.length, squares * 4);
    assert.equal(indices.length, squares * 6);
    assert.equal(Math.max(...indices), squares * 4 - 1);
    assert.deepEqual([...new Set(parts)], Array.from({ length: squares }, (_, i) => i - 1));
    // what a crown costs is the area of its cards, in squares as wide as the tree is high
    for (const form of Object.values(FORMS)) assert.ok(sum(form.map(([, , , half]) => 4 * half * half)) < 1.6);
    assert.ok(sum(TIERS.map(({ cards, wide, low, high }) => cards * wide * (high - low))) < 2.2);
});

test('groves: every plant in exactly one, all of a grove close together', () => {
    const plants = Array.from({ length: 900 }, (_, i) => [((i * 137) % 1700) - 800, ((i * 71) % 1500) - 700, 8, 0]), groves = grovesOf(plants);
    assert.equal([...groves.values()].reduce((sum, grove) => sum + grove.length, 0), plants.length);
    assert.equal(new Set([...groves.values()].flat()).size, plants.length);
    assert.ok(groves.size > 10);
    for (const grove of groves.values()) for (const n of [0, 1]) assert.ok(Math.max(...grove.map((plant) => plant[n])) - Math.min(...grove.map((plant) => plant[n])) <= 320);
});

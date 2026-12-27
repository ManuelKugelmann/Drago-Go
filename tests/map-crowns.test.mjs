// Trees with a body on the 3D map: the numbers the shader builds them from, and the groves they are drawn in.
import test from 'node:test';
import assert from 'node:assert/strict';
import { CARDS, TIERS, cutOf } from '../src/map/three/conifers.js';
import { CLUMPS, CROWNS, TREES, treeSquares } from '../src/map/three/crowns.js';
import { existsSync } from 'node:fs';
import { grovesOf } from '../src/map/three/plants.js';
import { CELLS, FILES, PADS, SHEET_SIDE, padsOf } from '../src/map/three/sheet-cells.js';

test('every cell of the sheet has a picture and lies on the sheet, trees come first', () => {
    assert.deepEqual(Object.keys(FILES).sort(), Object.keys(CELLS).sort());
    assert.equal(new Set(Object.values(CELLS)).size, Object.keys(CELLS).length);
    for (const cell of Object.values(CELLS)) assert.ok(cell >= 0 && cell < SHEET_SIDE ** 2);
    for (const [name, cell] of Object.entries(CELLS)) assert.equal(cell < TREES, ([FILES[name]].flat()[0] ?? '').startsWith('tree-'), name);
});

test('the pads of leaves: each kind has all of them, one cell after the other, as the shader counts them', () => {
    for (const kind of ['leaves', 'fruit', 'petals']) {
        const names = padsOf(kind);
        assert.equal(names[0], kind);
        assert.deepEqual(names.map((name) => CELLS[name] - CELLS[kind]), Array.from({ length: PADS }, (_, i) => i));
        for (const name of names) assert.ok(existsSync(new URL(`../public/art/sprites/${FILES[name]}.webp`, import.meta.url)), name);
        assert.equal(new Set(names.map((name) => FILES[name])).size, PADS);
    }
});

test('every tree has a crown, none is taller than its painted tree or reaches the ground', () => {
    for (const rows of Object.values(CROWNS)) assert.ok(rows.length === TREES && rows.every((row) => row.length === 4 && row.every(Number.isFinite)));
    for (const [name, cell] of Object.entries(CELLS).filter(([, each]) => each < TREES)) {
        const [middle, wide, high, clump] = CROWNS.body[cell], [stem] = CROWNS.trunk[cell];
        assert.equal(CROWNS.trunk[cell][3], ['fir', 'spruce'].includes(name) ? 1 : 0, name);
        if (CROWNS.trunk[cell][3]) { assert.ok(stem > TIERS[0].low && CROWNS.lit[cell][1] > CROWNS.dim[cell][1] + 0.3, name); continue; }
        assert.ok(middle + high + clump <= 1.08, `${name}: too tall`);
        assert.ok(middle - high - clump > 0.1, `${name}: no trunk to be seen`);
        assert.ok(wide + clump <= 0.52, `${name}: wider than its picture`);
        assert.ok(stem > middle - high, `${name}: the crown hangs in the air`);
        assert.ok(CROWNS.lit[cell].slice(0, 3).reduce((a, b) => a + b) > CROWNS.dim[cell].slice(0, 3).reduce((a, b) => a + b) + 0.5, name);
        assert.equal(CROWNS.trunk[cell][2], { apple: CELLS.fruit, blossom: CELLS.petals }[name] ?? CELLS.leaves);
    }
});

test('conifers: every tier reaches into the next one, stays under the painted tree and has its own place in its cell', () => {
    assert.equal(CLUMPS, CARDS * TIERS.length);
    TIERS.forEach((tier, i) => {
        const above = TIERS[i + 1], [x, y, wide, high] = cutOf(tier);
        assert.ok(tier.foot > tier.head && tier.wide / 2 <= Math.hypot(tier.foot, tier.wide / 2) && Math.hypot(tier.foot, tier.wide / 2) < 0.46);
        assert.ok(tier.wide > 2 * tier.foot * Math.tan(Math.PI / CARDS), 'its cards overlap');
        if (above) assert.ok(above.low < tier.high && above.foot < tier.foot && above.foot > tier.head, 'no gap is seen from above');
        assert.ok(x > 0 && y > 0 && x + wide < 1 && y + high < 1);
    });
    assert.ok(TIERS[0].cut[1] + TIERS[0].cut[3] < TIERS[1].cut[1] && TIERS[2].cut[1] + TIERS[2].cut[3] < TIERS[3].cut[1]);
});

test('a tree is one picture, one trunk and its clumps, a square each', () => {
    const { corners, parts, indices } = treeSquares(), squares = CLUMPS + 2;
    assert.equal(corners.length, squares * 12);
    assert.equal(parts.length, squares * 4);
    assert.equal(indices.length, squares * 6);
    assert.equal(Math.max(...indices), squares * 4 - 1);
    assert.deepEqual([...new Set(parts)], Array.from({ length: squares }, (_, i) => i - 1));
});

test('groves: every plant in exactly one, all of a grove close together', () => {
    const plants = Array.from({ length: 900 }, (_, i) => [((i * 137) % 1700) - 800, ((i * 71) % 1500) - 700, 8, 0]), groves = grovesOf(plants);
    assert.equal([...groves.values()].reduce((sum, grove) => sum + grove.length, 0), plants.length);
    assert.equal(new Set([...groves.values()].flat()).size, plants.length);
    assert.ok(groves.size > 10);
    for (const grove of groves.values()) for (const n of [0, 1]) assert.ok(Math.max(...grove.map((plant) => plant[n])) - Math.min(...grove.map((plant) => plant[n])) <= 320);
});

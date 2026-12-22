// Trees with a body on the 3D map: the numbers the shader builds them from, and the groves they are drawn in.
import test from 'node:test';
import assert from 'node:assert/strict';
import { CLUMPS, CROWNS, TREES, treeSquares } from '../src/map/three/crowns.js';
import { grovesOf } from '../src/map/three/plants.js';
import { CELLS, FILES, SHEET_SIDE } from '../src/map/three/sheet-cells.js';

test('every cell of the sheet has a picture and lies on the sheet, trees come first', () => {
    assert.deepEqual(Object.keys(FILES).sort(), Object.keys(CELLS).sort());
    assert.equal(new Set(Object.values(CELLS)).size, Object.keys(CELLS).length);
    for (const cell of Object.values(CELLS)) assert.ok(cell >= 0 && cell < SHEET_SIDE ** 2);
    for (const [name, cell] of Object.entries(CELLS)) assert.equal(cell < TREES, FILES[name].startsWith('tree-'), name);
});

test('leaf trees have a crown, firs and poplars stay pictures, and no crown is taller than its painted tree or reaches the ground', () => {
    for (const rows of Object.values(CROWNS)) assert.ok(rows.length === TREES && rows.every((row) => row.length === 4 && row.every(Number.isFinite)));
    for (const [name, cell] of Object.entries(CELLS).filter(([, each]) => each < TREES)) {
        const [middle, wide, high, clump] = CROWNS.body[cell], [stem] = CROWNS.trunk[cell];
        if (['fir', 'spruce', 'poplar'].includes(name)) { assert.equal(clump, 0, name); continue; }
        assert.ok(middle + high + clump <= 1.08, `${name}: too tall`);
        assert.ok(middle - high - clump > 0.1, `${name}: no trunk to be seen`);
        assert.ok(wide + clump <= 0.52, `${name}: wider than its picture`);
        assert.ok(stem > middle - high, `${name}: the crown hangs in the air`);
        assert.ok(CROWNS.lit[cell].slice(0, 3).reduce((a, b) => a + b) > CROWNS.dim[cell].slice(0, 3).reduce((a, b) => a + b) + 0.5, name);
        assert.equal(CROWNS.trunk[cell][2], name === 'apple' ? CELLS.fruit : CELLS.leaves);
    }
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

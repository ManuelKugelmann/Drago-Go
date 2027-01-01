// Trees with a body on the 3D map: the numbers the shader builds them from, and the groves they are drawn in.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { CARDS, TIERS, cutOf } from '../src/map/three/conifers.js';
import { BOUGHS, COMING_OUT, CROWN, CROWNS, FINE, FORMS, LEAN, LIMBS, MASSES, STEM, STEMS, TREES, TRUNK, treeSquares } from '../src/map/three/crowns.js';
import { branches } from '../src/map/view/solid/twigs.js';
import { STEPS } from '../src/map/quality.js';
import { grovesOf } from '../src/map/three/plants.js';
import { CELLS, FILES, HANGS_ON, HUNG, LEAVES, SHEET_SIDE, SPRIGS } from '../src/map/three/sheet-cells.js';

const CONIFERS = ['fir', 'spruce'], sum = (row) => row.reduce((a, b) => a + b);

test('every cell of the sheet has a picture and lies on the sheet, trees come first', () => {
    assert.deepEqual(Object.keys(FILES).sort(), Object.keys(CELLS).sort());
    assert.equal(new Set(Object.values(CELLS)).size, Object.keys(CELLS).length);
    for (const cell of Object.values(CELLS)) assert.ok(cell >= 0 && cell < SHEET_SIDE ** 2);
    for (const file of Object.values(FILES).flat()) assert.ok(existsSync(new URL(`../public/art/sprites/${file}.webp`, import.meta.url)), file);
    for (const [name, cell] of Object.entries(CELLS)) if (cell < TREES) assert.equal(FILES[name], `tree-afar-${name}`);
});

test('the cards of leaves, and those hung with fruit and petals: one cell after the other, as the shader counts them', () => {
    for (const [kind, many] of [['leaves', LEAVES], ['sprigs', SPRIGS], ['fruit', HUNG], ['petals', HUNG]]) {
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

test('a stem stands broad on its roots, becomes thinner and goes up into its crown; its painted part is as high as it is wide', () => {
    STEMS.forEach(({ at, half }, conifer) => {
        for (let i = 1; i < at.length; i++) assert.ok(at[i] > at[i - 1] && half[i] < half[i - 1]);
        const wide = TRUNK.wide * (conifer ? TRUNK.conifer : 1);
        assert.equal(at[0], 0, 'the shader knows the foot by it');
        assert.ok(Math.abs(at[2] - wide) < 0.001 && half[0] <= wide / 2 && half[0] > 2 * half[1]);
    });
});

test('limbs leave the stem below the crown, to different sides, and end in their masses, thinner than the stem', () => {
    assert.ok(LIMBS.tip < LIMBS.elbow && LIMBS.elbow < LIMBS.foot && LIMBS.foot < STEMS[0].half[2]);
    const last = LIMBS.low + LIMBS.climb * (LIMBS.count - 0.6);
    for (const [name, form] of Object.entries(FORMS)) {
        const held = form.slice(0, LIMBS.count);
        if (held.every(([, out]) => out < LIMBS.out)) continue; // a column needs none
        for (const [around, out, up, half] of held) {
            assert.ok(out >= LIMBS.out && 0.57 + up - 0.25 * half > last + 0.1, `${name}: a limb goes up`);
            for (const [other] of held) if (other !== around) assert.ok(Math.abs(((around - other + 540) % 360) - 180) > 70, `${name}: two limbs to the same side`);
        }
    }
});

test('bare boughs: each begins in the wood, goes upward and reaches beyond its mass; the stem ends as thin as what goes on from it', () => {
    const [{ at, half }] = STEMS;
    assert.ok(BOUGHS.low > at[1] && BOUGHS.top < at.at(-1), 'on the stem, never above its end');
    assert.ok(BOUGHS.end < half.at(-1) && BOUGHS.back > 0 && BOUGHS.back < 0.05);
    for (const [name, form] of Object.entries(FORMS)) for (const [nth, [, out, up, size]] of form.entries()) {
        if (nth < LIMBS.count && out >= LIMBS.out) continue; // that one begins at the tip of its limb
        const h = 0.6 + up, from = Math.min(BOUGHS.top, Math.max(BOUGHS.low, h - BOUGHS.steep * out)), rise = Math.max(h, from + 0.12) - from;
        assert.ok(rise > 0 && Math.atan2(rise, out) > 0.5, `${name} ${nth}: steeper than half a radian`);
        assert.ok(Math.hypot(rise, out) + BOUGHS.beyond * size < 0.75 && BOUGHS.beyond * size > 0.04, `${name} ${nth}`);
    }
});

test('bare boughs: drawn from the middle of the lower edge, every branch where another one is, thinner from fork to fork', () => {
    const rows = branches(311, { x: 0.5, y: 0.995, turn: -Math.PI / 2, long: 0.3, wide: 0.046, depth: 5, forks: 2 });
    assert.deepEqual(rows[0].from, [0.5, 0.995]);
    for (const one of rows.slice(1)) {
        const near = rows.filter(({ level }) => level === one.level - 1).some(({ from, to }) => Math.abs(Math.hypot(one.from[0] - from[0], one.from[1] - from[1]) + Math.hypot(one.from[0] - to[0], one.from[1] - to[1]) - Math.hypot(to[0] - from[0], to[1] - from[1])) < 1e-9);
        assert.ok(near && one.wide < rows[0].wide);
    }
});

test('a stem leans a little, and the crown stays over its foot', () => {
    assert.ok(LEAN.least > 0 && LEAN.most < 0.2 && LEAN.conifer < 0.5);
    for (let h = 0; h <= 1; h += 0.1) assert.ok(LEAN.most * h * (1 - LEAN.back * h) < 0.08);
});

test('fine leaves only near the eye, gone before the body of the tree becomes a picture; nearer on a slower phone', () => {
    const bodied = STEPS.filter(({ bodies }) => bodies);
    for (const { bodies, fine } of bodied) assert.ok(fine * (1 - COMING_OUT) >= 100 && fine < bodies, 'over a long stretch of way: nothing pops up');
    for (let i = 1; i < bodied.length; i++) assert.ok(bodied[i].fine < bodied[i - 1].fine);
});

test('conifers: every tier reaches under the next one, which is narrower, and lies in its cell; the topmost one is the tip', () => {
    assert.equal(CARDS, MASSES + 2 * LIMBS.count, 'as many cards as a leaf tree has masses and pieces of limbs: no square is idle');
    assert.ok(CROWN === CARDS && TIERS.length > FINE / 2, 'two fine cards at the hem of each of the lower tiers');
    TIERS.forEach((tier, i) => {
        const above = TIERS[i + 1], [x, y, wide, high] = cutOf(tier);
        assert.ok(tier.foot > tier.head && tier.wide / 2 < 0.3 && tier.low > 0.05);
        if (above) assert.ok(above.low < tier.high - 0.1 && above.foot < tier.foot && above.foot > tier.head && above.wide < tier.wide, 'no gap is seen from above');
        else assert.ok(tier.high === 1 && tier.head === 0);
        assert.ok(x > 0 && y > 0 && x + wide < 1 && y + high < 1);
    });
});

test('a tree is one picture, the pieces of its stem, its cards and the fine ones, a square each: no more than 56 triangles, and the leaves do not cover each other too often', () => {
    const { corners, parts, indices } = treeSquares(), squares = 1 + STEM + CROWN + FINE;
    assert.ok(squares <= 28);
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

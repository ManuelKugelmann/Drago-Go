import test from 'node:test';
import assert from 'node:assert/strict';
import { validLand, withCell, withCut } from '../src/land/cells.js';
import { createClods } from '../src/land/clods.js';
import { standPlan, withThing } from '../src/land/garden.js';
import { createGround } from '../src/land/ground.js';
import { createSlope, keepsEdge } from '../src/land/slope.js';

const SEEDS = [777, 1, 2, 42, 1234, 20261222];
const near = (a, b, text) => assert.ok(Math.abs(a - b) < 1e-6, `${text}: ${a} is not ${b}`);

test('the lawn of seed 777 steps at 6, 8 and 9: one line without a break, never more than half a row from the cells, level at the gate', () => {
    const ground = createGround(777), slope = createSlope(ground.lawnAt, () => false);
    assert.deepEqual([5, 6, 7, 8, 9].map(ground.lawnAt), [0, -1, -1, -2, -3], 'the land this test is about');
    for (let x = -5; x < 5; x += 0.25) assert.equal(slope.liftAt(x), 0, `beside the gate nothing changes, at ${x}`);
    near(slope.lineAt(5), 0, 'the slope begins where column 5 does');
    near(slope.lineAt(5.5), -0.25, 'a quarter of a row up in its middle');
    near(slope.lineAt(6), -0.5, 'half the step at the step');
    near(slope.lineAt(7), -1, 'level again at the end of column 6');
    near(slope.lineAt(8.5), -2, 'a column between two steps goes through its own row in its middle');
    near(slope.lineAt(10), -3, 'and up to the next level');
});

test('on every land: the line has no break at a slope, stays within half a row of the cells, and a step that keeps its edge is drawn as the cells are', () => {
    for (const seed of SEEDS) {
        const ground = createGround(seed), slope = createSlope(ground.lawnAt, () => false), edged = createSlope(ground.lawnAt, (b) => b % 2 === 0);
        for (let x = -300; x < 300; x++) {
            near(slope.lineAt(x - 1e-9), slope.lineAt(x), `seed ${seed}, at the line ${x}`);
            for (const along of [0, 0.3, 0.5, 0.9]) assert.ok(Math.abs(slope.liftAt(x + along)) <= 0.5 + 1e-9, `seed ${seed}, in column ${x}`);
            const jump = ground.lawnAt(x) - ground.lawnAt(x - 1);
            if (jump && x % 2 === 0) { // an edge: both columns end on their own rows there
                near(edged.lineAt(x - 1e-9), ground.lawnAt(x - 1), `seed ${seed}: before the edge at ${x}`);
                near(edged.lineAt(x), ground.lawnAt(x), `seed ${seed}: after the edge at ${x}`);
            }
        }
    }
});

test('a point that is drawn on a slope is found again: the lawn lies on the line, a row above and below nothing has moved', () => {
    const ground = createGround(777), slope = createSlope(ground.lawnAt, () => false);
    for (let x = 4; x < 11; x += 0.13) {
        const lawn = ground.lawnAt(Math.floor(x));
        near(slope.bent(x, lawn), slope.lineAt(x), `the lawn at ${x}`);
        for (const y of [lawn - 1, lawn + 1, lawn - 2.5, lawn + 3]) assert.equal(slope.bent(x, y), y, `${x}, ${y} stays`);
        let before = -Infinity;
        for (let y = lawn - 1.5; y <= lawn + 1.5; y += 0.1) {
            const drawn = slope.bent(x, y);
            assert.ok(drawn > before, `what is lower is drawn lower, at ${x}, ${y}`);
            near(slope.straight(x, drawn), y, `back from ${x}, ${drawn}`);
            before = drawn;
        }
    }
});

test('the corners of the clods: both ends of a step\'s upright edge come to lie on the line, those of an edge that is kept stay', () => {
    const ground = createGround(777), slope = createSlope(ground.lawnAt, () => false), edged = createSlope(ground.lawnAt, () => true);
    for (const [x, y] of [[6.1, 0.08], [5.93, -0.05], [6.04, -1.07], [5.9, -0.9]]) { // the foot of the step at 6 (row 0) and its top (row -1), pushed about as clods are
        const [, drawn] = slope.corner([x, y]);
        assert.ok(Math.abs(drawn - slope.lineAt(x)) < 0.03, `the corner ${x}, ${y} lies on the line: ${drawn}, ${slope.lineAt(x)}`);
        assert.equal(edged.corner([x, y]), null);
    }
    assert.equal(slope.corner([6.05, 1.02]), null, 'a corner a row under the lawn stays');
    assert.equal(slope.corner([2.03, 0.04]), null, 'and so does one on level lawn');
    const [, begun] = slope.corner([5.05, 0.06]);
    assert.ok(begun < 0.06 && begun > -0.05, 'where the slope begins a corner moves a little, and keeps most of its own unevenness');
});

test('the clods as they really are, on every land: at a slope all corners of the step\'s upright edge lie on the line, and the other corners of its lawn stay near it', () => {
    const CORNER = { '-1,-1': [0, 0], '0,-1': [0, 0], '1,-1': [1, 0], '1,0': [1, 0], '1,1': [1, 1], '0,1': [1, 1], '-1,1': [0, 1], '-1,0': [0, 1] }; // the corner of its cell a clod's point belongs to, by the cell beside its edge
    let steps = 0, ends = 0;
    for (const seed of SEEDS) {
        const ground = createGround(seed), slope = createSlope(ground.lawnAt, () => false), clods = createClods(seed);
        for (let b = -200; b < 200; b++) {
            const before = ground.lawnAt(b - 1), after = ground.lawnAt(b);
            if (before === after) continue;
            steps++;
            for (const [x, y] of [[b - 1, before], [b, after]]) {
                const { points, beside } = clods.shapeOf(x, y);
                points.forEach((point, n) => {
                    const [dx, dy] = CORNER[`${beside[n][0] - x},${beside[n][1] - y}`], i = x + dx, row = y + dy, where = `seed ${seed}, step ${b}, the corner ${i},${row} of the cell ${x},${y}`;
                    assert.ok(Math.round(point[0]) === i && Math.round(point[1]) === row, `${where} lies nearest to its own corner of the grid`);
                    const drawn = (slope.corner(point) ?? point)[1], off = Math.abs(drawn - slope.lineAt(point[0]));
                    if (i === b && (row === before || row === after)) { ends++; assert.ok(off < 0.06, `${where} lies on the line: ${off.toFixed(3)} off`); }
                    else if (row === y) assert.ok(off < 0.3, `${where} stays near the line: ${off.toFixed(3)} off`);
                    else if (row !== ground.lawnAt(i - 1) && row !== ground.lawnAt(i)) assert.equal(slope.corner(point), null, `${where} lies under the lawn and stays`);
                });
            }
        }
    }
    assert.ok(steps > 300 && ends > steps * 3, `${steps} steps and ${ends} ends of their edges were looked at`);
});

test('a step keeps its edge where something was dug, built or set down at it, and only there', () => {
    const ground = createGround(777), land = validLand(null, 777);
    for (const b of [6, 8, 9, -6]) assert.equal(keepsEdge(ground, land, b), false, `nothing has happened at ${b}`);
    assert.equal(keepsEdge(ground, withCell(ground, land, 5, -1, 'stone'), 6), true, 'a stone at its foot');
    assert.equal(keepsEdge(ground, withCell(ground, land, 6, -2, 'ladder'), 6), true, 'a ladder on its top');
    assert.equal(keepsEdge(ground, withCell(ground, land, 6, -1, 'air'), 6), true, 'its upper cell dug away');
    assert.equal(keepsEdge(ground, withCut(land, 5, 0, 'x'), 6), true, 'the shovel has been in its lower cell');
    assert.equal(keepsEdge(ground, withCell(ground, land, 3, -1, 'stone'), 6), false, 'a stone two columns away');
    assert.equal(keepsEdge(ground, withCell(ground, land, 5, 1, 'air'), 6), false, 'a hole a row under its cells');
    const plan = standPlan(ground, land, 'lantern', [5, -1]);
    assert.ok(plan.thing, `a lantern stands at the foot: ${plan.why}`);
    assert.equal(keepsEdge(ground, withThing(land, plan.thing), 6), true, 'a thing of the garden at its foot');
    assert.equal(keepsEdge(ground, withThing(land, plan.thing), 8), false);
});

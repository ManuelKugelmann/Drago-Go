// The coarse bodies of things (src/space/): the room between two solids against points counted out on their skins, and placing.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ball, box, half, lying, posed, rod, turned, upright } from '../src/space/solids.js';
import { distance, gap, gapBetween, linesApart } from '../src/space/gap.js';
import { freeHeadings, place, steer, turnBetween } from '../src/space/place.js';

// the same numbers every time
function dice(seed) { let state = seed; return () => { state = (state * 1664525 + 1013904223) % 4294967296; return state / 4294967296; }; }
const plus = (a, b) => a.map((value, i) => value + b[i]), minus = (a, b) => a.map((value, i) => value - b[i]), far = (a, b) => Math.hypot(...minus(a, b));
const round = (count) => Array.from({ length: count }, (_, i) => { const y = 1 - (2 * (i + 0.5)) / count, wide = Math.sqrt(1 - y * y), turn = i * Math.PI * (3 - Math.sqrt(5)); return [Math.cos(turn) * wide, y, Math.sin(turn) * wide]; });
const BALL = round(500), FEW = round(90), ALONG = 24, GRID = 12;
const onLine = (from, to, t) => from.map((value, i) => value + (to[i] - value) * t);

// points on the skin of a solid, and whether a point is in it: counted out, without the sums that are tested
function skin(solid) {
    if (solid.kind === 'ball') return BALL.map((way) => plus(solid.at, way.map((value) => value * solid.radius)));
    if (solid.kind === 'rod') return Array.from({ length: ALONG + 1 }, (_, n) => onLine(solid.from, solid.to, n / ALONG)).flatMap((middle) => FEW.map((way) => plus(middle, way.map((value) => value * solid.radius))));
    const points = [], steps = Array.from({ length: GRID + 1 }, (_, n) => (n / GRID) * 2 - 1);
    for (const a of steps) for (const b of steps) for (const side of [-1, 1]) points.push([side, a, b], [a, side, b], [a, b, side]);
    return points.map((point) => plus(turned(point.map((value, i) => value * solid.half[i]), solid.turn), solid.at));
}
function holds(solid, point) {
    if (solid.kind === 'ball') return far(point, solid.at) <= solid.radius;
    if (solid.kind === 'rod') return Array.from({ length: 401 }, (_, n) => far(point, onLine(solid.from, solid.to, n / 400))).some((value) => value <= solid.radius);
    return turned(minus(point, solid.at), -solid.turn).every((value, i) => Math.abs(value) <= solid.half[i]);
}
function counted(a, b) {
    const ours = skin(a), theirs = skin(b);
    if (ours.some((point) => holds(b, point)) || theirs.some((point) => holds(a, point))) return -1;
    let least = Infinity;
    for (const one of ours) for (const other of theirs) least = Math.min(least, far(one, other));
    return least;
}
function any(roll, kind) {
    const spot = () => [roll() * 3 - 1.5, roll() * 2 - 1, roll() * 3 - 1.5], size = () => 0.25 + roll() * 0.5;
    if (kind === 'ball') return ball(spot(), size());
    if (kind === 'rod') { const from = spot(); return rod(from, plus(from, [roll() * 2 - 1, roll() * 2 - 1, roll() * 2 - 1]), size() * 0.7); }
    const turn = roll() * Math.PI, made = box(spot(), [size() * 2, size() * 2, size() * 2], turn);
    return made;
}

test('the room between two solids is what points counted out on their skins say, for every pair of kinds', () => {
    const roll = dice(7), kinds = ['ball', 'rod', 'box'];
    let apart = 0, inside = 0;
    for (const one of kinds) for (const other of kinds) for (let n = 0; n < 9; n++) {
        const a = any(roll, one), b = any(roll, other), told = gap(a, b), seen = counted(a, b);
        assert.ok(Math.abs(told - gap(b, a)) < 1e-6, `${one} and ${other}: the same from both sides`);
        if (seen < 0) { inside++; assert.ok(told < 1e-6, `${one} in ${other}: ${told} says they are apart`); continue; }
        apart++;
        // counted points are never nearer than the skins themselves, and not much farther
        assert.ok(told <= seen + 1e-6, `${one} and ${other}: ${told} is more than the counted ${seen}`);
        assert.ok(told > -0.12, `${one} and ${other}: ${told}, but no point of one is in the other`);
        if (told > 0) assert.ok(seen - told < 0.09, `${one} and ${other}: ${told} against the counted ${seen}`);
    }
    assert.ok(apart > 20 && inside > 10, `both cases are met: ${apart} apart, ${inside} in each other`);
});

test('a floor or a wall: what reaches farthest behind it decides', () => {
    const roll = dice(11), floor = half([0, 0, 0], [0, 2, 0]);
    assert.equal(Math.hypot(...floor.normal), 1);
    for (const kind of ['ball', 'rod', 'box']) for (let n = 0; n < 6; n++) {
        const solid = any(roll, kind), lowest = Math.min(...skin(solid).map((point) => point[1]));
        assert.ok(Math.abs(gap(floor, solid) - lowest) < 0.02, `${kind}: ${gap(floor, solid)} against its lowest point ${lowest}`);
        assert.equal(gap(solid, floor), gap(floor, solid));
    }
    const wall = half([2, 0, 0], [-1, 0, 0]);
    assert.ok(Math.abs(gap(wall, ball([0, 1, 0], 0.5)) - 1.5) < 1e-9);
    assert.ok(gap(wall, ball([2.2, 1, 0], 0.5)) < 0);
});

test('plain cases by hand', () => {
    assert.ok(Math.abs(linesApart([0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0]) - 1) < 1e-9, 'two lines side by side');
    assert.ok(Math.abs(linesApart([0, 0, 0], [1, 0, 0], [0.5, 1, -1], [0.5, 1, 1]) - 1) < 1e-9, 'two that cross, one above the other');
    assert.ok(Math.abs(gap(ball([0, 0, 0], 1), ball([3, 0, 0], 0.5)) - 1.5) < 1e-9);
    assert.ok(Math.abs(gap(box([0, 0, 0], [2, 2, 2]), box([3, 0, 0], [2, 2, 2])) - 1) < 1e-9, 'two boxes side by side');
    assert.ok(Math.abs(gap(box([0, 0, 0], [2, 2, 2]), box([0, 3, 0], [2, 2, 2])) - 1) < 1e-9, 'one above the other');
    assert.ok(Math.abs(gap(box([0, 0, 0], [2, 2, 2]), box([0, 0, 0], [1, 1, 1])) + 1) < 1e-9, 'one in the other, a whole unit deep at the top');
    assert.ok(Math.abs(distance(box([0, 0, 0], [2, 2, 2]), [0, 1, 0]) + 1) < 1e-6, 'the middle of a box is as deep in it as its nearest side is far');
    assert.ok(Math.abs(distance(upright([0, 0, 0], 0.3, 2), [1, 1, 0]) - 0.7) < 1e-9, 'beside a trunk');
    assert.ok(Math.abs(distance(upright([0, 0, 0], 0.3, 2), [0, 2.5, 0]) - 0.5) < 1e-9, 'over a trunk: it is as tall as said');
    assert.ok(Math.abs(distance(lying([0, 0, 0], 2, 0.3), [1.5, 0.3, 0]) - 0.5) < 1e-9, 'before a lying one: it is as long as said');
    assert.equal(gapBetween([], [ball([0, 0, 0], 1)]), Infinity);
});

test('a body is stood where it is wanted and turned round the upright axis', () => {
    const [nose] = posed([ball([1, 0.5, 0], 0.1)], [10, 0, 5], Math.PI / 2);
    assert.ok(far(nose.at, [10, 0.5, 6]) < 1e-9, 'a quarter turn brings its snout from +x to +z');
    const [long] = posed([lying([0, 0, 0], 2, 0.3)], [0, 0, 0], Math.PI / 2);
    assert.ok(Math.abs(long.from[0]) < 1e-9 && Math.abs(Math.abs(long.from[2]) - 0.7) < 1e-9);
    const [chest] = posed([box([0, 0, 0], [1, 1, 2])], [1, 0, 1], 0.4), wall = half([0, 0, 0], [0, 1, 0]);
    assert.equal(chest.turn, 0.4);
    assert.deepEqual(posed([wall], [5, 5, 5], 1), [wall], 'a floor stays where it is');
});

const bush = [ball([0, 0.4, 0], 0.4)], rocks = [upright([0, 0, 0], 0.5, 1.5), box([2, 0, 0], [1, 1, 1])];

test('placing: a free wish stays, a taken one moves to the nearest free spot, none gives null', () => {
    const free = place(bush, { at: [-3, 0, 0] }, rocks, { step: 0.1, reach: 1 });
    assert.deepEqual(free.at, [-3, 0, 0]);
    assert.equal(free.heading, 0);
    const moved = place(bush, { at: [0.3, 0, 0] }, rocks, { step: 0.1, reach: 1.5, clear: 0.05 });
    assert.ok(moved && gapBetween(posed(bush, moved.at, moved.heading), rocks) >= 0.05, 'what it gets is clear of everything');
    assert.equal(moved.at[1], 0, 'never up or down');
    assert.ok(Math.hypot(moved.at[0] - 0.3, moved.at[2]) < 1.2, 'and near');
    assert.deepEqual(place(bush, { at: [0.3, 0, 0] }, rocks, { step: 0.1, reach: 1.5, clear: 0.05 }), moved, 'the same every time');
    assert.equal(place(bush, { at: [0.3, 0, 0] }, rocks), null, 'it may not move');
    const pen = [half([-1, 0, 0], [1, 0, 0]), half([1, 0, 0], [-1, 0, 0]), half([0, 0, -1], [0, 0, 1]), half([0, 0, 1], [0, 0, -1]), ball([0, 0.4, 0], 0.9)];
    assert.equal(place(bush, { at: [0, 0, 0] }, pen, { step: 0.1, reach: 3 }), null, 'walled in with something that fills the room');
    const dear = place(bush, { at: [0.3, 0, 0] }, rocks, { step: 0.1, reach: 1.5, cost: (dx, dz) => Math.abs(dx) * 10 + Math.abs(dz) });
    assert.ok(Math.abs(dear.at[0] - 0.3) < Math.abs(moved.at[0] - 0.3) + 1e-9 && Math.abs(dear.at[2]) > 0.5, 'whoever asks says what is dear: here a step to the side');
});

// a long dragon, and two ledges with a passage between them that is narrower than the dragon is long
const dragon = [lying([0, 0, 0], 1.6, 0.25)];
const ledges = [box([-1.1, 0, 0], [1.4, 1, 0.8]), box([1.1, 0, 0], [1.4, 1, 0.8])];
const SIDE = 0, FRONT = Math.PI / 2, BACK = -Math.PI / 2;

test('a long body turns where it does not fit sideways', () => {
    assert.deepEqual(freeHeadings(dragon, [0, 0, 0], ledges, { headings: [SIDE, FRONT, BACK, Math.PI] }), [FRONT, BACK]);
    const turns = place(dragon, { at: [0, 0, 0], heading: SIDE }, ledges, { step: 0.1, reach: 1, turns: [0, Math.PI / 2, -Math.PI / 2] });
    assert.deepEqual(turns.at, [0, 0, 0], 'it turns before it moves');
    assert.equal(turns.heading, FRONT);
    const stays = place(dragon, { at: [0, 0, 0], heading: SIDE }, ledges, { step: 0.1, reach: 2 });
    assert.ok(stays && stays.heading === SIDE && Math.abs(stays.at[2]) >= 0.6, 'without leave to turn it waits before the passage');
    assert.equal(turnBetween(0.1, 2 * Math.PI - 0.1) < 0.21, true);
});

test('along a way through the passage it goes lengthwise, and sideways again where there is room', () => {
    const way = Array.from({ length: 13 }, (_, n) => [0, 0, 1.8 - n * 0.3]);
    const taken = steer(dragon, way, ledges, { headings: [SIDE, FRONT, BACK], wished: SIDE });
    assert.equal(taken[0], SIDE);
    assert.equal(taken.at(-1), SIDE);
    const inside = way.map(([, , z], n) => [z, taken[n]]).filter(([z]) => Math.abs(z) < 0.5);
    assert.ok(inside.length >= 3 && inside.every(([, heading]) => heading === inside[0][1] && heading !== SIDE), 'one way round all through the passage');
    way.forEach((at, n) => assert.ok(gapBetween(posed(dragon, at, taken[n]), ledges) >= 0, `free at ${at}`));
    const blocked = steer(dragon, way, [...ledges, ball([0, 0.3, 0], 0.4)], { headings: [SIDE, FRONT, BACK], wished: SIDE });
    assert.equal(blocked[6], null, 'where it has no room whichever way it turns');
    assert.equal(blocked[0], SIDE);
});

test('many things, the most important first: the later ones give way or are left out, clouds may touch each other', async () => {
    const { arrange } = await import('../src/space/arrange.js');
    const freedom = { step: 0.1, reach: 0.6 }, stone = [ball([0, 0.3, 0], 0.5)];
    const [first, second, third, fourth] = arrange(rocks, [
        { body: bush, at: [-3, 0, 0], freedom },
        { body: bush, at: [-3, 0, 0.2], freedom },
        { body: stone, at: [0.2, 0, 0], freedom: { step: 0.1, reach: 0.2 } },
        { body: stone, at: [0.2, 0, 0], freedom: { step: 0.1, reach: 0.2 }, must: true },
    ]);
    assert.deepEqual([first.at, first.moved], [[-3, 0, 0], false]);
    assert.ok(second.moved && gapBetween(first.solids, second.solids) >= 0, 'the second gives way to the first');
    assert.equal(third, null, 'no room near enough: left out');
    assert.deepEqual([fourth.at, fourth.moved], [[0.2, 0, 0], false], 'what must stand stays where it was wished');
    const cloud = { body: bush, freedom, soft: true };
    const [one, two, hard] = arrange([], [{ ...cloud, at: [0, 0, 0] }, { ...cloud, at: [0.3, 0, 0] }, { body: bush, at: [0.1, 0, 0], freedom: { step: 0.1, reach: 2 } }]);
    assert.ok(!one.moved && !two.moved, 'two clouds in each other stay');
    assert.ok(hard.moved && gapBetween(hard.solids, [...one.solids, ...two.solids]) >= 0, 'but nothing else stands in a cloud');
});

test('what stands far off is not asked, and that changes no answer', async () => {
    const { nearby, reachOf } = await import('../src/space/gap.js');
    const crowd = [...rocks, ball([30, 0.5, 0], 1), box([0, 0, -40], [2, 2, 2]), half([0, 0, 0], [0, 1, 0])];
    assert.equal(nearby(crowd, [0, 0, 0], 3).length, 3, 'the two near ones and the floor');
    assert.ok(Math.abs(reachOf([lying([0, 0, 0], 1.6, 0.25)]) - 0.8) < 1e-9);
    const wish = { at: [0.3, 0, 0] }, freedom = { step: 0.1, reach: 1.5, clear: 0.05 }, lifted = bush.map((solid) => ({ ...solid, at: [solid.at[0], solid.at[1] + 0.1, solid.at[2]] })); // over the floor by more than the room it wants
    assert.deepEqual(place(lifted, wish, crowd, freedom).at, place(lifted, wish, rocks, freedom).at);
});

test('triangles become boxes over the squares of the ground in which they rise', async () => {
    const { columnsOf } = await import('../src/space/columns.js');
    // a wall 2 long and 1 high along x at z = 0.1, and a flat piece of ground beside it
    const wall = [0, 0, 0.1, 2, 0, 0.1, 2, 1, 0.1, 0, 0, 0.1, 2, 1, 0.1, 0, 1, 0.1], ground = [0, 0.05, 1, 1, 0.05, 1, 1, 0.05, 2];
    const boxes = columnsOf([...wall, ...ground], { cell: 0.5, least: 0.3 });
    assert.ok(boxes.length >= 1 && boxes.length <= 2, `one long box, or two: ${boxes.length}`);
    assert.ok(distance(boxes[0], [1, 0.5, 0.1]) < 0, 'the wall is in it');
    assert.ok(boxes.every((one) => distance(one, [0.5, 0.2, 1.5]) > 0), 'the ground is not');
    assert.ok(boxes.every((one) => distance(one, [1, 0.5, 0.8]) > 0), 'half a square beside the wall is free');
    assert.deepEqual(columnsOf([], { cell: 0.5, least: 0.3 }), []);
});

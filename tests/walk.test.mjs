// Where a dragon walks when the child taps the floor of a room, and where the view goes on (src/base/world/walk.js, looking.js).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { WORLDS } from '../src/data/worlds.js';
import { onward } from '../src/base/world/looking.js';
import { homesIn, standsIn } from '../src/base/world/room.js';
import { depthIn, pointIn, reach } from '../src/base/world/spots.js';
import { bodiesOf, isFloor, wayTo } from '../src/base/world/walk.js';
import { edgeAt, onwardTo } from '../src/kit/pan.js';
import { upright } from '../src/space/solids.js';
import { gapBetween } from '../src/space/gap.js';

const DRAGON = { long: 2.6, tall: 2, others: [], floor: () => true };
const rooms = Object.entries(WORLDS).filter(([, { walks }]) => walks).map(([id, world]) => ({ id, world, depth: depthIn(JSON.parse(readFileSync(new URL(`../public/art/deep/${world.picture.deep}-wide.json`, import.meta.url))), world.picture) }));

test('on a free floor it goes straight to the place', () => {
    assert.deepEqual(wayTo([-4, 0, -3], [4, 0, -5], DRAGON), [[4, 0, -5]]);
});

test('round a thing it goes round, and beside one that stands in the very place it stops', () => {
    const pot = [upright([0, 0, -4], 0.6, 1.4)], way = wayTo([-5, 0, -4], [5, 0, -4], { ...DRAGON, others: pot });
    assert.ok(way.length >= 2 && way.length < 5 && way.at(-1)[0] === 5);
    assert.ok(Math.abs(way[0][2] + 4) > 0.5);
    const [beside] = wayTo([-5, 0, -4], [0, 0, -4], { ...DRAGON, others: pot }).slice(-1);
    assert.ok(Math.hypot(beside[0], beside[2] + 4) > 0.5 && Math.hypot(beside[0], beside[2] + 4) < 2.7);
});

test('behind a row of things it finds the gap, and where there is none it stays', () => {
    const row = [-3, -1.6, -0.2, 1.2].map((x) => upright([x, 0, -4], 0.7, 1.5)), floor = ([x, , z]) => Math.abs(x) < 4.2 && z > -8 && z < 0, way = wayTo([-3, 0, -6.5], [-2, 0, -1.5], { ...DRAGON, others: row, floor });
    assert.ok(way && way.some(([x]) => x > 2), 'round the end of the row');
    assert.equal(wayTo([-3, 0, -6.5], [-2, 0, -1.5], { ...DRAGON, others: [...row, upright([2.6, 0, -4], 0.7, 1.5), upright([4, 0, -4], 0.7, 1.5), upright([-4.4, 0, -4], 0.7, 1.5)], floor }), null);
});

test('it only stops where it is seen', () => {
    const pot = [upright([3, 0, -4], 0.6, 1.4)], [stops] = wayTo([-5, 0, -4], [3, 0, -4], { ...DRAGON, others: pot, seen: ([x]) => x < 2 }).slice(-1);
    assert.ok(stops[0] < 2);
    assert.equal(wayTo([-5, 0, -4], [3, 0, -4], { ...DRAGON, seen: () => false }), null);
});

test('where no floor is, or all is full, nobody goes', () => {
    assert.equal(wayTo([0, 0, 0], [3, 0, -3], { ...DRAGON, floor: () => false }), null);
    assert.equal(wayTo([0, 0, 0], [3, 0, -3], { ...DRAGON, others: [upright([3, 0, -3], 6, 6)] }), null);
});

test('kitchen and library: the painted floor is known, and there is a way from every home to the free middle', () => {
    assert.deepEqual(rooms.map(({ id }) => id).sort(), ['nook', 'pantry']);
    for (const { id, world, depth } of rooms) {
        const { picture } = world, floor = (at) => isFloor(picture, depth, at), flat = (x, y) => pointIn(picture, x, y, picture.eye[1] / ((y - picture.horizon) * reach(picture)));
        assert.ok(floor(flat(0.5, 0.9)) && !floor(flat(0.5, picture.horizon + 0.03)), id);
        const others = bodiesOf(standsIn(world, depth));
        assert.ok(others.length > 1, id);
        for (const { at } of homesIn(world, depth)) for (const x of [0.42, 0.5, 0.58]) {
            const way = wayTo(at, flat(x, 0.86), { ...DRAGON, others, floor });
            assert.ok(way, `${id}, from ${at.map((one) => one.toFixed(1))} to ${x}`);
            assert.ok(gapBetween([upright(way.at(-1), 0.5, 1.5)], others) > 0, id);
        }
    }
});

test('a tap near the edge goes on to that side, one in the middle does not, and at the end of the picture there is nothing more', () => {
    const span = { unit: 1, middle: [180, 320], size: [1080, 640], sides: 0, most: 1.8 }, rest = { x: 180, y: 320, zoom: 1 };
    assert.equal(onward(span, rest, 180, 360, 640), null);
    assert.ok(onward(span, rest, 350, 360, 640).x > 300 && onward(span, rest, 20, 360, 640).x < 60);
    const end = onward(span, onward(span, rest, 350, 360, 640), 350, 360, 640);
    assert.equal(end.x, 540);
    assert.equal(onward(span, end, 350, 360, 640), null);
    assert.equal(onward(span, rest, 290, 360, 640), null, 'the zone is no wider than it is meant to be');
});

test('in a picture larger than the window to all sides the view goes on to each of them, and no farther than it is painted', () => {
    const seen = { unit: 1, middle: [500, 300], size: [1600, 1200], sides: 0 }, rest = { x: 500, y: 300, zoom: 1 };
    assert.deepEqual([[10, 300], [990, 300], [500, 10], [500, 590], [500, 300]].map(([x, y]) => [edgeAt(x, 1000), edgeAt(y, 600)]), [[-1, 0], [1, 0], [0, -1], [0, 1], [0, 0]]);
    assert.deepEqual(onwardTo(seen, rest, [1, 0], 1000, 600), { x: 800, y: 300, zoom: 1 });
    assert.deepEqual(onwardTo(seen, rest, [0, 1], 1000, 600), { x: 500, y: 600, zoom: 1 });
    assert.equal(onwardTo(seen, { x: 800, y: 300, zoom: 1 }, [1, 0], 1000, 600), null);
    assert.equal(onwardTo(seen, rest, [0, 0], 1000, 600), null);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { arriveDelays, countAt, flightAt, lookAt, sparkWays } from '../src/motion-steps.js';

test('things come in one after the other, a board by its diagonals, and the last one soon', () => {
    assert.deepEqual(arriveDelays(4), [0, 50, 100, 150]);
    assert.deepEqual(arriveDelays(9, 3), [0, 50, 100, 50, 100, 150, 100, 150, 200]);
    for (const [count, wide] of [[36, 6], [25, 5], [16, 4], [40, 40], [1, 1]]) {
        const delays = arriveDelays(count, wide);
        assert.equal(delays.length, count);
        assert.equal(delays[0], 0);
        assert.ok(Math.max(...delays) <= 350, `${count} things take ${Math.max(...delays)} ms`);
        delays.forEach((delay, index) => { if (index % wide) assert.ok(delay >= delays[index - 1], 'a row comes in from the left'); });
    }
});

test('a counting number starts where it was, ends where it shall, never turns back and shows whole numbers', () => {
    for (const [from, to] of [[0, 30], [17, 24], [24, 17], [5, 5], [0, 1000]]) {
        assert.equal(countAt(from, to, 0), from);
        assert.equal(countAt(from, to, 1), to);
        assert.equal(countAt(from, to, 7), to);
        assert.equal(countAt(from, to, -1), from);
        let last = from;
        for (let step = 0; step <= 20; step++) {
            const shown = countAt(from, to, step / 20);
            assert.ok(Number.isInteger(shown));
            assert.ok(to >= from ? shown >= last && shown <= to : shown <= last && shown >= to, `${from} to ${to}: ${shown} after ${last}`);
            last = shown;
        }
    }
});

test('a star flies from its thing to its place, in a bow upwards between them', () => {
    const from = { x: 40, y: 300 }, to = { x: 240, y: 100 };
    assert.deepEqual(flightAt(from, to, 0, 60), from);
    assert.deepEqual(flightAt(from, to, 1, 60), to);
    const half = flightAt(from, to, 0.5, 60);
    assert.deepEqual(half, { x: 140, y: 140 }); // the straight way's middle, lifted by 60
    for (let step = 1; step < 10; step++) assert.ok(flightAt(from, to, step / 10, 60).y < from.y + (to.y - from.y) * (step / 10), 'above the straight way');
});

test('sparks fly evenly to all sides, as far as asked', () => {
    const ways = sparkWays(5, 40, 0.1);
    assert.equal(ways.length, 5);
    for (const way of ways) assert.ok(Math.abs(Math.hypot(way.x, way.y) - 40) < 1.5);
    assert.ok(Math.abs(ways.reduce((sum, way) => sum + way.x, 0)) <= 3 && Math.abs(ways.reduce((sum, way) => sum + way.y, 0)) <= 3, 'around the middle');
    assert.deepEqual(sparkWays(4, 10), [{ x: 0, y: -10 }, { x: 10, y: 0 }, { x: 0, y: 10 }, { x: -10, y: 0 }]);
});

test('a dragon looks towards a thing, fully at what is far, straight ahead at what is at its eyes', () => {
    const eyes = { x: 50, y: 50 };
    assert.deepEqual(lookAt(eyes, eyes, 200), { x: 0, y: 0 });
    assert.deepEqual(lookAt(eyes, { x: 150, y: 250 }, 200), { x: 0.5, y: 1 });
    assert.deepEqual(lookAt(eyes, { x: -900, y: 0 }, 200), { x: -1, y: -0.25 });
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { pathLine, stonePath, stoneReach } from '../src/storage/path-value.js';
import { GRADES } from '../src/storage/grade-value.js';

const stones = stonePath(GRADES.length);
// the shares of path.css and asking.css: a stone's part of the world, and the smallest one a finger hits
const box = ({ x, y, size }, wide, high) => {
    const w = Math.max(48, 0.22 * size * wide), h = Math.max(48, 0.12 * size * high), left = (x / 100) * wide - w / 2, top = (y / 100) * high - h / 2;
    return { left, top, right: left + w, bottom: top + h };
};

test('a stone for every class, each higher up than the one before', () => {
    assert.equal(stones.length, GRADES.length);
    for (let i = 1; i < stones.length; i++) assert.ok(stones[i].y < stones[i - 1].y, `stone ${i + 1}`);
});

test('the stones lie inside the world and none on another, from the smallest phone to a desktop', () => {
    for (const [wide, high] of [[246, 336], [320, 437], [360, 493], [412, 704], [459, 360], [768, 985], [730, 585]]) {
        const boxes = stones.map((stone) => box(stone, wide, high));
        boxes.forEach((a, i) => {
            assert.ok(a.left >= -1 && a.right <= wide + 1 && a.top >= 0 && a.bottom <= high, `stone ${i + 1} at ${wide} x ${high}`);
            boxes.slice(i + 1).forEach((b, j) => assert.ok(a.left >= b.right - 1 || b.left >= a.right - 1 || a.top >= b.bottom - 1 || b.top >= a.bottom - 1, `stones ${i + 1} and ${i + j + 2} at ${wide} x ${high}`));
        });
    }
});

test('as they are drawn there is grass between two stones of a row, and all of them can be read', () => {
    const long = stonePath(14); // the ages
    for (let i = 1; i < long.length; i++) {
        const [a, b] = [long[i - 1], long[i]], apart = Math.abs(a.x - b.x) / 100;
        assert.ok(stoneReach(b.size) >= 0.095, `stone ${i + 1} is large enough`);
        if (apart > 0.05) assert.ok(apart - stoneReach(a.size) - stoneReach(b.size) > 0.012, `stones ${i} and ${i + 1}: ${apart.toFixed(3)}`);
    }
});

test('the way goes through every stone', () => {
    const line = pathLine(stones);
    for (const { x, y } of stones) assert.ok(line.includes(`${x.toFixed(1)} ${y.toFixed(1)}`));
    assert.ok(!line.includes('NaN'));
});

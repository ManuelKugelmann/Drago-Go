import test from 'node:test';
import assert from 'node:assert/strict';
import { FORK_MEADOW } from '../src/data/forkMeadow.js';
import { LEGS, walkBack, walkTo } from '../src/games/articles/fork.js';

test('the dragon walks the way to each sign from bend to bend and stops before it: nearer to the eye than the sign, smaller than at the fork, in both shapes of window', () => {
    for (const [shape, meadow] of Object.entries(FORK_MEADOW)) {
        const walks = meadow.ends.map((_, index) => walkTo(meadow, index));
        walks.forEach((walk, index) => {
            const [endX, endY] = meadow.ends[index], [, startY] = meadow.start, stop = walk.at(-1);
            assert.equal(walk.length, LEGS, `${shape} ${index}: the same number of pieces for every way`);
            assert.deepEqual(stop.at, meadow.walks[index].at(-1), `${shape} ${index}: it stops where the data says`);
            for (const bend of meadow.walks[index]) assert.ok(walk.some(({ at }) => at === bend), `${shape} ${index}: it comes through every bend`);
            assert.ok(stop.at[1] > endY && stop.at[1] < startY, `${shape} ${index}: between the fork and the sign`);
            assert.ok(Math.hypot(stop.at[0] - endX, stop.at[1] - endY) < 0.2, `${shape} ${index}: near its sign`);
            for (const { at: [x, y], small } of walk) assert.ok(x > 0 && x < 1 && y > 0 && y < 1 && small > 0.6 && small <= 1.05, `${shape} ${index}: ${x} ${y} ${small}`);
            const back = walkBack(meadow, index);
            assert.equal(back.length, LEGS);
            assert.deepEqual(back.at(-1), { at: meadow.start, small: 1 });
            assert.deepEqual(back.slice(0, -1).map(({ at }) => at), walk.slice(0, -1).map(({ at }) => at).reverse(), `${shape} ${index}: the same way back`);
        });
        const [left, middle, right] = walks.map((walk) => walk.at(-1).small);
        assert.ok(middle < left && middle < right, `${shape}: the middle sign is the far one`);
        assert.notEqual(left, right, `${shape}: the two outer signs are not equally far`);
    }
});

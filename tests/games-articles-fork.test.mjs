import test from 'node:test';
import assert from 'node:assert/strict';
import { FORK_MEADOW } from '../src/data/forkMeadow.js';
import { LEGS, walkBack, walkTo } from '../src/games/articles/fork.js';

// how far a place lies from the way through these bends, in dots of the picture
function offWay({ wide, high }, bends, [x, y]) {
    return Math.min(...bends.slice(1).map(([bx, by], at) => {
        const [ax, ay] = bends[at], dx = (bx - ax) * wide, dy = (by - ay) * high, px = (x - ax) * wide, py = (y - ay) * high, t = Math.max(0, Math.min(1, (px * dx + py * dy) / (dx * dx + dy * dy)));
        return Math.hypot(px - t * dx, py - t * dy);
    }));
}

test('the dragon walks the way to each sign round its bends, at an even pace, and stops before it: nearer to the eye than the sign, smaller than at the fork, in both shapes of window', () => {
    for (const [shape, meadow] of Object.entries(FORK_MEADOW)) {
        const walks = meadow.ends.map((_, index) => walkTo(meadow, index));
        walks.forEach((walk, index) => {
            const [endX, endY] = meadow.ends[index], [, startY] = meadow.start, stop = walk.at(-1), bends = [meadow.start, ...meadow.walks[index]];
            assert.equal(walk.length, LEGS, `${shape} ${index}: the same number of pieces for every way`);
            assert.deepEqual(stop.at, meadow.walks[index].at(-1), `${shape} ${index}: it stops where the data says`);
            for (const { at } of walk) assert.ok(offWay(meadow, bends, at) < 1e-6, `${shape} ${index}: every place lies on the way`);
            const whole = bends.slice(1).reduce((sum, [x, y], at) => sum + Math.hypot((x - bends[at][0]) * meadow.wide, (y - bends[at][1]) * meadow.high), 0);
            [meadow.start, ...walk.map(({ at }) => at)].slice(1).forEach(([x, y], at, places) => {
                const [fromX, fromY] = at ? places[at - 1] : meadow.start, long = Math.hypot((x - fromX) * meadow.wide, (y - fromY) * meadow.high);
                assert.ok(long <= whole / LEGS + 1e-6 && long > (whole / LEGS) * 0.5, `${shape} ${index}: piece ${at} is ${long} of ${whole / LEGS}: only a bend it goes round makes one shorter`);
            });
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

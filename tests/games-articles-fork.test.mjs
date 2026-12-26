import test from 'node:test';
import assert from 'node:assert/strict';
import { FORK_MEADOW } from '../src/data/forkMeadow.js';
import { standsBefore, stopBefore } from '../src/games/articles/fork.js';

test('the dragon stops on the way before each sign: nearer to the eye than the sign, smaller than at the fork, in both shapes of window', () => {
    for (const [shape, meadow] of Object.entries(FORK_MEADOW)) {
        const stops = meadow.ends.map((_, index) => stopBefore(meadow, index));
        stops.forEach(({ at: [x, y], small }, index) => {
            const [endX, endY] = meadow.ends[index], [startX, startY] = meadow.start;
            assert.ok(y > endY && y < startY, `${shape} ${index}: between the fork and the sign`);
            assert.ok(Math.abs(x - startX) <= Math.abs(endX - startX) + 1e-9, `${shape} ${index}: not past the sign`);
            assert.ok(small > 0.6 && small < 1, `${shape} ${index}: ${small}`);
            assert.equal(standsBefore(meadow, index, [x, y]), false, `${shape} ${index}: its own sign stands behind it`);
        });
        assert.ok(stops[1].small < stops[0].small, `${shape}: the middle sign is the far one`);
        assert.ok(Math.abs(stops[0].small - stops[2].small) < 1e-9, `${shape}: left and right are equally far`);
        assert.ok(standsBefore(meadow, 0, stops[1].at) && standsBefore(meadow, 2, stops[1].at), `${shape}: before the middle sign the outer signs are nearer`);
    }
});

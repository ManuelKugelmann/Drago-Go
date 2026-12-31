// The grass on the ridge of the slide.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ASIDE, bladesOf, KINDS, LOW, PIECE, ridgeGrass, TALL } from '../src/games/ride/ridge.js';
import { createTrack, heightAt, inChasm, rimAt, splitAt } from '../src/games/ride/track.js';

const dice = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const track = createTrack({ row: 7, random: dice(41), length: 9000 });

test('the grass stands at the same places whatever part of the hill is in sight', () => {
    for (const lane of [0, 1]) {
        const all = ridgeGrass(track, lane, 0, 9000), inSight = ridgeGrass(track, lane, 2003, 2611);
        assert.ok(all.length > 150 && inSight.length > 5);
        for (const piece of inSight) assert.deepEqual(all.find(({ x }) => x === piece.x), piece);
        assert.deepEqual(ridgeGrass(track, lane, 0, 9000, true), all.filter(({ x }) => Math.floor(x / PIECE) % 2 === 0)); // fewer: every second one, no others
    }
});

test('it stands on the ground, not over a chasm, and the front one never reaches over the ridge behind', () => {
    for (const lane of [0, 1]) for (const { x, y, size } of ridgeGrass(track, lane, 0, 9000)) {
        assert.equal(y, heightAt(track, lane, x));
        assert.ok(!inChasm(track, lane, x));
        if (!lane && splitAt(track, x) >= 0.02) assert.ok(y - size * TALL >= rimAt(track, 1, x) - 1e-6, `${x}`);
    }
});

test('no blade reaches out of the room its picture has', () => {
    for (let kind = 0; kind < KINDS; kind++) {
        const tips = bladesOf(kind).map(({ at, blade }) => [at * PIECE + blade.tip[0], blade.tip[1]]);
        assert.ok(tips.every(([x, y]) => x > -ASIDE && x < PIECE + ASIDE && y > -TALL && y < LOW), `${kind}`);
        assert.ok(tips.some(([, y]) => y < -6) && tips.some(([, y]) => y > 6));
    }
});

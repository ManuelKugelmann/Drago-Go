import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BREATH_STEP, BREATHES } from '../src/data/dragonsAlive.js';
import { begunAt, breathOf } from '../src/dragons/breath.js';
import { APART } from '../src/dragons/enliven.js';

const tallAt = ({ transform }) => Number(transform.match(/^scaleY\((.*)\)$/)[1]);

test('a breath goes in and out again in steps nobody sees, and ends as it began', () => {
    for (const breath of Object.values(BREATHES)) for (const step of BREATH_STEP) {
        const { keys, duration } = breathOf(breath, step), tall = keys.map(tallAt);
        assert.equal(duration, breath.seconds * 2000);
        assert.ok(Math.abs(duration / (keys.length - 1) - step) < 1e-9, 'whole steps');
        assert.equal(tall[0], 1);
        assert.equal(tall.at(-1), 1);
        assert.ok(Math.abs(Math.max(...tall) - 1 - breath.much) < 1e-4);
        for (let i = 1; i < tall.length; i++) assert.ok(Math.abs(tall[i] - tall[i - 1]) * 150 < 0.5, 'less than half a pixel');
        assert.ok(keys.every(({ easing }) => easing === 'steps(1, end)'), 'nothing moves in between');
    }
});

test('all of them take their steps at the same moments, one later in its breath than the other', () => {
    for (const step of BREATH_STEP) for (const now of [0, 1234.5, 98765.4]) {
        const first = begunAt(now, 0, step), third = begunAt(now, 2 * APART, step);
        assert.ok(first <= now && now - first < step, 'it has begun');
        assert.equal((first - third) % step, 0);
        assert.ok(Math.abs(first - third - 2000 * APART) < 1e-6);
    }
});

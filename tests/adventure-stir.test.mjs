// How the scenery of a painted place answers a tap: small, short, near the finger.
import test from 'node:test';
import assert from 'node:assert/strict';
import { STIR, lastsFor, stirAt } from '../src/adventure/painted/stir.js';
import { STIRS } from '../src/data/sights.js';

test('every way of answering shows something small near the spot for about a second, and then nothing', () => {
    for (const way of [...STIRS, 'hint', 'embers']) {
        const long = lastsFor(way);
        assert.ok(long >= 0.7 && long <= 1.3, way);
        assert.deepEqual(stirAt(way, -0.1), [], way);
        assert.deepEqual(stirAt(way, long), [], way);
        let seen = 0;
        for (let seconds = 0.02; seconds < long; seconds += 0.02) {
            const now = stirAt(way, seconds, 3);
            assert.ok(now.length <= STIR.most, `${way}: ${now.length} at once`);
            seen = Math.max(seen, now.length);
            for (const { picture, cell, right, up, size, show } of now) {
                assert.ok(typeof picture === 'string' && Number.isInteger(cell) && cell >= 0, `${way} ${picture} ${cell}`);
                assert.ok(Math.abs(right) <= 1.6 && up >= -0.9 && up <= 1.6, `${way} at ${seconds}: ${right}, ${up}`);
                assert.ok(size > 0 && size <= 1.7 && show > 0 && show <= 1, `${way} at ${seconds}: ${size}, ${show}`);
            }
        }
        assert.ok(seen >= 1, way);
        // it ends softly
        assert.ok(stirAt(way, long - 0.02, 3).every((one) => one.show < 0.35), way);
    }
    assert.deepEqual(stirAt('nothing', 0.5), []);
});

test('spray and snow are many small drops over a faint veil, not a handful of balls', () => {
    for (const [way, least, most, small, large] of [['spray', 12, 14, 0.04, 0.1], ['snow', 10, 12, 0.05, 0.12]]) {
        const drops = new Set();
        for (let seconds = 0.01; seconds < lastsFor(way); seconds += 0.01) {
            const now = stirAt(way, seconds, 5), veils = now.filter((one) => one.picture === 'veil'), others = now.filter((one) => one.picture !== 'veil');
            assert.ok(veils.length <= 1 && veils.every((one) => one.size >= 0.45 && one.size <= 0.9), way);
            if (seconds > lastsFor(way) * 0.66) assert.equal(veils.length, 0, `${way}: the veil is gone at ${seconds}`);
            for (const one of others) {
                assert.ok(one.size >= small && one.size <= large, `${way}: ${one.size}`);
                drops.add(one.size);
            }
            // no two large ones lie on one another
            const big = others.filter((one) => one.size > 0.09);
            if (way === 'snow') for (const a of big) for (const b of big) if (a !== b) assert.ok(Math.hypot(a.right - b.right, a.up - b.up) > (a.size + b.size) / 2, `snow at ${seconds}`);
        }
        assert.ok(drops.size >= least && drops.size <= most, `${way}: ${drops.size}`);
        // every one begins at its own time in the first quarter
        assert.ok(stirAt(way, 0.02, 5).length < stirAt(way, lastsFor(way) * 0.3, 5).length, way);
        // where less is shown: the veil and the first six
        assert.ok(stirAt(way, lastsFor(way) * 0.3, 5, STIR.few).length <= STIR.few, way);
    }
});

test('two taps do not look the same, the same tap does', () => {
    assert.deepEqual(stirAt('leaves', 0.5, 1), stirAt('leaves', 0.5, 1));
    assert.notDeepEqual(stirAt('leaves', 0.5, 1), stirAt('leaves', 0.5, 2));
    assert.ok(stirAt('hint', 0.4).length === 1 && stirAt('hint', 0.4)[0].size < 0.7);
});

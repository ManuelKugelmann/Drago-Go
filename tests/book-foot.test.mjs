import assert from 'node:assert/strict';
import test from 'node:test';
import { footOf, HIDE, toneOf } from '../src/book/foot.js';
import { hidesFor } from '../src/book/land.js';
import { PLACES } from '../src/data/meetings.js';

test('book: everything a dragon hides behind goes over into the ground at its foot only', () => {
    for (const { art } of Object.values(PLACES).flatMap(({ hides }) => [...hides, ...hidesFor(hides, 4)])) {
        const { cut, full, sinks } = footOf(art, 400, 400);
        assert.ok(cut >= 0 && cut < full && full < 0.35, art);
        assert.ok(footOf(art, 400, 300).wide <= 1, art);
        assert.ok(sinks >= 0 && sinks < 0.25, art);
    }
});

test('book: a low picture fills only part of its room, and its foot is that much smaller', () => {
    const tall = footOf('encounter/sand', 100, 200), low = footOf('encounter/sand', 100, 36);
    assert.ok(Math.abs(low.full - tall.full * (0.36 / HIDE)) < 1e-9);
});

test('book: a heap of sand gets darker on dark ground, never brighter; a rock takes on less of it', () => {
    const plain = (color, count) => Uint8ClampedArray.from({ length: count * 4 }, (_, i) => [...color, 255][i % 4]);
    const own = plain([240, 210, 150], 144), on = (color) => ({ points: plain(color, 24 * 42), wide: 24, high: 42 });
    const dark = toneOf('encounter/sand', on([150, 90, 70]), own, [1, 1]), bright = toneOf('encounter/sand', on([255, 250, 240]), own, [0, 0]);
    assert.ok(dark.every((one) => one < 0.95 && one > 0.5));
    assert.deepEqual(bright, [1, 1, 1]);
    const rock = toneOf('encounter/rock', on([150, 90, 70]), own, [0.5, 0.5]);
    assert.ok(rock.every((one, c) => one < 1 && one > dark[c]));
});

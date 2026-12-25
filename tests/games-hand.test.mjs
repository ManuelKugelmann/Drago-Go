// The hand that shows what to do.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { handWay } from '../src/games/hand-way.js';

const PRESSED = (frame) => Number(frame.scale) < 1;

test('a tap: it comes, presses once at the place, lifts and fades', () => {
    const { frames, duration } = handWay([[100, 50]]);
    assert.deepEqual([frames[0].opacity, frames.at(-1).opacity, frames[0].offset, frames.at(-1).offset], [0, 0, 0, 1]);
    assert.equal(frames.filter(PRESSED).length, 1);
    assert.equal(frames.find(PRESSED).translate, '100.0px 50.0px');
    assert.ok(duration > 700 && duration < 1600);
    assert.ok(frames.every((frame, i) => i === 0 || frame.offset >= frames[i - 1].offset));
});

test('a drag stays down from the first place to the last, two taps lift in between', () => {
    const way = [[0, 0], [200, 0], [200, 90]];
    const drag = handWay(way).frames, taps = handWay(way, true).frames, down = (frames) => frames.map((frame) => (PRESSED(frame) ? 'x' : '-')).join('');
    assert.match(down(drag), /^--xxx-+$/);
    assert.match(down(taps), /^--x-+x-+x-+$/);
    assert.ok(handWay([[0, 0], [600, 0]]).duration > handWay([[0, 0], [100, 0]]).duration, 'a long way takes longer');
});

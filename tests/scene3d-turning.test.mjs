// The pictures of a turn come one after the other, each in its time.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createTurning } from '../src/scene3d/turning.js';

const shown = (turns, from, to, every = 50) => { const all = []; for (let now = from; now <= to; now += every) { const next = turns.step(now); if (next) all.push([now, next]); } return all; };

test('who turns round shows its face first, and the other side a turn time later', () => {
    const turns = createTurning(0.35);
    turns.to('left', 1000);
    assert.equal(turns.turning, true);
    assert.deepEqual(shown(turns, 1000, 2000), [[1000, 'front'], [1350, 'left']]);
    assert.equal(turns.turning, false);
    assert.equal(turns.step(3000), null);
});

test('walking off it turns past its back; a quarter turn is shown at once', () => {
    const turns = createTurning(0.35);
    turns.to('left', 0, { away: true });
    assert.deepEqual(shown(turns, 0, 1000), [[0, 'back'], [350, 'left']]);
    turns.to('back', 2000);
    assert.deepEqual(shown(turns, 2000, 3000), [[2000, 'back']]);
});

test('a new way to look takes over from where it is in its turn, not from where it was to end', () => {
    const turns = createTurning(0.35);
    turns.to('left', 0);
    assert.equal(turns.step(0), 'front');
    turns.to('right', 100); // it changes its mind with its face to the child
    assert.deepEqual(shown(turns, 100, 1000), [[100, 'right']]);
});

test('from front to back it goes by the side it looked to last', () => {
    const turns = createTurning(0.35);
    turns.to('left', 0);
    shown(turns, 0, 1000);
    turns.to('front', 1000);
    shown(turns, 1000, 2000);
    turns.to('back', 2000);
    assert.deepEqual(shown(turns, 2000, 3000), [[2000, 'left'], [2350, 'back']]);
});

test('direct, and after a reset, nothing comes in between', () => {
    const turns = createTurning(0.35);
    turns.to('left', 0, { direct: true });
    assert.deepEqual(shown(turns, 0, 1000), [[0, 'left']]);
    turns.reset('right');
    assert.equal(turns.turning, false);
    turns.to('front', 2000);
    assert.deepEqual(shown(turns, 2000, 3000), [[2000, 'front']]);
});

test('a clock that wakes a touch early still gets the next picture', () => {
    const turns = createTurning(0.35);
    turns.to('left', 0);
    assert.equal(turns.step(0), 'front');
    assert.equal(turns.step(349.4), 'left');
});
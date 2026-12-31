// What the dragons call out: the most urgent thing, one each.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { between, callText, callsOf, spokenFrom, wantOf } from '../src/care/calls.js';
import { CALLS } from '../src/data/calls.js';
import { NEEDS } from '../src/data/condition.js';
import { needMark } from '../src/kit/outlines.js';

const DAY = 86400000, now = 100 * DAY, well = { food: 1, learning: 1, play: 1, explore: 1 };

test('hunger and learning come before playing and exploring, a content one is quiet', () => {
    assert.equal(wantOf(well), null);
    assert.equal(wantOf({ ...well, food: 0.3, play: 0 }), 'food');
    assert.equal(wantOf({ ...well, food: 0.3, learning: 0.1 }), 'learning');
    assert.equal(wantOf({ ...well, play: 0.4, explore: 0.2 }), 'explore');
});

test('in the evening it wants a story, and who sleeps says nothing', () => {
    assert.equal(wantOf({ ...well, food: 0 }, 'tired'), 'energy');
    assert.equal(wantOf({ ...well, food: 0 }, 'asleep'), null);
});

test('the most urgent one calls first', () => {
    const friends = ['a', 'b', 'c'].map((id) => ({ id, name: id, since: now - 9 * DAY })), fresh = { fedAt: now, taskAt: now, playedAt: now, exploredAt: now };
    const records = { a: { ...fresh, playedAt: now - 2 * DAY }, b: fresh, c: { ...fresh, fedAt: now - 2 * DAY } };
    assert.deepEqual(callsOf(friends, records, now).map(({ id, want }) => [id, want]), [['c', 'food'], ['a', 'play']]);
    assert.deepEqual(callsOf(null, null, now), []);
});

test('every need has words and a mark, short enough for a bubble and never a reproach', () => {
    for (const { id } of [...NEEDS, { id: 'ripe' }, { id: 'home' }]) {
        assert.ok(needMark(id));
        for (const [turn, text] of CALLS[id].entries()) {
            assert.equal(callText(id, turn + CALLS[id].length), text);
            assert.ok(text.length <= 30, text);
            assert.ok(!/krank|allein|vergessen|endlich|warum/i.test(text), text);
        }
    }
});

test('what concerns them all is every second call', () => {
    assert.deepEqual(between(['a', 'b'], 'x'), ['a', 'x', 'b', 'x']);
    assert.deepEqual(between([], 'x'), ['x']);
});

test('nobody calls out of a cavern that is empty', () => {
    assert.deepEqual(spokenFrom('nook', ['nest', 'pantry']), ['nest', 'pantry'], 'the library is still full of stones');
    assert.equal(spokenFrom('nook', ['nest', 'nook'])[0], 'nook');
    assert.deepEqual(spokenFrom('gate', []), []);
});

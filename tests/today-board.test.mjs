import test from 'node:test';
import assert from 'node:assert/strict';
import { NOTICES, written } from '../src/base/notices.js';
import { nextNew } from '../src/lessons/lines.js';
import { QUESTS_PER_DAY } from '../src/data/quests.js';

test('the board has a note for every thing of the day, and a tick on those that are done', () => {
    assert.equal(NOTICES.notes.length, QUESTS_PER_DAY);
    const none = written([false, false, false]), two = written([true, false, true]), all = written([true, true, true]);
    assert.ok(none.length < two.length && two.length < all.length);
    assert.equal(written([]), none, 'before the goals are known nothing is ticked');
});

test('the Schulheft falls open at what is new: what the class is at, with the fewest lamps', () => {
    const line = (id, state, lamps) => ({ chapter: { id }, state, lamps });
    assert.equal(nextNew([line('a', 'full', 5), line('b', 'now', 3), line('c', 'now', 1), line('d', 'weak', 0)]).chapter.id, 'c');
    assert.equal(nextNew([line('a', 'full', 5), line('b', 'can', 0), line('c', 'weak', 2)]).chapter.id, 'c');
    assert.equal(nextNew([line('a', 'full', 5), line('b', 'not', 0)]), null);
});

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { elsewhere, reached, tapped } from '../src/storage/progress-value.js';
import { freshTopics, stageOf, topicsFor, topicsState, withGuess } from '../src/storage/topics-value.js';

const TOPICS = [{ id: 'a', usual: 0.1 }, { id: 'b', usual: 0.3 }, { id: 'c', usual: 0.6 }, { id: 'd', usual: 0.9 }], NOTHING = { a: 'not', b: 'not', c: 'not', d: 'not' };

test('one tap says how far the class is: all before it is known, all after it not', () => {
    const there = tapped(TOPICS, NOTHING, 'c');
    assert.deepEqual(there, { a: 'can', b: 'can', c: 'now', d: 'not' });
    assert.deepEqual(tapped(TOPICS, there, 'a'), { a: 'now', b: 'not', c: 'not', d: 'not' }, 'less far');
    const done = tapped(TOPICS, there, 'c');
    assert.deepEqual(done, { a: 'can', b: 'can', c: 'can', d: 'not' }, 'once more: it can do it');
    assert.deepEqual(tapped(TOPICS, done, 'c'), { a: 'can', b: 'can', c: 'not', d: 'not' }, 'and once more: not yet');
    assert.deepEqual(tapped(TOPICS, { ...NOTHING, a: 'now' }, 'a').a, 'can');
});

test('the share of the year goes with it, from before the first topic to after the last', () => {
    assert.equal(reached(TOPICS, { a: 'can', b: 'can', c: 'now', d: 'not' }), 0.6);
    assert.equal(reached(TOPICS, { a: 'can', b: 'can', c: 'can', d: 'not' }), 0.75);
    assert.equal(reached(TOPICS, { a: 'can', b: 'can', c: 'can', d: 'can' }), 0.95);
    assert.ok(reached(TOPICS, NOTHING) < 0.1);
    assert.deepEqual(elsewhere([{ id: 'x', usual: 0.2 }, { id: 'y', usual: 0.5 }, { id: 'z', usual: 0.7 }], 0.6), { x: 'can', y: 'now', z: 'not' });
});

test('in every class of every school year a tap on any line gives stages for the other subjects', () => {
    for (let grade = 1; grade <= 13; grade++) {
        const all = topicsFor(grade), maths = all.filter(({ subject }) => subject === 'math'), others = all.filter(({ subject }) => subject !== 'math');
        for (const { id } of maths) {
            const stages = tapped(maths, Object.fromEntries(maths.map((one) => [one.id, 'not'])), id), gone = reached(maths, stages);
            assert.ok(gone >= 0 && gone <= 1, `${grade} ${id}`);
            assert.ok(Object.values(elsewhere(others, gone)).every((stage) => ['not', 'now', 'can'].includes(stage)));
        }
    }
});

test('a class that is ahead stays ahead of the calendar, one that is behind stays behind', () => {
    const had = (ahead) => withGuess({ ...freshTopics(5, 0), ...(ahead && { ahead }) }, 0.4, 100).had.length;
    assert.ok(had(0.2) > had(0) && had(-0.2) < had(0) && had(-1) === 0);
    assert.equal(topicsState({ grade: 5, had: [], ahead: 0.2 }, 5, 0).ahead, 0.2);
    assert.equal(topicsState({ grade: 5, had: [], ahead: 0.2 }, 6, 0).ahead, undefined, 'a new class begins with the calendar');
    assert.equal(stageOf(withGuess({ ...freshTopics(5, 0), ahead: 5 }, 0.4, 100), topicsFor(5).at(-1).id) !== 'not', true);
});

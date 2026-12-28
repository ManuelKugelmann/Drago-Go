import test from 'node:test';
import assert from 'node:assert/strict';
import { PLANK, endPlanks, perRow, rowsFor } from '../src/games/bridge/span.js';
import { newRound } from '../src/games/bridge/rules.js';

test('a short word gets planks without letters at both ends, so no plank is wider than it may be', () => {
    for (const span of [174, 277, 432, 998]) for (let letters = 3; letters <= 10; letters++) {
        const [left, right] = endPlanks(span, letters);
        assert.ok(left >= 1 && right >= 1, 'the word never begins at the rock');
        assert.ok(span / (left + letters + right) <= PLANK + 1e-9, `${span} px, ${letters} letters`);
        assert.equal(left, right, 'the word hangs in the middle');
    }
    assert.deepEqual(endPlanks(174, 10), [1, 1]);
    assert.deepEqual(endPlanks(998, 4), [10, 10]);
});

test('an article has two planks to stand on', () => {
    assert.deepEqual(endPlanks(174, 9, true), [2, 1]);
    assert.deepEqual(endPlanks(998, 4, true), [10, 10]);
});

test('loose letters: three to five in a row upright, one row or two across, and never more rows than there is room for', () => {
    let seed = 11;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (const [subject, grade] of [['german', 1], ['german', 4], ['english', 7], ['italian', 5]]) for (let i = 0; i < 40; i++) {
        const { words } = newRound({ subject, grade, random });
        assert.ok(rowsFor(words, false) <= 3, `${subject} ${grade} upright`);
        assert.ok(rowsFor(words, true) <= 2, `${subject} ${grade} across`);
        for (const { stones } of words) assert.ok(perRow(stones.length, true) <= 8 && perRow(stones.length, false) <= 5);
    }
    assert.equal(perRow(6, false), 3);
    assert.equal(perRow(10, false), 4); // so all of them float between the rocks
    assert.equal(perRow(13, false), 5);
    assert.equal(perRow(8, true), 8);
    assert.equal(perRow(13, true), 7);
});

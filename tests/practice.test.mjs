import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LESSONS } from '../src/data/lessons.js';
import { chaptersOf } from '../src/tasks/chapters.js';
import { createPractice } from '../src/tasks/practice.js';
import { newTask } from '../src/tasks/tasks.js';
import { seeded } from './seeded.mjs';

test('after a miss the next task is of the same kind, once, in every subject and grade', () => {
    for (const subject of ['math', 'german', 'english', 'italian']) for (let grade = 1; grade <= 9; grade++) for (const { id } of chaptersOf(subject, grade)) {
        const practice = createPractice(), random = seeded(grade * 31 + id.length);
        practice.missed(id);
        const only = practice.take(subject, grade);
        assert.equal(only.id, id);
        for (let n = 0; n < 5; n++) assert.equal(newTask({ subject, grade, random, only }).chapter, id);
        assert.equal(practice.take(subject, grade), null);
    }
});

test('another subject or grade does not get it, and it is forgotten then', () => {
    const practice = createPractice();
    practice.missed('math:minus');
    assert.equal(practice.take('english', 3), null);
    assert.equal(practice.take('math', 3), null);
    assert.equal(practice.missed(null), null);
    assert.equal(practice.take('math', 3), null);
});

test('the second time in a row a step of the lesson comes, then the next one; a right answer starts anew', () => {
    const practice = createPractice(), steps = LESSONS.minus;
    assert.deepEqual([1, 2, 3, 4].map(() => practice.missed('math:minus')), [null, steps[0], steps[1], steps[2 % steps.length]]);
    practice.right('math:minus');
    assert.equal(practice.missed('math:minus'), null);
    assert.equal(practice.missed('math:plus'), null);
});

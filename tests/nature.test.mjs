import test from 'node:test';
import assert from 'node:assert/strict';
import { NATURE, bandsOf } from '../src/data/nature.js';
import { natureQuestion } from '../src/tasks/nature.js';

const dice = (seed) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

test('every work in the garden has questions for every grade, each with one right answer and short words', () => {
    const asked = new Set();
    for (const [work, bands] of Object.entries(NATURE)) {
        assert.deepEqual(Object.keys(bands), Object.keys(bandsOf(work)), work);
        for (const [band, list] of Object.entries(bands)) {
            assert.ok(list.length >= 4, `${work} ${band}`);
            for (const [question, right, wrong, why] of list) {
                assert.ok(question.endsWith('?') && question.length <= 58, question);
                assert.ok(!asked.has(question), `twice: ${question}`);
                asked.add(question);
                assert.equal(new Set([right, ...wrong]).size, wrong.length + 1, question);
                assert.ok(wrong.length >= 3 && [right, ...wrong].every((one) => one.length <= 28), question);
                assert.ok(/[.!]$/.test(why) && why.length <= 100, `${why.length}: ${why}`);
            }
        }
    }
});

test('a question: two to four answers, the right one among them, none again before all have been asked', () => {
    const random = dice(7), counts = new Set();
    for (const work of Object.keys(NATURE)) for (const grade of [1, 2, 3, 4, 5, 6, 7, 10, 13]) {
        const seen = [], first = new Set();
        for (let i = 0; i < 4; i++) {
            const { question, answer, choices, why } = natureQuestion({ work, grade, random, seen });
            assert.ok(choices.includes(answer) && why);
            counts.add(choices.length);
            first.add(question);
        }
        assert.equal(first.size, 4, `${work} ${grade}`);
        for (let i = 0; i < 8; i++) assert.ok(natureQuestion({ work, grade, random, seen }).question);
        assert.notEqual(seen.at(-1), seen.at(-2));
    }
    assert.deepEqual([...counts].sort(), [2, 3, 4]);
});

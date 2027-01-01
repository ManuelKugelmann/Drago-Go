// A picked answer is found by knowing it, not by a trick: the longest one, the number in the middle, the one that has most in common with the others ... is not right much more often than by chance.
import test from 'node:test';
import assert from 'node:assert/strict';
import { LANGUAGE_BY_GRADE, MATHS_BY_GRADE } from '../src/data/curriculum.js';
import { newTask } from '../src/tasks/tasks.js';
import { seeded } from './seeded.mjs';

const DRAWS = 240, LEAST = 60, MOST = 0.7; // draws of a kind; fewer picked ones among them say nothing; so often a trick may be right
const only = (list, much) => { const most = Math.max(...list.map(much)), best = list.filter((one) => much(one) === most); return best.length === 1 ? best[0] : null; };
const alike = (a, b) => { let n = 0; while (n < a.length && a[n] === b[n]) n++; return n; };
const valueOf = (text) => { const found = text.replace(/[\s\u00a0\u202f]/g, '').replace('−', '-').replace(',', '.').match(/^-?\d+(\.\d+)?/); return found ? Number(found[0]) : NaN; };
const partsOf = (text) => text.match(/\p{L}+|[−-]?\d+|\S/gu) ?? [];
const middleBy = (much) => (list) => { const row = list.map((one) => [much(one), one]).sort((a, b) => a[0] - b[0]); return row.length === 3 && row[0][0] < row[1][0] && row[1][0] < row[2][0] ? row[1][1] : null; };
const TRICKS = {
    'the longest': (list) => only(list, (one) => one.length),
    'the shortest': (list) => only(list, (one) => -one.length),
    'the one of middle length': middleBy((one) => one.length),
    'the number in the middle': middleBy(valueOf),
    'the largest number': (list) => (list.some((one) => Number.isNaN(valueOf(one))) ? null : only(list, valueOf)),
    'the smallest number': (list) => (list.some((one) => Number.isNaN(valueOf(one))) ? null : only(list, (one) => -valueOf(one))),
    'the one that begins differently': (list) => only(list, (one) => -list.reduce((sum, other) => sum + alike(one, other), 0)),
    'the one with most in common': (list) => only(list, (one) => partsOf(one).reduce((sum, part) => sum + list.filter((other) => partsOf(other).includes(part)).length, 0) / partsOf(one).length),
    'the one with a capital': (list) => only(list, (one) => (one[0] === one[0].toLowerCase() ? 0 : 1)),
    'the first in the question': (list, question) => only(list, (one) => (question.includes(one) ? -question.indexOf(one) : -Infinity)),
    'the last in the question': (list, question) => only(list, (one) => question.lastIndexOf(one))
};

const byGrade = { math: MATHS_BY_GRADE, ...LANGUAGE_BY_GRADE };
for (const [subject, grades] of ['math', 'german', 'english', 'italian'].map((each) => [each, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]])) {
    test(`${subject}: no trick finds the right answer`, () => {
        const found = [];
        for (const grade of grades) for (const kind of Object.keys(byGrade[subject].findLast(({ from }) => from <= grade)?.kinds ?? {})) {
            const random = seeded(grade * 31 + kind.length), right = Object.fromEntries(Object.keys(TRICKS).map((name) => [name, 0]));
            let picked = 0;
            for (let i = 0; i < DRAWS; i++) {
                const task = newTask({ subject, grade, random, closed: [], only: { subject, kind }, shown: () => true });
                if (!task?.choices || task.entry || task.choices.length < 3) continue;
                picked++;
                for (const [name, choose] of Object.entries(TRICKS)) { // who finds nothing with a trick guesses
                    const one = choose(task.choices, task.question);
                    right[name] += one === null ? 1 / task.choices.length : one === task.answer ? 1 : 0;
                }
            }
            if (picked >= LEAST) for (const [name, times] of Object.entries(right)) if (times / picked >= MOST) found.push(`${subject} ${grade} ${kind}: ${name} is right in ${Math.round((100 * times) / picked)} of 100`);
        }
        assert.deepEqual(found, []);
    });
}

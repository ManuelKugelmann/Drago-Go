// The gates of Funkenfluss and Drachenflug carry numbers the games make themselves wherever a sum is typed on a sheet: no trick finds the right one among them.
// (The answers a task brings along are looked at in guessing.test.mjs; who always takes the smallest or the largest snowball: games-double.test.mjs; the gate that is no sum: games-ember.test.mjs.)
import test from 'node:test';
import assert from 'node:assert/strict';
import { MATHS_BY_GRADE } from '../src/data/curriculum.js';
import { newTask } from '../src/tasks/tasks.js';
import { nearMisses } from '../src/games/ember/rules.js';
import { wrongNumbers } from '../src/games/race/rules.js';
import { numbersIn, othersInQuestion } from '../src/games/in-question.js';
import { seeded } from './seeded.mjs';

const DRAWS = 800, LEAST = 60, MOST = 0.7; // draws of a kind: many, so that chance moves no share by more than a few of 100 (the highest lie at 60 to 64: the smallest where the answer is often 0, the last number of "x² − 9x" for its largest zero); fewer typed ones among them say nothing; so often a trick may be right, as in guessing.test.mjs
const ranked = (place) => (numbers) => [...numbers].sort((a, b) => a - b).at(place);
const inQuestion = (last) => (numbers, question) => { const there = numbersIn(question).filter((each) => numbers.includes(each)); return there.length ? there.at(last ? -1 : 0) : null; };
const TRICKS = { 'the smallest': ranked(0), 'the one in the middle': ranked(1), 'the largest': ranked(-1), 'the first in the question': inQuestion(false), 'the last in the question': inQuestion(true) };
const GAMES = {
    Funkenfluss: (task, random) => nearMisses(task.question, task.answer, random, 2).map(Number),
    Drachenflug: (task, random) => wrongNumbers(random, task.question, Number(task.answer), 2),
};

for (const [game, wrongFor] of Object.entries(GAMES)) {
    test(`${game}: among the numbers it puts beside a typed answer no trick finds the right one`, () => {
        const found = [];
        for (let grade = 1; grade <= 13; grade++) for (const kind of Object.keys(MATHS_BY_GRADE.findLast(({ from }) => from <= grade)?.kinds ?? {})) {
            const random = seeded(grade * 31 + kind.length), right = Object.fromEntries(Object.keys(TRICKS).map((name) => [name, 0]));
            let typed = 0;
            for (let i = 0; i < DRAWS; i++) {
                const task = newTask({ subject: 'math', grade, random, closed: [], only: { subject: 'math', kind } }), answer = Number(task?.answer);
                if (task?.input !== 'number' || !Number.isInteger(answer)) continue;
                const numbers = [answer, ...wrongFor(task, random)];
                assert.equal(new Set(numbers).size, 3, `${task.question}: ${numbers}`);
                typed++;
                for (const [name, choose] of Object.entries(TRICKS)) { // who finds nothing with a trick guesses
                    const one = choose(numbers, task.question);
                    right[name] += one === null ? 1 / 3 : one === answer ? 1 : 0;
                }
            }
            if (typed >= LEAST) for (const [name, times] of Object.entries(right)) if (times / typed >= MOST) found.push(`class ${grade} ${kind}: ${name} is right in ${Math.round((100 * times) / typed)} of 100`);
        }
        assert.deepEqual(found, []);
    });
}

test('where the answer can be read in the question, its other numbers are found; parts of a decimal and of a large number are none', () => {
    assert.deepEqual(othersInQuestion('f(x) = 18 + 4 : x;  Grenzwert für x → +∞', 18), [4]);
    assert.deepEqual(othersInQuestion('f(x) = 6 · 0,7ˣ + 18;  Grenzwert für x → +∞', 18), [6]);
    assert.deepEqual(othersInQuestion('4 · 6', 24), [], 'the answer is not in it');
    assert.deepEqual(othersInQuestion('21 + 0', 21), [0]);
    assert.deepEqual(othersInQuestion('12\u202f000 + 0 + 12', 12000), [0, 12]);
    assert.deepEqual(othersInQuestion('5 + 5 − 5', 5), []);
    assert.deepEqual(othersInQuestion('f(x) = x² − 9x;  größte Nullstelle', 9), [2], 'a raised number is read, too');
    assert.deepEqual(numbersIn('10⁶ · 10¹² = 10 hoch ?'), [10, 6, 12]);
});

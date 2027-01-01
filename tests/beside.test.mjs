import test from 'node:test';
import assert from 'node:assert/strict';
import { beside } from '../src/tasks/beside.js';
import { entryOf, numbersIn, valueOf } from '../src/tasks/entry.js';
import { seeded } from './seeded.mjs';

const GAP = '\u00a0', DRAWS = 600;
const draw = (answer, wrong, question = '? = ?') => {
    const random = seeded(7), task = { input: 'choice', question, answer, choices: [answer, ...wrong] }, entry = entryOf(task);
    return Array.from({ length: DRAWS }, () => beside(random, task, entry));
};

test('the right number is the smallest, the middle one and the largest about equally often', () => {
    for (const [answer, wrong] of [['470', ['460', '480']], [`1${GAP}200 g`, [`120 g`, `12${GAP}000 g`]], ['12,5', ['12,6', '12,7']], ['−3', ['3', '−5']], [`2,50${GAP}€`, [`2,60${GAP}€`, `3,50${GAP}€`]]]) {
        const places = [0, 0, 0];
        for (const choices of draw(answer, wrong)) {
            assert.equal(new Set(choices).size, 3, choices.join(' | '));
            assert.ok(choices.includes(answer));
            for (const one of choices) assert.equal(numbersIn(one).between.join('#'), numbersIn(answer).between.join('#'), one); // the same unit, nothing else
            places[choices.map((one) => valueOf(numbersIn(one).numbers[0])).sort((a, b) => a - b).indexOf(valueOf(numbersIn(answer).numbers[0]))]++;
        }
        for (const often of places) assert.ok(Math.abs(often / DRAWS - 1 / 3) < 0.07, `${answer}: ${places}`);
    }
});

test('two numbers in one answer: either of them wrong, or both; a fraction of the same value is no wrong answer', () => {
    const worth = (text) => text.split('/').reduce((top, bottom) => top / bottom);
    for (const [answer, wrong] of [['1/2', ['2/2', '1/4']], ['2/5', ['2/10', '3/5']]]) for (const choices of draw(answer, wrong)) assert.equal(new Set(choices.map(worth)).size, 3, choices.join(' | '));
    const most = draw('4 Rest 2', ['4 Rest 1', '5 Rest 2']).filter((choices) => choices.every((one) => one.startsWith('4') || one.endsWith('2'))).length / DRAWS; // the right one shares a number with both
    assert.ok(Math.abs(most - 1 / 3) < 0.07, `${most}`);
});

test('two whole numbers beside each other stay beside each other', () => {
    for (const choices of draw('5 und 6', ['4 und 5', '6 und 7'], 'Zwischen welchen Zahlen liegt √31?')) assert.ok(choices.every((one) => one.split(' und ').reduce((a, b) => b - a) === 1), choices.join(' | '));
});

test('nothing is offered that cannot be: no minus where there was none, no 75 minutes beside hours, not 130 %', () => {
    for (const choices of draw(`1 h 50 min`, ['1 h 55 min', '1 h 58 min'])) for (const one of choices) assert.ok(valueOf(numbersIn(one).numbers[1]) < 60, one);
    for (const choices of draw('90 %', ['60 %', '95 %'])) for (const one of choices) assert.ok(valueOf(numbersIn(one).numbers[0]) <= 100, one);
    for (const choices of draw('2', ['3', '4'])) for (const one of choices) assert.ok(valueOf(one) > 0, one);
});

test('what cannot be told of numbers stays as it is', () => {
    const random = seeded(1), task = { answer: '101', choices: ['101', '110', '111'], question: '?' };
    assert.deepEqual(beside(random, task, { between: ['', ''], numbers: ['101'], bits: true }), task.choices);
});

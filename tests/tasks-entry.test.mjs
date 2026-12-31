// How the answer to a maths task is typed (src/tasks/entry.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { afterKey, afterPress, blank, entryOf, fits, keyOf, shownNumber } from '../src/tasks/entry.js';
import { mathsTask } from '../src/tasks/maths.js';
import { MATHS, topicsOf } from '../src/tasks/topics.js';
import { check } from '../src/tasks/tasks.js';
import { seeded } from './seeded.mjs';

/** What a child does to write a number: its keys one after the other, the minus last. */
const write = (number) => {
    const plain = number.replace(/\u00a0/g, '');
    return [...plain.replace('−', ''), ...(plain.startsWith('−') ? ['−'] : [])].reduce(afterKey, '');
};
const NUMBERS = /−?\d{1,3}(?:\u00a0\d{3})+(?!\d)|−?\d+(?:,\d+)?/g;

test('in every grade, also with topics closed, the right answer can be typed with the keys that are there, and no wrong one counts', () => {
    for (let grade = 1; grade <= 13; grade++) {
        const random = seeded(grade * 31), closed = topicsOf(MATHS, grade).map(({ id }) => id);
        for (let i = 0; i < 1500; i++) {
            const task = mathsTask(grade, random, i % 3 ? [] : i % 2 ? closed : closed.slice(0, 1)), { entry } = task;
            if (!entry) { assert.equal(task.input, 'choice', task.question); continue; }
            const told = `${grade}: ${task.question} ${task.answer}`, typed = entry.numbers.map(write);
            assert.ok(check(task, typed), told);
            assert.ok(entry.numbers.every((number) => !/[−,]/.test(number) || [...number].every((sign) => !/[−,]/.test(sign) || entry.signs.includes(sign))), told);
            assert.equal(entry.between.length, entry.numbers.length + 1, told);
            assert.ok(entry.numbers.length === 1 || !entry.signs.length, `${told}: two numbers and a sign have no room`);
            for (const choice of task.choices ?? []) {
                if (choice !== task.answer) assert.ok(!check(task, choice.match(NUMBERS).map(write)), `${told}: ${choice} counts`);
            }
        }
    }
});

const RESTS = { input: 'choice', question: '44 : 7 = ?', answer: '6 Rest 2', choices: ['6 Rest 2', '7 Rest 2', '6 Rest 3'] };
test('a division with a remainder has two numbers with "Rest" between them, and both count', () => {
    const task = { ...RESTS, entry: entryOf(RESTS) };
    assert.deepEqual(task.entry, { between: ['', ' Rest ', ''], numbers: ['6', '2'], signs: [] });
    assert.ok(fits(task, ['6', '2']));
    assert.ok(!fits(task, ['6', '3']) && !fits(task, ['2', '6']) && !fits(task, ['6', '']));
});

test('a fraction counts by its value, unless it is to be shortened', () => {
    const sum = { input: 'choice', question: '1/4 + 1/4 = ?', answer: '1/2', choices: ['1/2', '1/4', '2/8'] }, short = { ...sum, question: 'Kürze 2/4 so weit wie möglich.' };
    assert.ok(fits({ ...sum, entry: entryOf(sum) }, ['2', '4']));
    assert.ok(!fits({ ...sum, entry: entryOf(sum) }, ['1', '0']));
    assert.ok(!fits({ ...short, entry: entryOf(short) }, ['2', '4']));
});

test('two numbers with "und" between them count in either order, a remainder does not', () => {
    const root = { input: 'choice', question: 'Zwischen welchen Zahlen liegt √50?', answer: '7 und 8', choices: ['7 und 8', '6 und 7', '8 und 9'] }, rest = { ...root, question: '23 : 5 = ?', answer: '4 Rest 3', choices: ['4 Rest 3', '3 Rest 4', '5 Rest 3'] };
    const typed = (task, ...texts) => fits({ ...task, entry: entryOf(task) }, texts);
    assert.ok(typed(root, '7', '8') && typed(root, '8', '7') && !typed(root, '7', '7') && !typed(root, '6', '7'));
    assert.ok(typed(rest, '4', '3') && !typed(rest, '3', '4'));
});

test('what lies there to pick, what nobody knows exactly, and words are picked', () => {
    const pick = (question, answer, ...others) => entryOf({ input: 'choice', question, answer, choices: [answer, ...others] });
    assert.equal(pick('Welche Münze gibt es nicht?', '3 €', '2 €', '5 €'), null);
    assert.equal(pick('Wie schwer ist ein Kind in der 3. Klasse ungefähr?', '30 kg', '3 kg', '300 kg'), null);
    assert.equal(pick('Welche Form hat ein Ball?', 'Kugel', 'Kegel', 'Zylinder'), null);
    assert.equal(pick('(x + 9)² = ?', 'x² + 18x + 81', 'x² + 9x + 81', 'x² + 81'), null);
});

test('keys write a number: one comma, a minus that turns the sign, no leading noughts, an end', () => {
    const keys = (...all) => all.reduce(afterKey, '');
    assert.equal(keys('0', '7'), '7');
    assert.equal(keys(',', '5', ',', '2'), '0,52');
    assert.equal(keys('5', '−'), '−5');
    assert.equal(keys('−', '5', '−'), '5');
    assert.equal(keys('1', '2', 'back'), '1');
    assert.equal(keys(...'1234567891234'), '123456789');
    assert.equal(shownNumber('370000'), '370\u00a0000');
    assert.equal(shownNumber('−1050'), '−1\u00a0050');
    assert.equal(shownNumber('10011', { bits: true }), '10011', 'no thousands');
});

test('two numbers are written one after the other: "ok" goes to the one that is missing, "back" from an empty one to the one before it', () => {
    const entry = entryOf(RESTS), after = (...keys) => keys.reduce((written, key) => afterPress(entry, written, key), blank(entry));
    assert.equal(after('ok', '−', ',').texts.join('|'), '|', 'nothing written, and signs that this answer does not take');
    assert.deepEqual(after('6', 'ok'), { texts: ['6', ''], at: 1 });
    assert.deepEqual(after('6', 'ok', '2', 'ok'), { texts: ['6', '2'], at: 1, ready: true });
    assert.deepEqual(after('6', 'ok', 'back'), { texts: ['', ''], at: 0 });
    assert.deepEqual(['7', '-', '.', 'Enter', 'Backspace', 'x'].map(keyOf), ['7', '−', ',', 'ok', 'back', null]);
});

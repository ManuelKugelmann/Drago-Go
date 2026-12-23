// Money, lengths, time, weights, litres, shapes and word problems: every answer is worked out a second time.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MATHS_BY_GRADE } from '../src/data/curriculum.js';
import { KNOWN, STORIES } from '../src/data/tasks/maths-1-4.js';
import * as quantities from '../src/tasks/maths-quantities.js';
import { taskKey } from '../src/tasks/tasks.js';
import { assertQuantity, isQuantity, measure } from './quantities.mjs';
import { seeded } from './seeded.mjs';

const LONGEST_QUESTION = 70, LONGEST_ANSWER = 15; // what a gate in Funkenfluss has room for
const rows = MATHS_BY_GRADE.filter((row) => row.from >= 2 && row.from <= 4);
const asked = rows.flatMap((row) => Object.keys(quantities).filter((kind) => kind in row.kinds).map((kind) => ({ kind, row })));
const draws = ({ kind, row }, count = 4000) => { const random = seeded(row.from * 31 + kind.length); return Array.from({ length: count }, () => quantities[kind](random, row)); };

test('quantities: exactly one of three different answers is right, and all of it fits a phone', () => {
    assert.equal(new Set(asked.map(({ kind }) => kind)).size, Object.keys(quantities).length, 'every kind is asked in some grade');
    for (const each of asked) for (const task of draws(each)) {
        const text = `${each.kind} ${each.row.from}: ${task.question} [${task.choices}]`;
        assert.ok(isQuantity(task), text);
        assertQuantity(task);
        assert.equal(new Set(task.choices).size, 3, text);
        assert.ok(task.question.length <= LONGEST_QUESTION && task.choices.every((choice) => choice.length <= LONGEST_ANSWER), text);
        assert.doesNotMatch(task.question + task.choices, /undefined|NaN|[{}]|-\d/, text);
        assert.doesNotMatch(task.question + task.choices, /\d [a-z€]/i, `${text}: number and unit may part at the end of a line`);
    }
});

test('quantities: grade 2 has no weights, litres, commas or converting; the comma and small units come in grade 3', () => {
    const texts = (grade) => asked.filter(({ row }) => row.from === grade).flatMap((each) => draws(each, 1500)).map((task) => [task.question, ...task.choices].join(' '));
    for (const text of texts(2)) assert.doesNotMatch(text, /\d,\d|\d\u00a0(kg|g|l|ml|km|mm|s)\b/, text);
    for (const unit of ['kg', 'g', 'l', 'ml', 'km', 'mm', 's']) assert.ok(texts(3).some((text) => new RegExp(`\\d\\u00a0${unit}\\b`).test(text)), unit);
    assert.ok(texts(3).some((text) => /\d,\d\d\u00a0€/.test(text)));
    assert.ok(!texts(3).some((text) => /[½¼¾]/.test(text)) && texts(4).some((text) => /[½¼¾]/.test(text)));
});

test('quantities: there are enough different ones in every kind', () => {
    const floors = { shapes: 11, weights: 30, litres: 30, everydayFractions: 40, timeSpans: 40, money: 40, lengths: 60, stories: 150 };
    for (const each of asked) {
        const different = new Set(draws(each).map(taskKey)).size;
        assert.ok(different >= floors[each.kind], `${each.kind} ${each.row.from}: ${different}`);
    }
});

test('what one knows by heart: three different answers, the wrong ones far off', () => {
    for (const { text, forms } of Object.values(KNOWN).flat()) {
        assert.ok(forms.length === 3 && new Set(forms).size === 3 && text.endsWith('?'), text);
        const [right, ...wrong] = forms.map(measure);
        if (right && text.includes('ungefähr')) for (const each of wrong) assert.ok(each.kind === right.kind && Math.max(each.size / right.size, right.size / each.size) >= 5, text);
    }
});

test('word problems: whole results that a child can work out in its grade', () => {
    for (const { from, to, text } of STORIES) assert.ok(from >= 2 && (to ?? 4) >= from && text.endsWith('?'), text);
    for (const row of rows) {
        for (const task of draws({ kind: 'stories', row })) {
            const numbers = [...task.question.replace(/\u00a0/g, '').matchAll(/\d+/g), ...task.answer.replace(/\u00a0/g, '').matchAll(/^\d+/g)].map(Number);
            assert.ok(Math.max(...numbers) <= (row.from === 2 ? 100 : 1000), task.question);
            assert.ok(numbers.at(-1) >= 2, task.question);
            assert.equal(task.choices.length, 3, task.question);
            assert.ok(!task.choices.some((choice) => /^1\u00a0\p{L}{3}/u.test(choice)), `${task.question} ${task.choices.join(' | ')}`);
        }
    }
});

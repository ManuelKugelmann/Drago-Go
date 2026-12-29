// The drawings beside an explanation: each shows the numbers of its task, in the same steps as the words, and stands within its paper.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { drawnFigure } from '../src/tasks/figure-drawing.js';
import { divideFigure, minusFigure, pairFigure, plusFigure, restFigure, signsFigure, stopsOf, timesFigure } from '../src/tasks/figures.js';
import { newTask } from '../src/tasks/tasks.js';
import { seeded } from './seeded.mjs';

const total = (list) => list.reduce((sum, one) => sum + one, 0);
const numbersIn = (text) => [...text.replaceAll('−', '-').matchAll(/(?<![\d)] )-?\d+|\d+/g)].map(([number]) => Number(number));

/** What a figure says about its sum: the number it leads to, or how many dots there are of each kind. */
function countsOf({ kind, there, more = 0, off = 0, half, of, groups, rest = 0, from, jumps }) {
    if (kind === 'field') return { all: there + more, left: there - off, more };
    if (kind === 'line') return { start: from, end: from + total(jumps), way: Math.abs(total(jumps)) };
    return { dots: total(groups) * of + rest, kept: (total(groups) - (off || half ? groups.at(-1) : 0)) * of, rows: total(groups), rest };
}

test('plus, minus and pairs: the figure starts and ends where the sum does', () => {
    for (let a = 1; a <= 130; a++) for (let b = 1; b <= 130; b++) {
        const plus = countsOf(plusFigure(a, b));
        assert.equal(plus.all ?? plus.end, a + b, `${a} + ${b}`);
        assert.ok(plus.all ? plus.more === Math.min(a, b) : plus.start === Math.max(a, b), `${a} + ${b}`);
        if (b < a) { const { kind, ...rest } = minusFigure(a, b), told = countsOf({ kind, ...rest }); assert.ok(kind === 'field' ? (rest.off ? told.left === a - b && rest.off === b : told.more === a - b && told.all === a) : told.start === a ? told.end === a - b : told.start === b && told.end === a, `${a} − ${b}`); }
    }
    for (const to of [10, 20, 100]) for (let there = 1; there < to; there++) { const told = countsOf(pairFigure(there, to)); assert.ok((told.all ?? told.end) === to && (told.more ?? told.way) === to - there, `${there} + ? = ${to}`); }
    assert.equal(plusFigure(7, 0), null);
});

test('times and dividing: as many dots as the product', () => {
    for (let a = 1; a <= 10; a++) for (let b = 1; b <= 10; b++) {
        assert.equal(countsOf(timesFigure(a, b)).kept, a * b, `${a} · ${b}`);
        const { dots, rows } = countsOf(divideFigure(a * b, b));
        assert.deepEqual([dots, rows], [a * b, a], `${a * b} : ${b}`);
        for (let rest = 1; rest < b && a < 10; rest++) assert.deepEqual(countsOf(restFigure(a * b + rest, b)), { dots: a * b + rest, kept: a * b, rows: a, rest });
    }
    assert.equal(timesFigure(12, 7), null, 'only the small table is drawn');
});

test('across zero: one jump, and zero where it is passed', () => {
    for (let a = -20; a <= 20; a++) for (let b = -20; b <= 20; b++) for (const adding of [true, false]) {
        const figure = signsFigure(a, b, adding), end = adding ? a + b : a - b;
        if (!b) { assert.equal(figure, null); continue; }
        assert.equal(countsOf(figure).end, end);
        assert.equal(figure.zero, a * end < 0);
    }
});

test('in the tasks: every number of the figure stands in the sum or in its explanation, and all of it on the paper', () => {
    const seen = new Set();
    for (const grade of [1, 2, 3, 4, 5, 7]) {
        const random = seeded(grade * 7);
        for (let n = 0; n < 1500; n++) {
            const task = newTask({ subject: 'math', grade, random });
            if (!task.figure) continue;
            const { figure } = task, said = numbersIn(`${task.question} ${task.answer} ${task.why}`.replaceAll('\u00a0', ' ').replace(/(\d) (?=\d{3})/g, '$1').replaceAll('.', ' ')), name = `${task.question} ${task.why}`;
            seen.add(figure.kind);
            if (figure.kind === 'line') for (const stop of stopsOf(figure)) assert.ok(said.includes(stop) || said.includes(-stop), `${stop} in ${name}`);
            if (figure.kind === 'rows') assert.ok(said.includes(figure.of), `${figure.of} in ${said}: ${name}`);
            const svg = drawnFigure(figure), [wide, high] = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/).slice(1).map(Number);
            assert.ok(high <= 100 && wide <= 240 && !/NaN|undefined|null/.test(svg), svg.slice(0, 200));
            const words = [...svg.matchAll(/<text x="([-\d.]+)" y="([-\d.]+)"(?: class="([\w-]+)")?>([^<]+)</g)].map(([, x, y, kind, text]) => { const long = text.length * 7.6; return { left: Number(x) - (kind === 'side' ? 0 : long / 2), right: Number(x) + (kind === 'side' ? long : long / 2), y: Number(y), text }; });
            for (const [index, one] of words.entries()) {
                assert.ok(one.left >= -6 && one.right <= wide + 10 && one.y > 9 && one.y <= high, `${one.text} of ${name} leaves the paper`);
                for (const other of words.slice(index + 1)) assert.ok(Math.abs(one.y - other.y) >= 13 || one.right < other.left || other.right < one.left, `${one.text} and ${other.text} touch: ${name}`);
            }
            for (const [, x, y, r] of svg.matchAll(/cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)"/g)) assert.ok(x - r >= 0 && Number(x) + Number(r) <= wide && y - r >= 0 && Number(y) + Number(r) <= high, name);
        }
    }
    assert.deepEqual([...seen].sort(), ['field', 'line', 'rows']);
});

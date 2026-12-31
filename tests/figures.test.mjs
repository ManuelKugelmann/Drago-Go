// The drawings beside an explanation: each shows the numbers of its task, in the same steps as the words, and stands within its paper.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { drawnFigure as drawn } from '../src/tasks/figure-drawing.js';
import { divideFigure, hintOf, minusFigure, pairFigure, plusFigure, restFigure, signsFigure, stopsOf, timesFigure } from '../src/tasks/figures.js';
import { MATHS_GENERATORS } from '../src/tasks/maths.js';
import { cornersFigure, cornersOf } from '../src/tasks/shape-figures.js';
import { newTask } from '../src/tasks/tasks.js';
import { seeded } from './seeded.mjs';

/** The drawing with its words as they are read: without marks inside of them, and '<' as one letter. */
const drawnFigure = (figure) => drawn(figure).replace(/<\/?tspan[^>]*>/g, '').replace(/&[lg]t;/g, '≶');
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

/** Nothing stands outside of the drawing, and no words lie over each other. */
function onPaper(figure, name) {
    const svg = drawnFigure(figure), [wide, high] = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/).slice(1).map(Number);
    assert.ok(high <= 112 && wide <= 246 && !/NaN|undefined|null/.test(svg), svg.slice(0, 200));
    const words = [...svg.matchAll(/<text x="([-\d.]+)" y="([-\d.]+)"(?: class="([\w -]+)")?>([^<]+)</g)].map(([, x, y, kind = '', text]) => { const long = text.length * 7.4, before = /side/.test(kind) ? 0 : /end/.test(kind) ? long : long / 2; return { left: Number(x) - before, right: Number(x) - before + long, y: Number(y), text, small: /carried/.test(kind) }; });
    for (const [index, one] of words.entries()) {
        assert.ok(one.left >= -6 && one.right <= wide + 10 && one.y > 9 && one.y <= high, `${one.text} of ${name} leaves the paper`);
        for (const other of words.slice(index + 1)) assert.ok(Math.abs(one.y - other.y) >= (one.small || other.small ? 7.5 : 13) || one.right < other.left || other.right < one.left, `${one.text} and ${other.text} touch: ${name}`);
    }
    for (const [, x, y, r] of svg.matchAll(/cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)"/g)) assert.ok(x - r >= 0 && Number(x) + Number(r) <= wide && y - r >= 0 && Number(y) + Number(r) <= high, name);
}

test('in the tasks: every number of the figure stands in the sum or in its explanation, and all of it on the paper', () => {
    const seen = new Set();
    for (const grade of [1, 2, 3, 4, 5, 7]) {
        const random = seeded(grade * 7);
        for (let n = 0; n < 1500; n++) {
            const task = newTask({ subject: 'math', grade, random });
            if (!task.figure) continue;
            const { figure } = task, said = numbersIn(`${task.question} | ${task.answer} | ${task.why}`.replaceAll('\u00a0', ' ').replace(/(\d)\s(?=\d{3})/g, '$1').replaceAll('.', ' ')), name = `${task.question} ${task.why}`;
            seen.add(figure.kind);
            if (figure.kind === 'line') for (const stop of stopsOf(figure)) assert.ok(figure.clock ? stop % 60 === 0 || (said.includes(stop % 60) && said.includes(Math.floor(stop / 60))) : said.includes(stop) || said.includes(-stop) || task.question.includes('Uhr'), `${stop} in ${name}`);
            if (figure.kind === 'rows' && !figure.says[0].includes('Zehner')) assert.ok(said.includes(figure.of), `${figure.of} in ${said}: ${name}`);
            onPaper(figure, name);

        }
    }
    for (const kind of ['field', 'line', 'rows', 'flat']) assert.ok(seen.has(kind), kind);
});

test('shapes, angles and per cent: every number written at them stands in the task, and all of it on the paper', () => {
    const seen = new Set(), random = seeded(11);
    for (const [kind, draw] of Object.entries(MATHS_GENERATORS)) for (let n = 0; n < 400; n++) {
        const task = draw(random, { from: 9, max: 1000 });
        if (!task.figure || ['field', 'line', 'rows'].includes(task.figure.kind)) continue;
        if (task.figure.kind === 'written') { onPaper(task.figure, `${kind}: ${task.question}`); continue; } // digit by digit: tests/written.test.mjs
        const said = numbersIn(`${task.question} | ${task.answer} | ${task.why}`.replace(/(\d)\s(?=\d{3})/g, '$1')), name = `${kind}: ${task.question} ${task.why}`, svg = drawnFigure(task.figure);
        // what a line says itself (4 · 5 = 20), and the numbers on the way from one to the next
        const made = task.figure.kind === 'grow' ? [...task.figure.numbers, task.figure.by].flatMap((one) => numbersIn(one.replace(/\D/g, ''))) : task.figure.kind !== 'steps' ? [] : task.figure.rows.filter(([left]) => /^\d+ · \d+$/.test(left)).map(([left]) => left.split(' · ').reduce((a, b) => a * b, 1));
        seen.add(task.figure.kind);
        for (const [, words] of svg.matchAll(/<text[^>]*>([^<]+)</g)) for (const number of numbersIn(words.replace(/(\d)\s(?=\d{3})/g, '$1'))) assert.ok(said.includes(number) || number === 100 || (number === 1 && words === '1') || made.includes(number), `${words} in ${name}`);
        onPaper(task.figure, name);
    }
    assert.deepEqual([...seen].sort(), ['angle', 'box', 'circle', 'column', 'corners', 'cross', 'flat', 'graph', 'grow', 'kite', 'parts', 'pie', 'polygon', 'sides', 'solid', 'square', 'steps', 'strip', 'thales', 'tree', 'turn', 'twice']);
});

test('the angles of any quadrilateral and triangle that is asked are written side by side', () => {
    for (let a = 20; a <= 80; a += 5) for (let b = 20; b <= 80; b += 5) {
        onPaper(cornersFigure([a, b, 180 - a - b]), `${a}, ${b}`);
        for (let c = Math.max(60, 185 - a - b); c <= 120; c += 5) { const figure = cornersFigure([a, b, c, 360 - a - b - c]); if (figure) onPaper(figure, `${a}, ${b}, ${c}`); }
    }
});

test('a shape has the angles that are written into it', () => {
    const turn = ([x, y], [u, v]) => Math.atan2(v - y, u - x), seen = [0, 0];
    for (let a = 20; a <= 160; a += 5) for (let b = 20; b <= 160; b += 5) for (const angles of [[a, b, 180 - a - b], [a, b, 100, 260 - a - b], [a, b, 70, 290 - a - b]]) {
        if (angles.some((one) => one <= 0 || one >= 180)) continue;
        const points = cornersOf(angles), many = angles.length;
        seen[points ? 1 : 0] += 1;
        points?.forEach((corner, n) => {
            const between = ((turn(corner, points[(n + many - 1) % many]) - turn(corner, points[(n + 1) % many])) * 180) / Math.PI;
            assert.ok(Math.abs(((between % 360) + 360) % 360 - angles[n]) < 0.01, `${angles}: ${between} instead of ${angles[n]}`);
        });
    }
    assert.ok(seen[1] > seen[0] * 9, `${seen[0]} of ${seen[0] + seen[1]} cannot be drawn`);
});

test('fractions and graphs show what the task says', () => {
    const random = seeded(23), value = (curve, x) => curve.reduce((sum, one, power) => sum + one * x ** power, 0);
    for (let n = 0; n < 300; n++) {
        const sum = MATHS_GENERATORS.fractionSums(random), [row] = sum.figure.rows, [top, bottom] = numbersIn(sum.answer);
        assert.ok(row.of === bottom && row.first + (row.second ?? 0) - (row.gone ?? 0) === top, sum.question);
        const short = MATHS_GENERATORS.shortenFraction(random), parts = Math.max(...short.question.match(/\d+/g).map(Number)); // so many can no longer be told apart: no drawing then
        assert.equal(!short.figure, parts > 40, short.question);
        if (short.figure) assert.equal(short.figure.rows[0].first * short.figure.rows[1].of, short.figure.rows[1].first * short.figure.rows[0].of);
        const cross = MATHS_GENERATORS.lineCross(random), at = Number(cross.answer);
        assert.ok(cross.figure.point[0] === at && cross.figure.curves.every((curve) => Math.abs(value(curve, at) - cross.figure.point[1]) < 1e-9), cross.question);
        const slope = MATHS_GENERATORS.slope(random), [a, b] = slope.figure.legs;
        assert.ok((b[1] - a[1]) / (b[0] - a[0]) === Number(slope.answer) && [a, b].every(([x, y]) => Math.abs(value(slope.figure.curves[0], x) - y) < 1e-9), slope.question);
        const { question, figure: { from, to, curves: [curve], says } } = MATHS_GENERATORS.integral(random), [, low, high] = /^∫(.)(.)/.exec(question);
        assert.deepEqual([from, to, says.from, says.x], ['₀₁₂'.indexOf(low), '⁰¹²³⁴'.indexOf(high), from ? String(from) : undefined, String(to)], question);
        assert.ok(question.includes(`${curve.at(-1)}x`) && (question.includes(`+ ${curve[0]})`) || curve[0] === 0), question);
    }
});

test('as a help before the answer is known the drawing does not say it', () => {
    const random = seeded(5), seen = new Set();
    for (const [kind, draw] of Object.entries(MATHS_GENERATORS)) for (let n = 0; n < 400; n++) {
        const task = draw(random, n % 2 && ['placeValue', 'money', 'stories', 'riddle', 'neighbours'].includes(kind) ? { from: 2, max: 20 } : { from: 9, max: 1000 });
        if (!task.figure) continue;
        const svg = drawnFigure(hintOf(task.figure)), words = [...svg.matchAll(/<text[^>]*>([^<]+)</g)].map(([, one]) => one), known = numbersIn(task.question.replace(/[⁰¹²³⁴]/g, (small) => ` ${'⁰¹²³⁴'.indexOf(small)}`).replace(/[₀-₉]/g, (small) => '₀₁₂₃₄₅₆₇₈₉'.indexOf(small))), name = `${kind}: ${task.question} ${words.join(' / ')}`;
        for (const number of numbersIn(task.answer)) if (!known.includes(number) && kind !== 'logValue' && !task.question.endsWith('hoch ?')) assert.ok(!words.some((one) => one !== '100\u00a0%' && !/^(1|\d+x|: \d+)$/.test(one) && numbersIn(one).includes(number)), `${number} in ${name}`);
        if (words.some((one) => one.includes('?'))) seen.add(kind);
        onPaper(hintOf(task.figure), name);
    }
    for (const kind of ['plus', 'minus', 'numberPairs', 'times', 'divide', 'remainder', 'negativeSums', 'rectangles', 'areas', 'volumes', 'angles', 'mean', 'percent', 'percentTurned', 'pythagoras', 'everydayFractions', 'fractionSums', 'fractionTimes', 'shortenFraction', 'functionValue', 'quadraticValue', 'lineCross', 'slope', 'vertex', 'series', 'manyZeros', 'turning', 'integral', 'binomial', 'angleValue', 'stories', 'riddle', 'neighbours', 'equation', 'equationWithSigns', 'equationPair', 'fractionEquation', 'squareEquation', 'inequality', 'terms', 'ruleOfThree', 'decimalSums', 'decimalTimes', 'largeNumbers', 'timesTens', 'placeValue', 'money', 'laplace', 'power', 'growth', 'squareRoot', 'rootPower', 'stages', 'given', 'expand', 'derivative', 'tangent', 'chains', 'dotProduct']) assert.ok(seen.has(kind), `${kind} leaves nothing open`);
});

test('written down line by line: every line is true for the answer', () => {
    const random = seeded(31), number = (text) => Number(String(text).replaceAll('−', '-').replaceAll('\u00a0', '').replace(',', '.'));
    const value = (words, x) => Function('x', `return ${String(words).replace(/[{}]/g, '').replaceAll('−', '-').replaceAll('·', '*').replaceAll(':', '/').replace('²', '**2').replace(/(\d)x/g, '$1*x')}`)(x); // our own sums only
    for (const kind of ['equation', 'equationWithSigns', 'fractionEquation', 'squareEquation']) for (let n = 0; n < 200; n++) {
        const { question, answer, figure } = MATHS_GENERATORS[kind](random);
        for (const [left, right] of figure?.rows ?? []) assert.ok(Math.abs(value(left, number(answer)) - value(right, number(answer))) < 1e-9, `${left} = ${right} in ${question}`);
    }
    for (let n = 0; n < 300; n++) {
        const order = MATHS_GENERATORS.terms(random);
        for (const [, words] of order.figure.rows) assert.equal(value(words), number(order.answer), `${words} in ${order.question}`);
        const { figure: { numbers: [top, bottom], sign, result }, question } = MATHS_GENERATORS[n % 2 ? 'decimalSums' : 'largeNumbers'](random);
        assert.ok(Math.abs(number(top) + (sign === '+' ? 1 : -1) * number(bottom) - number(result)) < 1e-9 && new Set([top, bottom, result].map((one) => one.split(',')[1]?.length)).size === 1, question);
        const { figure: { rows }, answer } = MATHS_GENERATORS.ruleOfThree(random, { from: n % 2 ? 5 : 8 });
        assert.ok(rows[2][1] === answer && [rows[0][0], rows[2][0]].every((many) => many > 1), answer);
    }
});

test('again and again the same: every number is the one before times that, and there are as many steps as the task says', () => {
    const random = seeded(37), number = (text) => Number(text.replace(/\D/g, ''));
    for (const kind of ['power', 'logValue', 'growth']) for (let n = 0; n < 200; n++) {
        const { question, answer, figure } = MATHS_GENERATORS[kind](random);
        if (!figure) continue;
        const numbers = figure.numbers.map(number), [sign, by] = figure.by.split(' ');
        for (const [index, one] of numbers.slice(1).entries()) assert.equal(one, sign === ':' ? numbers[index] / by : numbers[index] * by, question);
        assert.equal(kind === 'logValue' && !question.includes('x') ? numbers.length - 1 : question.endsWith('hoch ?') ? numbers.length : numbers.at(-1), Number(answer), question);
    }
    for (let n = 0; n < 200; n++) {
        const { question, answer, figure } = MATHS_GENERATORS.stages(random), [a, b, c, d] = figure.says.flatMap((one) => one.split('/')).map(Number), [top, bottom] = answer.split('/');
        assert.equal(a * c * bottom, b * d * top, question);
    }
});

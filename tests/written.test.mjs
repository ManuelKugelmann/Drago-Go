// Written arithmetic: the sheets (src/tasks/written-sheets.js) are read digit by digit and reckoned again, and their answers are typed from the right.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { drawSheet } from '../src/tasks/sheet-drawing.js';
import { afterPress, blank, fits } from '../src/tasks/entry.js';
import { mathsTask } from '../src/tasks/maths.js';
import { carried, divideSheet, divided, gives, minusSheet, plusSheet, rowsSheet, timesSheet } from '../src/tasks/written-sheets.js';
import * as written from '../src/tasks/maths-written.js';
import { seeded } from './seeded.mjs';

/** What stands in a row, from left to right: "+417" */
const rowOf = ({ cells }, row) => cells.filter(([, at]) => Math.abs(at - row) < 0.01).sort((a, b) => a[0] - b[0]).map(([, , sign]) => sign).join('');
const rowsOf = (sheet) => [...new Set(sheet.cells.map(([, row]) => row))].sort((a, b) => a - b).map((row) => rowOf(sheet, row));

test('the forms every Bavarian school writes (ISB, "Verbindliche Verfahren und Endformen des schriftlichen Rechnens")', () => {
    const plus = plusSheet(268, 417);
    assert.deepEqual(rowsOf(plus), ['268', '+417', '685']);
    assert.deepEqual(plus.small.map(([column, , digit]) => [column, digit]), [[2, '1']], 'a small 1 at the tens');
    const minus = minusSheet(423, 237);
    assert.deepEqual(rowsOf(minus), ['423', '−237', '186']);
    assert.deepEqual(minus.strokes.map(([edge]) => edge).sort(), [2, 3], '4|2|3');
    const times = rowsSheet(364, 35);
    assert.deepEqual(rowsOf(times), ['364·35', '1092', '1820', '12740']);
    const ends = [1.3, 2.3, 3.6].map((row) => Math.max(...times.cells.filter(([, at]) => at === row).map(([column]) => column)));
    assert.deepEqual(ends, [4, 5, 5], 'a row ends under the digit it was made with');
    assert.deepEqual(rowsOf(divideSheet(3138, 6)), ['3138:6=523', '−30', '13', '−12', '18', '−18', '0']);
    const rest = divideSheet(537, 8);
    assert.deepEqual(rowsOf(rest), ['537:8=67R1', '−48', '57', '−56', '1']);
    assert.deepEqual(rest.strokes.map(([edge]) => edge), [2], '5|37');
});

test('one after the other: a sheet that is not done yet says no more than what was reckoned', () => {
    assert.deepEqual(rowsOf(plusSheet(268, 417, 0)), ['268', '+417']);
    assert.deepEqual([rowsOf(plusSheet(268, 417, 1)).at(-1), plusSheet(268, 417, 1).small.length, plusSheet(268, 417, 0).small.length], ['5', 1, 0]);
    assert.deepEqual([minusSheet(345, 158, 0, 1).strokes.length, minusSheet(345, 158, 1, 2).strokes.length, rowsOf(minusSheet(345, 158, 1)).at(-1)], [1, 2, '7']);
    assert.deepEqual([0, 1, 2, 3, 4, 5, 6].map((many) => rowsOf(divideSheet(522, 6, many)).length), [1, 1, 2, 3, 3, 4, 5]);
    assert.equal(rowsOf(divideSheet(537, 8, 5))[0], '537:8=67', 'the rest is said last');
    for (const sheet of [plusSheet(268, 417), minusSheet(423, 237), timesSheet(364, 5), rowsSheet(64, 35), divideSheet(522, 6)]) assert.equal(sheet.here, null, 'nothing left to write');
    assert.deepEqual(plusSheet(268, 417, 1).here, [2, 2.72]);
});

test('every sum: right, with something to carry, and every digit has a place of its own', () => {
    for (const [kind, draw] of Object.entries(written)) for (const from of [3, 4, 5]) {
        const random = seeded(from * 13);
        for (let n = 0; n < 400; n++) {
            const { question, answer, figure, seen, places, why } = draw(random, { from }), [a, b] = question.replace(/\u00a0/g, '').match(/\d+/g).map(Number), told = `${question} ${answer} ${why}`;
            const right = { writtenPlus: a + b, writtenMinus: a - b, writtenTimes: a * b, writtenDivide: Math.floor(a / b) }[kind], [said, rest = 0] = answer.split(' Rest ').map(Number);
            assert.equal(said, right, told);
            if (kind === 'writtenDivide') { assert.equal(rest, a % b, told); assert.ok(b <= 10 && !places, told); } else assert.ok(answer.length <= places && !rest, told);
            if (kind === 'writtenPlus') assert.ok([1, 2, 3, 4].some((place) => carried(a, b, place)), told);
            if (kind === 'writtenMinus') assert.ok([1, 2, 3, 4].some((place) => gives(a, b, place)), told);
            for (const sheet of [figure, seen, seen?.begun, seen?.done].filter(Boolean)) {
                assert.equal(new Set(sheet.cells.map(([column, row]) => `${column} ${row}`)).size, sheet.cells.length, told);
                assert.ok(sheet.cells.every(([column, row]) => column >= 0 && column < sheet.columns && row <= sheet.rows), told);
                assert.ok(!/NaN|undefined/.test(drawSheet(sheet)[2]), told);
            }
            if (seen) assert.deepEqual([rowsOf(seen.done).at(-1), rowsOf(seen.begun).at(-1)], [answer, answer.at(-1)], told);
            if (kind !== 'writtenDivide') for (const [, sum, result] of why.matchAll(/([\d +−·]+) = (\d+)/g)) assert.equal(Function(`return ${sum.replaceAll('−', '-').replaceAll('·', '*')}`)(), Number(result), told);
        }
    }
});

test('dividing step by step comes to the same', () => {
    for (let all = 100; all < 1000; all += 7) for (let by = 2; by <= 10; by++) {
        const steps = divided(all, by);
        assert.equal(Number(steps.map(({ times }) => times).join('')), Math.floor(all / by));
        assert.equal(steps.at(-1).left, all % by);
        assert.ok(steps.every(({ left, times }) => left < by && times < 10));
    }
});

test('the ones are written first, as on paper: every digit comes in front, "back" takes the last one away again, and noughts stay', () => {
    const entry = { between: ['', ''], numbers: ['1820'], signs: [], places: 4 }, after = (...keys) => keys.reduce((now, key) => afterPress(entry, now, key), blank(entry));
    assert.deepEqual(after('0', '2', '8', '1').texts, ['1820']);
    assert.deepEqual(after('0', '2', '9', 'back').texts, ['20']);
    assert.deepEqual(after('0', '2', '8', '1', '5').texts, ['1820'], 'no more than there is room for');
    assert.ok(fits({ question: '364 · 5', entry }, after('0', '2', '8', '1', 'ok').texts));
    assert.ok(fits({ question: '', entry: { ...entry, numbers: ['86'] } }, ['0086']), 'a nought in front changes nothing');
});

test('they are asked where one can write, never at a gate or on a stone', () => {
    const random = seeded(5), kinds = Object.keys(written).map((kind) => `math:${kind}`);
    for (const grade of [3, 4, 5]) {
        assert.ok(Array.from({ length: 1500 }, () => mathsTask(grade, random)).every(({ chapter }) => !kinds.includes(chapter)));
        const seen = new Set(Array.from({ length: 1500 }, () => mathsTask(grade, random, undefined, null, () => true).chapter));
        assert.deepEqual(kinds.filter((kind) => seen.has(kind)), grade > 3 ? kinds : kinds.filter((kind) => /Plus|Minus/.test(kind)));
    }
});

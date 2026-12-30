import assert from 'node:assert/strict';
import test from 'node:test';
import { MOST_LAID } from '../src/data/cooking.js';
import { GOODS, STALLS, WEIGHED } from '../src/data/market.js';
import { OLDER as SUMS } from '../src/data/olderSums.js';
import { SCALE_SUMS } from '../src/data/scaleSums.js';
import { PLATE_SUMS, TIMETABLE_SUMS } from '../src/data/tableSums.js';
import { plateOf } from '../src/errand/list.js';
import { chapterOf } from '../src/tasks/chapters.js';
import { newestSum, numbersOf, say } from '../src/tasks/drawn.js';
import { euros } from '../src/tasks/money.js';
import { seeded } from './seeded.mjs';

const OLDER = { ...SUMS, scales: SCALE_SUMS, time: TIMETABLE_SUMS, plate: PLATE_SUMS }, train = (seed) => ({ leaves: '10:15 Uhr', ride: 40 + 5 * (seed % 10) }), plate = (seed) => plateOf({ good: STALLS.fruit.goods[seed % STALLS.fruit.goods.length], eaters: Array(2 + (seed % 3)).fill('a'), each: 2 + (seed % 2) });
const goodsFor = (place, needs) => (place === 'scales' ? Object.values(WEIGHED).filter((good) => !needs || good[needs]) : TRADED);
const LAID = ['well', 'fire', 'water'], open = () => true, TRADED = [...STALLS.supplies.goods, ...STALLS.fruit.goods].map((id) => GOODS[id]);
/** Every row, for so many beds or guests, drawn some hundred times. */
const each = (check) => Object.entries(OLDER).forEach(([place, rows]) => rows.forEach((row, i) => { for (const many of LAID.includes(place) ? [1, 2, 3, 4, 5, 6] : [1]) for (let seed = 1; seed <= 120; seed++) {
    if (place === 'water' && many > 4) continue; // no more than four sit at the table
    const numbers = numbersOf(row, seeded(seed * 37 + i), { beds: many, guests: many, good: goodsFor(place, row.needs)[seed % goodsFor(place, row.needs).length], ...(place === 'time' && train(seed)), ...(place === 'plate' && plate(seed)) });
    if (!numbers && (place === 'plate' || (place === 'time' && seed % 10 % 2))) continue; // then the caller asks something else
    assert.ok(numbers, `${place}, row ${i}: nothing fits for ${many}`);
    const steps = row.how(numbers, say, euros), text = row.text(numbers, say, euros), right = row.right(numbers);
    check({ place, row, numbers, steps, text, right, where: `${place}: ${text} ${steps.join(' | ')} -> ${right}` });
} }));
/** What stands on both sides of the last = of a step, in numbers. */
const CODE = [[/\u00a0(?=\d)/g, ''], [/(\d) (?=\d{3}(\D|$))/g, '$1'], [/\s?(€|Liter|km|cm³|m\/s|kJ|g(?![a-zäöü]))/g, ''], [/(\d),(?=\d)/g, '$1.'], [/·/g, '*'], [/:/g, '/'], [/−/g, '-'], [/²/g, '**2'], [/³/g, '**3'], [/⁴/g, '**4']];
const code = (text) => CODE.reduce((line, [from, to]) => line.replace(from, to), text);

test('every sum comes out even, is worked out rightly, ends at its answer and fits its place', () => each(({ place, row, steps, text, right, where }) => {
    assert.ok(Number.isInteger(right) && right > 0, where);
    if (LAID.includes(place)) assert.ok(right >= 2 && right <= MOST_LAID && text.length <= 96 && steps.join('. ').length <= 72 && text.endsWith('.'), where);
    else assert.ok(text.length <= ({ till: 74, plate: 100 }[place] ?? 92) && steps.join('. ').length <= 100 && text.endsWith('?') && (row.money || row.between.length === 2), where);
    assert.doesNotMatch(where, /undefined|NaN|Infinity|\d\.\d/, where);
    assert.ok(steps.at(-1).endsWith(row.money ? `= ${euros(right)}` : steps.at(-1).startsWith('Ab ') ? `Ab ${right} Fahrten` : `= ${say(right)}`), where);
    for (const step of steps) for (const part of step.split(/, (?=\d)/)) {
        const [, left, result] = code(part).match(/^([\d.*/+\-() ]+) = ([\d.]+)$/) ?? [];
        if (left) assert.ok(Math.abs(Function(`return ${left}`)() - Number(result)) < 1e-6, `${where}: ${left} = ${result}`);
        const [, volume, there] = code(part).match(/^π \* ([\d* ]+) ≈ (\d+), rund/) ?? [];
        if (volume) assert.ok(Math.abs(Math.PI * Function(`return ${volume}`)() - Number(there)) <= 0.5, where);
    }
}));

test('the sums say what the numbers mean', () => {
    const row = (place, chapter) => OLDER[place].find((one) => one.chapter === chapter), right = (place, chapter, numbers) => row(place, chapter).right(numbers);
    assert.equal(right('embers', 'math:quadraticValue', { all: [60, 120], way: 90 }), 360);
    assert.equal(right('embers', 'math:derivative', { half: 0.5, time: 20 }), 20);
    assert.equal(right('embers', 'math:antiderivative', { grows: 0.6, time: 10 }), 30);
    assert.equal(right('ticket', 'math:lineCross', { card: 20, less: 3, saves: 2 }), 10);
    assert.equal(right('ticket', 'math:growth', { now: 1000, more: 10, years: 2 }), 1210);
    assert.equal(right('water', 'math:percentTurned', { guests: 4, each: 0.6, lost: 20, jug: 0.5 }), 6);
    assert.equal(right('fire', 'math:ruleOfThree', { litres: 5, warmer: 40, times: 2, cold: 20 }), 4);
    each(({ place, row: one, numbers, right: many, where }) => { // round vessels hold what is said of them, and the day's ticket is the dearer one until it is not
        if (one.chapter === 'math:solids') { const [across, high, litres] = numbers.pot ?? numbers.bucket; assert.ok(Math.abs((Math.PI * (across / 2) ** 2 * high) / 1000 - litres) < 0.2, where); }
        if (place === 'ticket' && numbers.week) assert.ok(many * numbers.one > numbers.week && (many - 1) * numbers.one < numbers.week, where);
    });
});

test('a class gets the newest it has had, and the young ones none', () => {
    for (const [place, rows] of Object.entries(OLDER)) {
        const about = { beds: 2, guests: 2, good: place === 'scales' ? WEIGHED.cheese : GOODS.fig, ...(place === 'time' && train(2)), ...(place === 'plate' && plateOf({ good: 'potato', eaters: ['a', 'b'], each: 2 })) }, few = (grade) => rows.filter((row) => row.from <= grade).length < 3, from = (grade, may = open) => new Set(Array.from({ length: 60 }, (_, seed) => newestSum(rows, { grade, open: may, random: seeded(seed + 1), about })?.row.from ?? 0));
        assert.deepEqual([...from(6)], [0]);
        for (let grade = 7; grade <= 13; grade++) {
            assert.ok(![...from(grade)].some((one) => one > grade || (one === 0 && !few(grade))), place); // where there are few of them, the younger ones' come in between
            assert.ok(rows.some(({ from: since, chapter }) => since <= grade && (!chapter || chapterOf(chapter, grade))) || grade > 11 || (place === 'fire' && grade === 9) || (place === 'plate' && grade > 8), `${place} counts nothing in class ${grade}`);
        }
        for (const { chapter } of rows) if (chapter) assert.ok(Array.from({ length: 7 }, (_, i) => i + 7).some((grade) => chapterOf(chapter, grade)), chapter);
        const shut = rows.find(({ chapter }) => chapter).chapter;
        for (let seed = 1; seed < 40; seed++) assert.notEqual(newestSum(rows, { grade: 9, open: (id) => id !== shut, random: seeded(seed), about })?.chapter, shut);
    }
});

// Brackets, primes, units with a comma, areas, bodies, mean values, angles, circles, rule of three, per cent, terms, lines: every answer is worked out a second time.
import test from 'node:test';
import assert from 'node:assert/strict';
import { MATHS_BY_GRADE, MATHS_ELSEWHERE } from '../src/data/curriculum.js';
import * as tenth from '../src/tasks/maths-10-11.js';
import * as last from '../src/tasks/maths-12-13.js';
import * as algebra from '../src/tasks/maths-algebra.js';
import * as data from '../src/tasks/maths-data.js';
import * as figures from '../src/tasks/maths-figures.js';
import * as graphs from '../src/tasks/maths-10-13.js';
import * as plane from '../src/tasks/maths-middle.js';
import * as numbers from '../src/tasks/maths-numbers.js';
import * as shares from '../src/tasks/maths-shares.js';
import * as bodies from '../src/tasks/maths-bodies.js';
import * as money from '../src/tasks/maths-money.js';
import * as powers from '../src/tasks/maths-powers.js';
import * as wholes from '../src/tasks/maths-whole.js';
import * as proportion from '../src/tasks/maths-proportion.js';
import * as often from '../src/tasks/maths-frequency.js';
import * as texts from '../src/tasks/maths-texts.js';
import * as measured from '../src/tasks/maths-measured.js';
import * as schools from '../src/tasks/maths-schools.js';
import { entryOf, fits } from '../src/tasks/entry.js';
import { mathsTask } from '../src/tasks/maths.js';
import { assertMiddle, isMiddle } from './middle.mjs';
import { assertQuantity, isQuantity } from './quantities.mjs';
import { seeded } from './seeded.mjs';

const middle = { ...numbers, ...plane, ...bodies, ...money, ...powers, ...wholes, ...proportion, ...often, ...texts, ...measured, ...schools, ...data, ...figures, ...graphs, ...shares, ...algebra, ...tenth, ...last };
const LONGEST_QUESTION = 70, LONGEST_ANSWER = 15; // what a gate in Funkenfluss has room for
const asked = MATHS_BY_GRADE.flatMap((row) => Object.keys(row.kinds).filter((kind) => middle[kind]).map((kind) => ({ kind, row }))).concat(Object.keys(MATHS_ELSEWHERE).map((kind) => ({ kind, row: { from: 9, max: 1000 } })));
const draws = ({ kind, row }, count = 3000) => { const random = seeded(row.from * 37 + kind.length); return Array.from({ length: count }, () => middle[kind](random, row)); };

test('every answer is right, the only right one, and short enough for the screens', () => {
    assert.deepEqual([...new Set(asked.map(({ kind }) => kind))].sort(), Object.keys(middle).sort(), 'every kind is asked in some grade');
    for (const each of asked) for (const task of draws(each)) {
        const text = `${each.kind}: ${task.question} -> ${task.choices}`;
        if (isMiddle(task)) assertMiddle(task); else { assert.ok(isQuantity(task), `nobody knows this one: ${text}`); assertQuantity(task); }
        assert.ok(task.question.length <= LONGEST_QUESTION, text);
        if (task.choices) assert.ok(new Set(task.choices).size === 3 && task.choices.every((choice) => choice.length <= LONGEST_ANSWER), text);
    }
});

test('there is enough of everything', () => {
    const floors = { binary: 110, periodic: 380, circleParts: 220, pointedSurfaces: 350, rightAngles: 300,  charts: 350, fractionEquation: 450, triangleRules: 140, waves: 330, inflection: 310, independent: 230, tangent: 40, planeAngle: 60, significance: 40, counting: 40, quadrilaterals: 17, vertex: 150, inequality: 400, evenOdd: 2, doubling: 15, neighbours: 20, placeValue: 200, series: 12, largerSmaller: 150, squares: 110, chance: 450, circles: 70, equationPair: 90, primes: 110, volumes: 250, powerBelow: 50, similar: 380, radians: 20, manyZeros: 140, solids: 160, chains: 120, antiderivative: 20, choose: 14, logRules: 150, planes: 140, spread: 35, vectorLength: 90, sigma: 300, surfaces: 400, polygons: 100, triangleKinds: 250, pricePercent: 380, interest: 400, powersOfTen: 400, rootTerms: 350, inCommon: 300 };
    for (const each of asked) { const found = new Set(draws(each).map(({ question }) => question)).size; assert.ok(found >= (floors[each.kind] ?? 500), `${each.kind}: ${found}`); }
});

test('numbers are typed, also those with a unit; only what lies there to be chosen is picked', () => {
    for (const each of asked) for (const task of draws(each, 400)) {
        const entry = entryOf(task);
        assert.equal(entry === null, /^(Welche[rsn]?|Wo) |ungefähr/.test(task.question) || !/\d/.test(task.answer) || /x|\|/.test(task.answer) || /π/.test(task.answer) && entry === null, task.question);
        if (entry) assert.ok(fits({ ...task, entry }, entry.numbers.map((one) => one.replace(/\u00a0/g, ''))), task.question);
    }
    const { entry } = { entry: entryOf({ input: 'choice', question: 'Quadrat: 20\u00a0cm Umfang.  Flächeninhalt = ?', answer: '25\u00a0cm²', choices: ['25\u00a0cm²', '5\u00a0cm²', '100\u00a0cm²'] }) };
    assert.deepEqual(entry, { between: ['', '\u00a0cm²'], numbers: ['25'], signs: [] });
    assert.equal(entryOf({ input: 'choice', question: '(x + 3)² = ?', answer: 'x² + 6x + 9', choices: ['x² + 6x + 9', 'x² + 9', 'x² + 3x + 9'] }), null, 'a term with a square is no unit');
});

test('Thales comes at the end of class 7: nobody is asked before class 8', () => {
    const asks = (grade) => { const random = seeded(5); return Array.from({ length: 4000 }, () => mathsTask(grade, random)).some(({ question }) => question.startsWith('Thales')); };
    assert.deepEqual([7, 8].map(asks), [false, true]);
});

test('without brackets nothing below 0 comes out, and what is taken away from is never too small', () => {
    for (const { answer } of draws({ kind: 'terms', row: MATHS_BY_GRADE[5] })) assert.ok(Number(answer) > 0);
});

import assert from 'node:assert/strict';
import test from 'node:test';
import { timesTable } from '../src/lessons/times-table.js';
import { chaptersState } from '../src/storage/chapters-value.js';
import { chapterOf } from '../src/tasks/chapters.js';
import { TABLE, gapIn, knownOf, withKnown } from '../src/tasks/known.js';
import { createPractice } from '../src/tasks/practice.js';
import { newTask } from '../src/tasks/tasks.js';
import { seeded } from './seeded.mjs';

const chapter = (id, grade) => chapterOf(id, grade), always = () => 0, never = () => false;

test('the table has every sum from 2 · 2 to 10 · 10 once, the rows of 2, 10 and 5 first, then the squares', () => {
    assert.equal(TABLE.length, 45);
    assert.equal(new Set(TABLE).size, 45);
    const numbers = TABLE.map((fact) => fact.split(' ').slice(1).map(Number)), core = numbers.findIndex(([a, b]) => ![2, 5, 10].includes(a) && ![2, 5, 10].includes(b));
    assert.equal(core, 24);
    assert.ok(numbers.slice(24, 30).every(([a, b]) => a === b) && numbers.slice(30).every(([a, b]) => a !== b));
});

test('what is stored is made whole', () => {
    assert.deepEqual(knownOf(undefined), []);
    assert.deepEqual(knownOf(['times 3 7', 'times 7 3', 'pair 3 7', 5, 'times 3 7']), ['times 3 7']);
    assert.deepEqual(chaptersState({ grade: 3, right: {}, known: ['times 3 7'] }, 4).known, ['times 3 7'], 'it stays in the next school year');
    const known = ['times 3 7'];
    assert.equal(withKnown(known, 'times 3 7'), known);
    assert.equal(withKnown(known, 'pair 3 7'), known);
    assert.deepEqual(withKnown(known, 'times 2 2'), ['times 3 7', 'times 2 2']);
});

test('known is what is typed right at the first try, wherever it is asked', () => {
    const practice = createPractice();
    let stored = null;
    practice.keep({ weak: {}, facts: {} }, (change) => { stored = { ...stored, ...change }; });
    practice.right('math:times', { first: true, day: 1, fact: 'times 7 8' });
    practice.right('math:times', { first: false, day: 1, fact: 'times 6 7', typed: true });
    practice.right('math:plus', { first: true, day: 1, fact: 'ten 6 7', typed: true });
    assert.deepEqual(practice.known(), [], 'one of a few gates may have been a guess');
    practice.right('math:divide', { first: true, day: 1, fact: 'times 7 8', typed: true });
    assert.deepEqual([practice.known(), stored.known], [['times 7 8'], ['times 7 8']]);
    assert.ok(!practice.returns('times 7 8'));
    practice.missed('math:times', 2, null, 'times 7 8');
    assert.ok(practice.returns('times 7 8') && practice.known().includes('times 7 8'), 'nothing is taken away: it stands there in pencil');
});

test('who practises the chapter is asked the gaps, in the order in which they are learnt, and only what the class divides by', () => {
    const times = chapter('math:times', 3), divide = chapter('math:divide', 2), rows = [1, 2, 5, 10];
    assert.equal(gapIn(times, { known: [], returning: never, random: always }).fact, TABLE[0]);
    assert.equal(gapIn(times, { known: TABLE.slice(0, 7), returning: (fact) => fact === TABLE[7], random: always }).fact, TABLE[8]);
    assert.equal(gapIn(times, { known: TABLE, returning: never, random: always }), null);
    assert.equal(gapIn(times, { known: [], returning: never, random: () => 0.9 }), null, 'something else comes in between');
    assert.equal(gapIn(divide, { known: TABLE.slice(0, 30), returning: never, rows, random: always }), null);
    assert.equal(gapIn(chapter('math:plus', 3), { known: [], returning: never, random: always }), null);
    // a child that always knows the answer fills the whole table with dividing and multiplying alone
    const practice = createPractice(), random = seeded(4);
    practice.keep({ weak: {}, facts: {} }, () => {});
    let asked = 0;
    for (; practice.known().length < TABLE.length && asked < 200; asked++) {
        const task = newTask({ grade: 3, random, closed: [], only: practice.within(asked % 2 ? times : chapter('math:divide', 3), 3, { random }), shown: () => true });
        practice.right(task.chapter, { first: true, day: 1, fact: task.fact, typed: Boolean(task.entry) });
    }
    assert.ok(asked < 110, `${asked} tasks`);
});

test('the drawing shows the known ones on both sides of the squares, those that come back in pencil, and a golden frame at the end', () => {
    const numbers = (svg) => [...svg.matchAll(/<text[^>]*>(\d+)<\/text>/g)].map((one) => Number(one[1]));
    const empty = timesTable({ known: [], returning: never });
    assert.equal(numbers(empty).length, 18, 'only what stands at the edge');
    assert.equal(numbers(timesTable({ known: ['times 3 7', 'times 6 6'], returning: never })).filter((one) => one === 21 || one === 36).length, 3);
    const full = timesTable({ known: TABLE, returning: (fact) => fact === 'times 9 9', fresh: ['times 2 2'] });
    assert.equal(numbers(full).length, 99);
    assert.ok(full.includes('#c9962e') && !empty.includes('#c9962e'));
    assert.equal(full.split('#a08f74').length, 2);
    assert.equal(full.split('class="fresh"').length, 2);
});

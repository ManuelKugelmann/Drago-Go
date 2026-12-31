import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chaptersState } from '../src/storage/chapters-value.js';
import { chaptersOf } from '../src/tasks/chapters.js';
import { newRound as newMaze, sumOf } from '../src/games/maze/rules.js';
import { createFacts, factIn, factOf, factsOf } from '../src/tasks/facts.js';
import { mathsLevel, mathsTask } from '../src/tasks/maths.js';
import { createPractice } from '../src/tasks/practice.js';
import { check, newTask } from '../src/tasks/tasks.js';
import { seeded } from './seeded.mjs';

const DAY = 20000, SUM = factOf('times', 8, 7), always = () => 0; // always: a random that deals the sum whenever it may come
const chapter = (id, grade) => chaptersOf('math', grade).find((one) => one.id === id);

test('the same sum has the same key in all its forms', () => {
    const random = seeded(4), forms = new Map();
    for (let n = 0; n < 6000; n++) for (const kind of ['times', 'divide', 'numberPairs', 'overTen']) {
        const task = mathsTask(kind === 'overTen' ? 2 : 3, random, [], { kind });
        if (task.fact) forms.set(task.fact, (forms.get(task.fact) ?? new Set()).add(task.question));
        else assert.match(task.question, /^(\d+) : \1$|^(\d+) · \? = \2$/);
    }
    assert.deepEqual([...forms.get(SUM)].sort(), ['56 : 7', '56 : 8', '7 · 8', '7 · ? = 56', '8 · 7', '8 · ? = 56']);
    assert.deepEqual([...forms.get('ten 5 8')].sort(), ['13 − 5', '13 − 8', '5 + 8', '8 + 5']);
    assert.deepEqual([...forms.get('times 7 7')].sort(), ['49 : 7', '7 · 7', '7 · ? = 49']);
});

test('a sum is known by how it is written, in a task, a game or worked out', () => {
    for (const text of ['7 · 8', '8 · 7 = 56', '56 : 7', '56 : 8 = ?', '7 · ? = 56', '? · 7 = 56']) assert.equal(factIn(text), SUM, text);
    for (const text of ['3 + ? = 10', '? + 7 = 10']) assert.equal(factIn(text), 'pair 3 7', text);
    for (const text of ['8 + 5', '13 − 5 = 8', '13 − 8']) assert.equal(factIn(text), 'ten 5 8', text);
    for (const text of ['', '7 · 80', '57 : 7', '8 : 8', '1 · 5', '3 + 4', '12 + 5', '19 − 5', '30 + ? = 90', '7 · 8 + 2 = 58', '−7 · 8', '7 · 8 cm', '4 · 6 = 24 und 24 + 3 = 27']) assert.equal(factIn(text), null, text);
    const random = seeded(3), sums = Array.from({ length: 200 }, () => newMaze({ grade: 2, random })).flat().map(sumOf);
    assert.ok(sums.some((sum) => factIn(sum)?.startsWith('times')));
});

test('a sum that is wanted is asked, whatever the kind, and its answer is right', () => {
    const random = seeded(6);
    for (const [kind, fact, value] of [['times', SUM, 56], ['divide', SUM, 56], ['numberPairs', 'pair 30 70', 100], ['overTen', 'ten 6 9', 15]]) for (let n = 0; n < 60; n++) {
        const task = newTask({ subject: 'math', grade: kind === 'overTen' ? 2 : 3, random, only: { subject: 'math', kind, fact } }), [a, b] = fact.split(' ').slice(1).map(Number);
        assert.equal(task.fact, fact);
        assert.ok([a, b, value].includes(Number(task.answer)) && check(task, task.answer), task.question);
        assert.ok(task.question.includes(String(value)) || Number(task.answer) === value, task.question);
        assert.ok(task.why && task.figure);
    }
});

test('a missed sum comes back after a few other tasks, then on another day, then it is known', () => {
    const practice = createPractice(), take = () => practice.take('math', 3, { random: always, closed: [] });
    let kept = null;
    practice.keep({ weak: {}, facts: {} }, ({ facts = kept }) => { kept = facts; });
    practice.missed('math:times', DAY, { question: '7 · 8', answer: '56', fact: SUM });
    assert.deepEqual(kept, { [SUM]: { left: 2, day: DAY } });
    assert.deepEqual([take(), take(), take()].map(({ fact }) => fact), [undefined, undefined, undefined]);
    assert.equal(take().fact, SUM);
    practice.right('math:times', { first: true, day: DAY, fact: SUM });
    for (let n = 0; n < 40; n++) assert.notEqual(take()?.fact, SUM, 'enough for this day');
    practice.right('math:times', { first: true, day: DAY, fact: SUM });
    assert.deepEqual(kept, { [SUM]: { left: 1, day: DAY } }, 'it is known only when it works on another day');

    const later = createPractice();
    later.keep(chaptersState(JSON.parse(JSON.stringify({ grade: 3, right: {}, weak: {}, facts: kept })), 3), ({ facts = kept }) => { kept = facts; });
    assert.equal(later.take('math', 3, { random: always, closed: [] }).fact, SUM);
    later.right('math:divide', { first: true, day: DAY + 1, fact: SUM });
    assert.deepEqual(kept, {});
});

test('right only at the second try is not known yet; a sum that never was hard is not kept', () => {
    const facts = createFacts();
    let kept = null;
    facts.keep({}, (all) => { kept = all; });
    facts.right(SUM, { first: true, day: DAY });
    assert.equal(kept, null);
    facts.right(SUM, { first: false, day: DAY });
    assert.deepEqual(kept, { [SUM]: { left: 2, day: DAY } });
});

test('it comes now and then, between other tasks, and only where the class asks it', () => {
    const facts = createFacts(), random = seeded(8), chapters = [chapter('math:times', 3), chapter('math:divide', 3)];
    facts.keep({ [SUM]: { left: 2, day: DAY } }, () => {});
    const dealt = Array.from({ length: 1000 }, () => facts.due(chapters, { random })), found = dealt.filter(Boolean);
    assert.ok(found.length > 330 && found.length < 470, `${found.length}`);
    assert.deepEqual([...new Set(found.map(({ kind }) => kind))].sort(), ['divide', 'times']);
    const { rows } = mathsLevel(2), second = [chapter('math:divide', 2)];
    assert.equal(facts.due(second, { random: always, rows }), null, 'class 2 divides by 1, 2, 5 and 10 only');
    facts.keep({ 'times 5 7': { left: 2, day: DAY } }, () => {});
    assert.equal(facts.due(second, { random: always, rows }).fact, 'times 5 7');
    facts.keep({ 'times 7 7': { left: 2, day: DAY } }, () => {});
    assert.equal(facts.due(second, { random: always, rows }).fact, 'times 7 7', 'and the squares');
    assert.equal(facts.due([chapter('math:plus', 3)], { random: always }), null);
    const practice = createPractice();
    practice.keep({ weak: {}, facts: { [SUM]: { left: 2, day: DAY } } }, () => {});
    assert.equal(practice.within(chapter('math:divide', 3), 3, { random: always }).fact, SUM);
    assert.equal(practice.within(chapter('math:plus', 3), 3, { random: always }).fact, undefined);
    for (const subject of ['german', 'english']) assert.equal(practice.take(subject, 3, { random: () => 0.99, closed: [] }), null);
    assert.equal(practice.take('math', 3, { random: always, closed: ['math:times', 'math:divide'] }), null);
});

test('what is stored is made whole, and stays in the next school year', () => {
    const good = { [SUM]: { left: 1, day: DAY } };
    assert.deepEqual(factsOf({ ...good, 'times 7': { left: 1, day: DAY }, 'fly 1 2': { left: 1, day: DAY }, 'pair 3 7': { left: 9, day: DAY }, 'ten 5 8': null }), good);
    for (const nothing of [null, undefined, 3, 'x', []]) assert.deepEqual(factsOf(nothing), {});
    assert.deepEqual(chaptersState({ grade: 3, right: { 'math:times': 4 }, weak: {}, facts: good }, 4), { grade: 4, right: {}, weak: {}, facts: good, known: [] });
});

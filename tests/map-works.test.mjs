// What is built in the valleys of the hollow world: where it stands, how it comes on, what is missing, and the sums that are reckoned there.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { hollowThings } from '../scripts/area/invent/hollow.mjs';
import { MATERIALS, spend } from '../src/care/materials.js';
import { FOUND_IN } from '../src/data/finds.js';
import { HOLLOW } from '../src/data/hollowWorld.js';
import { KIND_NAMES } from '../src/data/topics.js';
import { WORKS, WORK_TASKS } from '../src/data/works.js';
import { WORK_SUMS } from '../src/data/workSums.js';
import { seeded } from '../src/dragons/random.js';
import { homeOf } from '../src/map/lands.js';
import { answered, missingOf, missingText, placeOf, sourcesOf, stateOf, worksAround } from '../src/map/works.js';
import { fits } from '../src/tasks/entry.js';
import { check } from '../src/tasks/tasks.js';
import { createWorkSums, rowsFor } from '../src/tasks/workSums.js';

const GRADES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];

test('each stands in its own valley, on open ground, away from what is found there', () => {
    const things = hollowThings().map(({ parts: [[x, y]], props }) => ({ x, y, ...props }));
    for (const [id, { at }] of Object.entries(WORKS)) {
        const valley = HOLLOW.valleys.find((one) => one.id === id), place = placeOf(id);
        assert.equal(homeOf(place)?.id ?? homeOf(place), id);
        assert.deepEqual(worksAround(place, 10).map(({ key }) => key), [`work:${id}`]);
        const [x, y] = [valley.x + at[0], valley.y + at[1]];
        for (const one of things.filter((thing) => thing.subclass && Math.hypot(thing.x - x, thing.y - y) < 45)) assert.fail(`${id}: ${one.class} ${one.subclass} stands too near`);
    }
});

test('it comes on answer by answer and step by step, and stays as it is when all of it stands', () => {
    for (const [id, { steps }] of Object.entries(WORKS)) {
        let book = {};
        assert.deepEqual(stateOf(book, id), { steps: 0, solved: 0, next: steps[0] });
        for (let i = 0; i < steps.length * WORK_TASKS.all; i++) {
            book = answered(book, id);
            assert.equal(stateOf(book, id).steps, Math.floor((i + 1) / WORK_TASKS.all));
        }
        assert.equal(stateOf(book, id).next, null);
        assert.equal(answered(book, id), book);
    }
    assert.deepEqual(stateOf({ forest: { steps: 99, solved: -2 } }, 'forest').next, null);
    assert.equal(stateOf({ forest: 'broken' }, 'forest').steps, 0);
    assert.equal(stateOf(null, 'forest').steps, 0);
});

test('what is missing is said, with the valleys where it is found, and at least one thing comes from another valley', () => {
    for (const [id, { steps }] of Object.entries(WORKS)) {
        for (const { price } of steps) {
            assert.ok(Object.keys(price).every((kind) => MATERIALS.includes(kind)));
            assert.equal(missingOf(price, price), null);
            assert.deepEqual(spend(price, price), { stone: 0, wood: 0, crystal: 0, fibre: 0 });
            assert.deepEqual(missingOf(null, price), Object.fromEntries(MATERIALS.filter((kind) => price[kind]).map((kind) => [kind, price[kind]])));
            for (const kind of Object.keys(price)) assert.ok(sourcesOf(kind, id).length, kind);
        }
        assert.ok(steps.some(({ price }) => Object.keys(price).some((kind) => !FOUND_IN[id].includes(kind))), `${id}: nothing from elsewhere`);
    }
    const [ladder, , lamp] = WORKS.forest.steps;
    assert.equal(missingText('forest', ladder, { wood: 6 }), 'Für die Leiter fehlen noch 6\u00a0Stück Holz. Holz findet ihr im Waldtal und im Inseltal.');
    assert.match(missingText('forest', lamp, { crystal: 1 }), /^Für Lampe und Fahne fehlt noch ein Kristall\. Kristalle findet ihr im \S+tal und im \S+tal\.$/);
});

test('all that is said is short, and every picture is there', () => {
    for (const { wish, where, stands, ground, steps } of Object.values(WORKS)) {
        assert.ok(`${wish} ${where}`.length <= 95);
        for (const said of [wish, stands, ...steps.flatMap(({ hello, done }) => [hello, done])]) assert.ok(said.length <= 64, said);
        for (const { art } of [...ground, ...steps.flatMap(({ part }) => part)]) assert.ok(existsSync(new URL(`../public/art/${art}.webp`, import.meta.url)), art);
        for (const { sums } of steps) assert.ok(WORK_SUMS[sums], sums);
    }
});

test('every grade has its sums at every thing, enough of them, each with one answer that can be typed', () => {
    for (const [name, rows] of Object.entries(WORK_SUMS)) {
        for (const { chapter } of rows) assert.ok(!chapter || chapter.slice(5) in KIND_NAMES, chapter);
        for (const grade of GRADES) {
            const random = seeded(grade * 7 + name.length), next = createWorkSums({ name, grade, random }), seen = new Set();
            assert.ok(rowsFor(name, grade).length >= 2, `${name} ${grade}`);
            for (let i = 0; i < 300; i++) {
                const task = next(), answer = task.entry.numbers[0].replace(/\u00a0/g, ''), value = Number(answer.replace(',', '.'));
                seen.add(task.question);
                assert.ok(value > 0 && Number.isFinite(value), `${task.question} ${answer}`);
                assert.ok(Math.abs(value * 100 - Math.round(value * 100)) < 1e-9, task.question);
                assert.ok(grade >= 6 || !answer.includes(','), task.question);
                assert.ok(!/NaN|undefined|\d\.\d/.test(task.question + task.why), `${task.question} ${task.why}`);
                assert.ok(task.question.length <= 130, `${task.question.length}: ${task.question}`);
                assert.ok(task.question.endsWith('?') && !task.question.includes('  '), task.question);
                assert.ok(check(task, [answer]) && fits(task, [answer]) && !check(task, [`${answer}1`]), task.question);
            }
            assert.ok(seen.size >= 12, `${name} ${grade}: ${seen.size}`);
        }
    }
});

test('the way to the answer is right', () => {
    const value = (how) => Function(`return ${how.replace(/\u00a0/g, '').replace(/(\d),(\d)/g, '$1.$2').replace(/√/g, 'Math.sqrt').replace(/cos 60°/g, '0.5').replace(/([\d.]+)([²³⁴⁵])/g, (_, number, power) => `(${number}**${'²³⁴⁵'.indexOf(power) + 2})`).replace(/−/g, '-').replace(/·/g, '*').replace(/:/g, '/')}`)();
    for (const name of Object.keys(WORK_SUMS)) for (const grade of GRADES) {
        const next = createWorkSums({ name, grade, random: seeded(grade) });
        for (let i = 0; i < 60; i++) { const [how, is] = next().why.split(' = '); assert.ok(Math.abs(value(how) - value(is)) < 1e-6, `${how} = ${is}`); }
    }
});

test('a chapter the class has not had is not asked', () => {
    const closed = ['math:times', 'math:divide'];
    for (const name of Object.keys(WORK_SUMS)) for (const grade of GRADES) for (const { chapter } of rowsFor(name, grade, closed)) assert.ok(!closed.includes(chapter));
    assert.ok(rowsFor('ladder', 1, ['math:plus', 'math:minus']).length); // something can always be asked
});

test('class 1 does not go over the ten before it has had that, and not over ten things before it has had the larger numbers', () => {
    for (const [closed, most] of [[['math:overTen'], 20], [['math:range', 'math:overTen'], 10], [['math:range'], 10]]) for (const name of Object.keys(WORK_SUMS)) {
        const next = createWorkSums({ name, grade: 1, random: seeded(name.length), closed }), seen = new Set();
        for (let i = 0; i < 200; i++) {
            const { why, question } = next(), [a, b, is] = why.match(/\d+/g).map(Number), low = Math.min(a, is), high = Math.max(a, is);
            assert.ok(Math.max(high, b) <= most && !(closed.includes('math:overTen') && low < 10 && high > 10), why);
            seen.add(question);
        }
        assert.ok(seen.size >= 12, `${name} ${closed}: ${seen.size}`);
    }
});

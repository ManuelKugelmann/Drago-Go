import test from 'node:test';
import assert from 'node:assert/strict';
import { newTask, check } from '../src/tasks/tasks.js';
import { seeded } from './seeded.mjs';

const GRADES = Array.from({ length: 13 }, (_, index) => index + 1);
const SUPERSCRIPT = '⁰¹²³⁴⁵⁶';
const CORE = /^\d+ [+−·] \d+$/; // the brief: plus, minus, times tables

// What a number written for the player is worth: '−24', '340 000', '3,65', '5/8'.
function value(text) {
    const plain = text.replace(/\u00a0/g, '').replace(/−/g, '-').replace(',', '.').replace(/[()]/g, '');
    const fraction = /^(-?\d+)\/(\d+)$/.exec(plain);
    const number = fraction ? Number(fraction[1]) / Number(fraction[2]) : Number(plain);
    assert.ok(Number.isFinite(number), `not a number: "${text}"`);
    return number;
}

const same = (a, b) => Math.abs(a - b) < 1e-9;
const gcd = (a, b) => (b ? gcd(b, a % b) : a);

// The right result of a question, worked out here independently of the generators.
function solve(question) {
    let m;
    if ((m = /^Kürze (\d+)\/(\d+) so weit wie möglich\.$/.exec(question))) return m[1] / m[2];
    if ((m = /^(\d+) % von (\d+)$/.exec(question))) return (m[1] * m[2]) / 100;
    if ((m = /^(\d+) · x ([+−]) (\d+) = ([^ ]+);  x( = \?)?$/.exec(question))) {
        return (value(m[4]) + (m[2] === '+' ? -m[3] : +m[3])) / m[1];
    }
    if ((m = /^f\(x\) = (\d+) · x \+ (\d+);  f\((\d+)\)$/.exec(question))) return m[1] * m[3] + +m[2];
    if ((m = /^(\d+)([⁰¹²³⁴⁵⁶])$/.exec(question))) return m[1] ** SUPERSCRIPT.indexOf(m[2]);
    m = /^([^ ]+) ([+−·:]) ([^ ]+)( = \?)?$/.exec(question);
    assert.ok(m, `unexpected question: ${question}`);
    const [a, b] = [value(m[1]), value(m[3])];
    return { '+': a + b, '−': a - b, '·': a * b, ':': a / b }[m[2]];
}

function assertRemainder(task) {
    const [, number, divisor] = /^(\d+) : (\d+) = \?$/.exec(task.question).map(Number);
    const right = task.choices.filter((choice) => {
        const [, whole, rest] = /^(\d+) Rest (\d+)$/.exec(choice).map(Number);
        return whole * divisor + rest === number && rest < divisor;
    });
    assert.deepEqual(right, [task.answer], task.question);
    assert.ok(!task.answer.endsWith('Rest 0'), task.question);
}

function assertTask(task) {
    const text = `${task.question} -> ${task.answer}`;
    if (task.input === 'number') {
        assert.deepEqual(Object.keys(task).sort(), ['answer', 'input', 'question'], text);
        assert.match(task.answer, /^\d{1,5}$/, `${text}: must fit the number pad`);
        assert.ok(same(solve(task.question), Number(task.answer)), text);
        return;
    }
    assert.deepEqual(Object.keys(task).sort(), ['answer', 'choices', 'input', 'question'], text);
    assert.equal(task.input, 'choice', text);
    assert.equal(task.choices.length, 3, text);
    assert.equal(new Set(task.choices).size, 3, `${text}: ${task.choices}`);
    assert.ok(/( = \?|\.)$/.test(task.question), `${text}: a tapped question is shown as it is`);
    if (task.answer.includes('Rest')) return assertRemainder(task);
    const result = solve(task.question);
    const right = task.choices.filter((choice) => same(value(choice), result));
    assert.deepEqual(right, [task.answer], `${text}: exactly one choice may be right (${task.choices})`);
    if (task.question.startsWith('Kürze')) {
        const [top, bottom] = task.answer.split('/').map(Number);
        assert.equal(gcd(top, bottom), 1, text);
    }
}

function tasks(grade, count = 600, subject = 'math') {
    const random = seeded(grade * 100 + 7);
    return Array.from({ length: count }, () => newTask({ subject, grade, random }));
}

test('every grade gets right maths tasks that the screens can ask', () => {
    for (const grade of GRADES) for (const task of tasks(grade)) assertTask(task);
});

test('an unknown or missing subject gets maths', () => {
    for (const subject of ['something-new', undefined]) for (const task of tasks(4, 50, subject)) assertTask(task);
});

test('grades 1 to 3 stay in their number range and type every answer but the remainder', () => {
    for (const [grade, max] of [[1, 20], [2, 100], [3, 1000]]) {
        for (const task of tasks(grade)) {
            if (task.answer.includes('Rest')) continue;
            assert.equal(task.input, 'number', task.question);
            const numbers = [...task.question.matchAll(/\d+/g)].map(Number);
            if (/[+−]/.test(task.question)) assert.ok(Math.max(...numbers, Number(task.answer)) <= max, `grade ${grade}: ${task.question}`);
            assert.ok(Number(task.answer) >= 1, task.question);
        }
    }
    assert.ok(tasks(1).every((task) => /^\d+ [+−] \d+$/.test(task.question)));
    assert.ok(tasks(2).some((task) => task.question.includes('·')));
    assert.ok(tasks(3).some((task) => Number(task.answer) > 100));
});

test('times tables and plus/minus stay the larger part in grades 2 to 4', () => {
    for (const grade of [2, 3, 4]) {
        const all = tasks(grade, 1000);
        const core = all.filter((task) => CORE.test(task.question) && !/0 · /.test(task.question));
        assert.ok(core.length > all.length / 2, `grade ${grade}: ${core.length} of ${all.length}`);
    }
});

test('each topic first appears in its grade', () => {
    const firstGrade = (pattern) => GRADES.find((grade) => tasks(grade).some((task) => pattern.test(task.question)));
    assert.equal(firstGrade(/ : \d+$/), 2, 'division');
    assert.equal(firstGrade(/ : \d+ = \?$/), 3, 'division with remainder');
    assert.equal(firstGrade(/^[2-9]0 · [2-9]$/), 3, 'tens times a table number');
    assert.equal(firstGrade(/^[2-9]0 · [2-9]0$/), 4, 'tens times tens');
    assert.equal(firstGrade(/000/), 4, 'large numbers');
    assert.equal(firstGrade(/−\d/), 5, 'negative numbers');
    assert.equal(firstGrade(/[²³⁴⁵⁶]/), 5, 'powers');
    assert.equal(firstGrade(/\//), 6, 'fractions');
    assert.equal(firstGrade(/,\d/), 6, 'decimals');
    assert.equal(firstGrade(/%/), 6, 'percent');
    assert.equal(firstGrade(/x/), 7, 'equations');
    assert.equal(firstGrade(/f\(/), 8, 'functions');
});

test('sign tasks always have something negative in them', () => {
    for (const task of tasks(7, 2000)) {
        const signs = /^\(?[−\d]+\)? [+−·] \(?[−\d]+\)? = \?$/.test(task.question);
        if (signs) assert.ok(/−\d/.test(task.question) || task.answer.startsWith('−'), task.question);
    }
});

test('the same draws give the same task', () => {
    for (const grade of GRADES) {
        assert.deepEqual(newTask({ subject: 'math', grade, random: seeded(42) }), newTask({ subject: 'math', grade, random: seeded(42) }));
    }
});

test('chance comes only from the injected random', (t) => {
    t.mock.method(Math, 'random', () => {
        throw new Error('Math.random must not be used');
    });
    t.mock.method(Date, 'now', () => {
        throw new Error('Date.now must not be used');
    });
    for (const grade of GRADES) for (const task of tasks(grade, 50)) assertTask(task);
});

test('the edges of random give right tasks too', () => {
    for (const grade of GRADES) {
        for (let step = 0; step <= 40; step++) assertTask(newTask({ subject: 'math', grade, random: () => step / 40 }));
        assertTask(newTask({ subject: 'math', grade, random: () => 0.999999 }));
    }
});

test('a missing or odd grade still gives a task', () => {
    const easy = (task) => /^\d+ [+−] \d+$/.test(task.question) && Number(task.answer) <= 20;
    for (const grade of [undefined, null, '', 'abc', 0, -3]) assert.ok(easy(newTask({ subject: 'math', grade, random: seeded(3) })), String(grade));
    assertTask(newTask({ subject: 'math', grade: '2', random: seeded(3) }));
    assertTask(newTask({ subject: 'math', grade: 99, random: seeded(3) }));
});

test('check accepts what a child types and rejects the rest without throwing', () => {
    const task = { question: '7 · 8', answer: '56', input: 'number' };
    for (const right of ['56', 56, ' 56 ', '056']) assert.equal(check(task, right), true);
    for (const wrong of ['55', 57, '', '   ', null, undefined, 'abc', '5 6', '56a', '-56', '56.0', NaN, {}]) {
        assert.equal(check(task, wrong), false);
    }
});

test('grade 2 divides only inside the core rows 1, 2, 5 and 10', () => {
    const divisions = tasks(2, 3000).filter((task) => task.question.includes(' : '));
    assert.ok(divisions.length > 100);
    for (const task of divisions) {
        const [number, divisor] = task.question.split(' : ').map(Number);
        assert.ok([divisor, number / divisor].some((each) => [1, 2, 5, 10].includes(each)) && divisor > 1 || number === divisor, task.question);
        assert.ok(number <= 100, task.question);
    }
    assert.ok(tasks(3, 1000).every((task) => !/^[2-9]0 · [2-9]0$/.test(task.question)));
});

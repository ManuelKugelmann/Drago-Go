import test from 'node:test';
import assert from 'node:assert/strict';
import { newTask, check } from '../src/tasks/tasks.js';
import { arithmeticLevel } from '../src/tasks/grades.js';
import { seeded } from './seeded.mjs';

const ARITHMETIC_SUBJECTS = ['math', 'something-new', undefined];
const OPERATORS = { '+': (a, b) => a + b, '−': (a, b) => a - b, '·': (a, b) => a * b };

// Small seeded generator (mulberry32) so every run sees the same tasks.
function seeded(start) {
    let a = start >>> 0;
    return () => {
        a = (a + 0x6d2b79f5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

function parse(question) {
    const match = /^(\d+) ([+−·]) (\d+)$/.exec(question);
    assert.ok(match, `unexpected question format: ${question}`);
    return { a: Number(match[1]), operator: match[2], b: Number(match[3]) };
}

function assertTask(task, grade) {
    const { max, kinds } = arithmeticLevel(grade);
    assert.deepEqual(Object.keys(task).sort(), ['answer', 'input', 'question']);
    assert.equal(task.input, 'number');
    assert.equal(typeof task.answer, 'string');

    const { a, operator, b } = parse(task.question);
    const result = OPERATORS[operator](a, b);
    assert.equal(task.answer, String(result), task.question);
    assert.ok(a >= 1 && b >= 1 && result >= 1, `${task.question} has a number below 1`);

    if (operator === '·') {
        assert.ok(kinds.includes('times'), `grade ${grade} must not get ${task.question}`);
        assert.ok(a <= 10 && b <= 10, `${task.question} is outside the times tables`);
    } else {
        assert.ok(Math.max(a, b, result) <= max, `${task.question} leaves 1..${max} in grade ${grade}`);
    }
}

test('maths and unknown subjects get a valid sum inside the number range of every grade', () => {
    for (let grade = 1; grade <= 13; grade++) {
        for (const subject of ARITHMETIC_SUBJECTS) {
            const random = seeded(grade * 100 + String(subject).length);
            for (let i = 0; i < 300; i++) assertTask(newTask({ subject, grade, random }), grade);
        }
    }
});

test('grade 1 stays within 20 without times tables, grade 3 reaches beyond 100', () => {
    const random = seeded(7);
    const tasks = (grade) => Array.from({ length: 400 }, () => newTask({ subject: 'math', grade, random }));
    assert.ok(tasks(1).every((a) => !a.question.includes('·') && Number(a.answer) <= 20));
    assert.ok(tasks(2).some((a) => a.question.includes('·')));
    assert.ok(tasks(3).some((a) => Number(a.answer) > 100));
});

test('the same draws give the same task', () => {
    const one = newTask({ subject: 'math', grade: 3, random: seeded(42) });
    const two = newTask({ subject: 'math', grade: 3, random: seeded(42) });
    assert.deepEqual(one, two);
});

test('chance comes only from the injected random', (t) => {
    t.mock.method(Math, 'random', () => {
        throw new Error('Math.random must not be used');
    });
    t.mock.method(Date, 'now', () => {
        throw new Error('Date.now must not be used');
    });
    newTask({ subject: 'math', grade: 2, random: seeded(1) });
});

test('the edges of random stay in range', () => {
    for (const value of [0, 0.999999, 1]) {
        for (let grade = 1; grade <= 4; grade++) assertTask(newTask({ subject: 'math', grade, random: () => value }), grade);
    }
});

test('a missing or odd grade still gives a task', () => {
    const odd = [undefined, null, '', 'abc', 0, -3];
    for (const grade of odd) assertTask(newTask({ subject: 'math', grade, random: seeded(3) }), 1);
    assertTask(newTask({ subject: 'math', grade: '2', random: seeded(3) }), 2);
    assertTask(newTask({ subject: 'math', grade: 99, random: seeded(3) }), 13);
});

test('check accepts what a child types and rejects the rest without throwing', () => {
    const task = { question: '7 · 8', answer: '56', input: 'number' };
    for (const right of ['56', 56, ' 56 ', '056']) assert.equal(check(task, right), true);
    for (const wrong of ['55', 57, '', '   ', null, undefined, 'abc', '5 6', '56a', '-56', '56.0', NaN, {}]) {
        assert.equal(check(task, wrong), false);
    }
});

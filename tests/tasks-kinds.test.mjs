// Every kind of language task, checked as data and as drawn tasks, so new content can go in as rows.
import test from 'node:test';
import assert from 'node:assert/strict';
import { newTask, remembered, taskKey } from '../src/tasks/tasks.js';
import { LANGUAGE_BY_GRADE } from '../src/data/curriculum.js';
import { LANGUAGE_KINDS, TASK_FILES } from '../src/data/tasks/index.js';
import { seeded } from './seeded.mjs';

const GRADES = Array.from({ length: 13 }, (_, index) => index + 1);
const SHAPES = ['gap', 'pick', 'picture', 'sort', 'translate'];
// What fits the task screens on a 360 px wide phone (seen in the page: 71 and 18 letters still fit).
const LONGEST_QUESTION = 70, LONGEST_ANSWER = 18;
// Distinct tasks a child can get, per subject and grade. Only ever raise these numbers.
const AT_LEAST = {
    german: { 1: 505, 2: 1370, 3: 1840, 4: 1595, 5: 1440, 6: 1370, 7: 1435, 8: 1145, 9: 1105, 10: 1225, 12: 1235 },
    english: { 3: 645, 4: 720, 5: 705, 6: 620, 7: 735, 8: 805, 9: 735, 10: 735, 11: 745, 12: 690, 13: 630 },
    italian: { 3: 540, 4: 600, 5: 670, 6: 840, 8: 935, 9: 940, 10: 960 },
};
const floorOf = (subject, grade) => AT_LEAST[subject][Math.max(...Object.keys(AT_LEAST[subject]).map(Number).filter((from) => from <= grade))];
const inBand = (item, grade) => (item.from ?? 1) <= grade && grade <= (item.to ?? 13);
const itemsOf = (kind) => kind.items ?? kind.lists.flat();

test('every kind is declared once, in a known shape, and is asked in some grade', () => {
    const declared = Object.values(TASK_FILES).flatMap((file) => Object.keys(file.KINDS));
    assert.equal(new Set(declared).size, declared.length, 'a kind is declared in two files');
    const asked = new Set(Object.values(LANGUAGE_BY_GRADE).flatMap((rows) => rows.flatMap((row) => Object.keys(row.kinds))));
    assert.deepEqual([...asked].sort(), [...declared].sort());
    for (const [id, kind] of Object.entries(LANGUAGE_KINDS)) {
        assert.ok(SHAPES.includes(kind.shape), id);
        assert.ok(kind.question.length > 0, id);
        assert.ok(typeof kind.source === 'string' && kind.source.length > 0, `${id}: say where the kind comes from`);
        assert.ok(itemsOf(kind).length > 0, id);
    }
});

test('every item has one right answer, no doubles, a valid band and every field its question needs', () => {
    for (const [id, kind] of Object.entries(LANGUAGE_KINDS)) {
        const fields = [...kind.question.matchAll(/\{(\w+)\}/g)].map((match) => match[1]);
        const seen = new Set();
        for (const item of itemsOf(kind)) {
            const label = `${id}: ${JSON.stringify(item)}`;
            const from = item.from ?? 1, to = item.to ?? 13;
            assert.ok(Number.isInteger(from) && Number.isInteger(to) && from >= 1 && to <= 13 && from <= to, label);
            for (const field of fields) assert.ok(typeof item[field] === 'string' && item[field].trim() === item[field] && item[field], label);
            if (['gap', 'pick', 'picture'].includes(kind.shape)) {
                const many = item.german && !item.text ? 1 : 3; // beside a foreign word stand those of other pictures
                assert.equal(item.forms.length, many, label);
                assert.equal(new Set(item.forms).size, many, label);
                for (const form of item.forms) assert.ok(form && form.trim() === form, label);
            }
            if (kind.shape === 'sort') assert.ok(kind.groups.includes(item.group), label);
            if (kind.shape === 'translate') assert.ok(item[kind.field], label);
            const asks = `${item.asks ?? ''}${item.asks && item.picture ? item.word : ''}${fields.map((field) => item[field]).join('|')}|${['gap', 'picture'].includes(kind.shape) && !fields.length ? item.forms[0] : ''}`;
            assert.ok(!seen.has(asks), `asked twice – ${label}`);
            seen.add(asks);
        }
        if (kind.shape === 'sort') {
            assert.ok(kind.groups.length >= 3 && new Set(kind.groups).size === kind.groups.length, id);
            for (const group of kind.groups) assert.ok(kind.items.some((item) => item.group === group), `${id}: no item for ${group}`);
        }
        if (kind.shape === 'translate') for (const list of kind.lists) assert.equal(new Set(list.map((word) => word[kind.field])).size, list.length, id);
    }
});

test('every kind a grade lists has items for that grade', () => {
    for (const [subject, rows] of Object.entries(LANGUAGE_BY_GRADE)) {
        for (const grade of GRADES) {
            const row = rows.findLast((each) => each.from <= grade);
            for (const id of Object.keys(row?.kinds ?? {})) {
                const kind = LANGUAGE_KINDS[id];
                const pools = kind.lists ? kind.lists.map((list) => list.filter((item) => inBand(item, grade))) : [kind.items.filter((item) => inBand(item, grade))];
                assert.ok(pools.some((pool) => pool.length >= (kind.lists ? 3 : 1)), `${subject} ${grade}: ${id} has nothing to ask`);
            }
        }
    }
});

test('drawn tasks: answer among three distinct choices, texts that fit, and enough different tasks in every grade', () => {
    for (const subject of Object.keys(LANGUAGE_BY_GRADE)) {
        for (const grade of GRADES.filter((each) => each >= LANGUAGE_BY_GRADE[subject][0].from)) {
            const random = seeded(grade * 97 + subject.length), distinct = new Set();
            for (let draw = 0; draw < 20000; draw++) {
                const task = newTask({ subject, grade, random });
                assert.equal(task.input, 'choice');
                assert.equal(new Set(task.choices).size, 3, task.question);
                assert.ok(task.choices.includes(task.answer), task.question);
                assert.ok(task.question.length <= LONGEST_QUESTION, `${task.question.length} letters: ${task.question}`);
                for (const choice of task.choices) assert.ok(choice.length <= LONGEST_ANSWER, `${choice.length} letters: ${choice}`);
                assert.ok(!task.question.includes('{') && !task.question.includes('undefined'), task.question);
                distinct.add(taskKey(task));
            }
            assert.ok(distinct.size >= floorOf(subject, grade), `${subject} ${grade}: ${distinct.size} different tasks, floor ${floorOf(subject, grade)}`);
        }
    }
});

test('with `recent` a task asked a moment ago does not come again, and without it nothing changes', () => {
    for (const [subject, grade] of [['german', 1], ['german', 3], ['english', 5], ['italian', 3], ['math', 1], ['math', 6]]) {
        const random = seeded(7);
        let recent = [], repeats = 0;
        for (let turn = 0; turn < 400; turn++) {
            const task = newTask({ subject, grade, random, recent });
            if (recent.includes(taskKey(task))) repeats += 1;
            recent = remembered(recent, task);
            assert.ok(recent.length <= 24);
        }
        assert.ok(repeats <= 2, `${subject} ${grade}: ${repeats} repeats in 400`);
        const plain = seeded(3), empty = seeded(3);
        for (let turn = 0; turn < 50; turn++) assert.deepEqual(newTask({ subject, grade, random: plain }), newTask({ subject, grade, random: empty, recent: [] }));
    }
});

test('a pool of one task still gives that task, after a bounded number of draws', () => {
    let draws = 0;
    const same = () => { draws += 1; return 0.5; };
    const first = newTask({ subject: 'german', grade: 1, random: same });
    const before = draws;
    const again = newTask({ subject: 'german', grade: 1, random: same, recent: remembered([], first) });
    assert.deepEqual(again, first);
    assert.ok(draws - before <= 5 * before, `${draws - before} draws`);
});

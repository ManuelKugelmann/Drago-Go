// Topics of the running school year: what is new in a grade, what is asked while it is closed, and when to ask.
import test from 'node:test';
import assert from 'node:assert/strict';
import { MATHS_BY_GRADE, LANGUAGE_BY_GRADE } from '../src/data/curriculum.js';
import { LANGUAGE_KINDS } from '../src/data/tasks/index.js';
import { KIND_NAMES, MATHS_RANGES, NEW_ITEMS } from '../src/data/topics.js';
import { topicsOf, levelOf, MATHS } from '../src/tasks/topics.js';
import { newTask } from '../src/tasks/tasks.js';
import { topicsFor, freshTopics, allHad, topicsState, closedTopics, nextQuestion, answered, withHad, EVERY_DAYS, AGAIN_DAYS } from '../src/storage/topics-value.js';

const TABLES = { [MATHS]: MATHS_BY_GRADE, ...LANGUAGE_BY_GRADE };
const GRADES = Array.from({ length: 13 }, (_, n) => n + 1);
const allClosed = (subject, grade) => topicsOf(subject, grade).map(({ id }) => id);
const QUESTION = (name) => `Habt ihr in der Schule schon ${name} gehabt?`;

// A steady stream of numbers in [0, 1).
function stream(seed) {
    let value = seed;
    return () => {
        value = (value * 1103515245 + 12345) % 2147483648;
        return value / 2147483648;
    };
}

test('every task kind has a name that fits the question on a phone', () => {
    for (const rows of Object.values(TABLES)) {
        for (const row of rows) for (const kind of Object.keys(row.kinds)) assert.ok(KIND_NAMES[kind], `no name for ${kind}`);
    }
    for (const name of [...Object.values(KIND_NAMES), ...Object.values(MATHS_RANGES), ...Object.values(NEW_ITEMS)]) {
        assert.ok(name.length <= 32, `${name} is too long`);
        assert.ok(QUESTION(name).length <= 70, `${name}: the question is too long`);
    }
});

test('names without a use are not kept', () => {
    const kinds = new Set(Object.values(TABLES).flatMap((rows) => rows.flatMap((row) => Object.keys(row.kinds))));
    for (const kind of [...Object.keys(KIND_NAMES), ...Object.keys(NEW_ITEMS)]) assert.ok(kinds.has(kind), `${kind} is no task kind`);
    for (const grade of Object.keys(MATHS_RANGES)) assert.ok(MATHS_BY_GRADE.some((row) => row.from === Number(grade)), `no maths row starts in ${grade}`);
    for (const kind of Object.keys(NEW_ITEMS)) assert.ok(LANGUAGE_KINDS[kind].items.some((item) => item.from > 1), `${kind} has no later items`);
});

test('the first grade of a subject has no topics, Italian none below grade 8', () => {
    assert.deepEqual(topicsOf(MATHS, 1), []);
    assert.deepEqual(topicsOf('german', 1), []);
    assert.deepEqual(topicsOf('english', 3), []);
    for (let grade = 1; grade < 8; grade++) assert.deepEqual(topicsOf('italian', grade), []);
    assert.deepEqual(topicsOf('italian', 8).map(({ id }) => id), ['italian:italianGrammar']);
    assert.deepEqual(topicsOf('music', 5), []);
});

test('the three sorts of topic', () => {
    assert.deepEqual(topicsOf(MATHS, 3).map(({ id, sort }) => [id, sort]), [['math:range', 'range'], ['math:remainder', 'kind'], ['math:timesTens', 'kind'], ['math:weights', 'kind'], ['math:litres', 'kind']]);
    assert.deepEqual(topicsOf('english', 6).map(({ id, sort }) => [id, sort]), [['english:grammar+', 'items']]); // new words are no topic
    assert.deepEqual(topicsOf('english', 5).map(({ id }) => id), ['english:grammar', 'english:irregularPast']); // nor a word list that starts
    assert.deepEqual(topicsOf('english', 9).map(({ id }) => id), ['english:grammar+']);
    assert.deepEqual(topicsOf('german', 11).map(({ id }) => id), ['german:term+']); // grade 11 runs on the row from 10
    for (const subject of Object.keys(TABLES)) {
        for (const grade of GRADES) for (const topic of topicsOf(subject, grade)) assert.ok(topic.name, `${topic.id} in ${grade} has no name`);
    }
});

test('nothing closed: a grade asks exactly its row', () => {
    for (const [subject, rows] of Object.entries(TABLES)) {
        for (const grade of GRADES) {
            const row = rows.findLast((each) => each.from <= grade);
            assert.deepEqual(levelOf(subject, grade)?.kinds, row?.kinds);
            assert.deepEqual(levelOf(subject, grade, ['other:topic'])?.kinds, row?.kinds);
        }
    }
});

test('everything closed: a grade asks exactly what the grade below asks', () => {
    for (const [subject, rows] of Object.entries(TABLES)) {
        for (const grade of GRADES) {
            const closed = allClosed(subject, grade);
            if (!closed.length) continue;
            const below = rows.findLast((each) => each.from <= grade - 1);
            const level = levelOf(subject, grade, closed);
            // kind for kind and weight for weight; every kind is made with the grade below's numbers and items
            assert.deepEqual(level.kinds, below.kinds, `${subject} ${grade}`);
            assert.deepEqual([...level.past].sort(), Object.keys(below.kinds).sort(), `${subject} ${grade}`);
        }
    }
});

test('one topic closed: only that kind is missing, the dropped kinds come back a little', () => {
    const level = levelOf(MATHS, 6, ['math:percent']);
    assert.ok(!('percent' in level.kinds));
    assert.equal(level.kinds.fractionSums, 2);
    assert.equal(level.kinds.plus, 1 / 8); // one of eight topics is closed
    assert.ok(level.past.has('plus') && !level.past.has('times'));
});

test('closed topics are never asked', () => {
    const random = stream(7);
    // grade 3 with the number range closed: plus and minus stay below 100, no remainder, no 30 · 7
    for (let n = 0; n < 400; n++) {
        const task = newTask({ subject: MATHS, grade: 3, random, closed: allClosed(MATHS, 3) });
        const numbers = (task.question.match(/\d+/g) ?? []).map(Number);
        assert.ok(numbers.every((each) => each <= 100), task.question);
        assert.ok(!/Rest/.test(task.question), task.question);
    }
    // grade 3 with the range had: numbers above 100 do come
    const open = Array.from({ length: 400 }, () => newTask({ subject: MATHS, grade: 3, random, closed: ['math:remainder', 'math:timesTens'] }));
    assert.ok(open.some((task) => (task.question.match(/\d+/g) ?? []).some((each) => Number(each) > 100)));
    // English 5 closed asks only what grade 4 asks
    const fourth = new Set(LANGUAGE_KINDS.grammar.items.map((item) => item.text));
    for (let n = 0; n < 200; n++) {
        const task = newTask({ subject: 'english', grade: 5, random, closed: allClosed('english', 5) });
        assert.ok(![...fourth].some((text) => task.question.includes(text)), task.question);
        assert.ok(!task.question.startsWith('Simple past'), task.question);
    }
    // English 6 with the new grammar closed: no item that starts in grade 6
    const sixth = LANGUAGE_KINDS.grammar.items.filter((item) => item.from === 6).map((item) => item.text);
    for (let n = 0; n < 400; n++) {
        const task = newTask({ subject: 'english', grade: 6, random, closed: ['english:grammar+'] });
        assert.ok(!sixth.some((text) => task.question.includes(text)), task.question);
    }
});

test('every subject and grade still gives tasks with everything closed', () => {
    const random = stream(3);
    for (const subject of Object.keys(TABLES)) {
        for (const grade of GRADES) {
            const seen = new Set();
            for (let n = 0; n < 60; n++) seen.add(newTask({ subject, grade, random, closed: allClosed(subject, grade) }).question);
            assert.ok(seen.size >= 8, `${subject} ${grade}: only ${seen.size} different tasks`);
        }
    }
});

test('a new grade starts with nothing had, an old save with everything', () => {
    const fresh = freshTopics(3, 100);
    assert.deepEqual(closedTopics(fresh), [...allClosed(MATHS, 3), ...allClosed('german', 3), ...allClosed('english', 3), ...allClosed('italian', 3)]);
    assert.deepEqual(closedTopics(allHad(3, 100)), []);
    assert.deepEqual(closedTopics(allHad(6, 100)), []);
    assert.deepEqual(closedTopics(freshTopics(1, 100)), []);
});

test('a stored value for another grade or a broken one starts fresh', () => {
    assert.deepEqual(topicsState(null, 4, 50), freshTopics(4, 50));
    assert.deepEqual(topicsState({ grade: 3, had: ['math:range'] }, 4, 50), freshTopics(4, 50));
    assert.deepEqual(topicsState({ grade: 4, had: 'x', asked: 3 }, 4, 50), freshTopics(4, 50));
    const kept = { grade: 4, had: ['math:range'], asked: { 'german:caseGap': 40 }, next: 43, gifts: ['math:range'] };
    assert.deepEqual(topicsState(kept, 4, 50), kept);
});

test('only the subjects the child learns are listed', () => {
    const subjects = (grade, chosen) => [...new Set(topicsFor(grade, chosen).map(({ subject }) => subject))];
    assert.deepEqual(subjects(5, { english: true, italian: false }), [MATHS, 'german', 'english']);
    assert.deepEqual(subjects(5, { english: false, italian: false }), [MATHS, 'german']);
    assert.deepEqual(subjects(8, { english: true, italian: true }), [MATHS, 'german', 'english', 'italian']);
    assert.deepEqual(topicsFor(1, { english: false, italian: false }), []);
});

test('questions: one every few days, the subjects take turns, "Noch nicht" rests', () => {
    const subjects = { english: true, italian: false };
    let state = freshTopics(5, 100);
    for (let day = 100; day < 100 + EVERY_DAYS; day++) assert.equal(nextQuestion(state, subjects, day), null);
    const first = nextQuestion(state, subjects, 100 + EVERY_DAYS);
    assert.ok(first);
    ({ state } = answered(state, first.id, true, 103));
    assert.ok(state.had.includes(first.id));
    assert.equal(nextQuestion(state, subjects, 104), null);
    const second = nextQuestion(state, subjects, 106);
    assert.notEqual(second.subject, first.subject);
    ({ state } = answered(state, second.id, false, 106));
    assert.ok(!state.had.includes(second.id));
    // the declined one does not come again before its rest is over
    const asked = [];
    for (let day = 109; day < 106 + AGAIN_DAYS; day += EVERY_DAYS) {
        const topic = nextQuestion(state, subjects, day);
        assert.notEqual(topic.id, second.id);
        asked.push(topic.subject);
        ({ state } = answered(state, topic.id, true, day));
    }
    assert.ok(new Set(asked).size > 1);
});

test('questions end when everything is had; a declined topic comes back', () => {
    const subjects = { english: false, italian: false };
    let state = freshTopics(4, 0); // maths: range, largeNumbers; German: caseGap, sentencePart, spelling+
    const ids = topicsFor(4, subjects).map(({ id }) => id);
    let day = EVERY_DAYS;
    const declined = nextQuestion(state, subjects, day).id;
    ({ state } = answered(state, declined, false, day));
    for (let n = 0; n < ids.length - 1; n++) {
        day += EVERY_DAYS;
        const topic = nextQuestion(state, subjects, day);
        assert.notEqual(topic.id, declined);
        ({ state } = answered(state, topic.id, true, day));
    }
    assert.equal(nextQuestion({ ...state, next: 0 }, subjects, EVERY_DAYS + AGAIN_DAYS - 1), null); // the declined one still rests
    const again = nextQuestion({ ...state, next: 0 }, subjects, EVERY_DAYS + AGAIN_DAYS);
    assert.equal(again.id, declined);
    ({ state } = answered(state, declined, true, 40));
    assert.equal(nextQuestion(state, subjects, 400), null);
    assert.deepEqual(closedTopics(state).filter((id) => ids.includes(id)), []);
});

test('a clock that was set back does not silence the questions', () => {
    const state = { ...freshTopics(3, 1000), asked: { 'math:range': 990 } };
    assert.ok(nextQuestion(state, { english: true, italian: false }, 500));
});

test('a berry once per topic', () => {
    let state = freshTopics(3, 0);
    let gift;
    ({ state, gift } = answered(state, 'math:range', true, 3));
    assert.equal(gift, true);
    state = withHad(state, ['math:range', 'math:remainder'], ['math:remainder']); // switched off in the list
    assert.deepEqual(state.had, ['math:remainder']);
    ({ state, gift } = answered(state, 'math:range', true, 6));
    assert.equal(gift, false);
    ({ gift } = answered(state, 'math:timesTens', false, 9));
    assert.equal(gift, false);
});

test('the list only changes the topics it shows', () => {
    const state = { ...freshTopics(5, 0), had: ['english:grammar', 'math:power'] };
    const next = withHad(state, ['math:power', 'math:negativeSums'], ['math:negativeSums']);
    assert.deepEqual(next.had, ['english:grammar', 'math:negativeSums']);
});

test('with every topic closed a grade asks the very tasks of the grade below, in every subject', () => {
    const seeded = (seed) => () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
    for (const subject of ['math', 'german', 'english', 'italian']) {
        for (let grade = 2; grade <= 13; grade++) {
            const all = topicsOf(subject, grade).map((topic) => topic.id);
            if (!all.length) continue;
            const here = seeded(grade * 7), below = seeded(grade * 7);
            for (let i = 0; i < 60; i++) {
                assert.deepEqual(newTask({ subject, grade, random: here, closed: all }), newTask({ subject, grade: grade - 1, random: below }), `${subject} ${grade}`);
            }
        }
    }
});

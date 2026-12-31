// Topics of the running school year: what is new in a grade, what is asked while it is closed, and when to ask.
import { LONGEST_SAMPLE, TOPIC_SAMPLES } from '../src/data/topicSamples.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { elsewhere } from './elsewhere.mjs';
import { MATHS_BY_GRADE, MATHS_ELSEWHERE, LANGUAGE_BY_GRADE } from '../src/data/curriculum.js';
import { LANGUAGE_KINDS } from '../src/data/tasks/index.js';
import { KIND_NAMES, MATHS_RANGES, NEW_ITEMS } from '../src/data/topics.js';
import { MATHS_LESSONS, USUAL_FROM } from '../src/data/schoolYear.js';
import { topicsOf, levelOf, MATHS } from '../src/tasks/topics.js';
import { newTask } from '../src/tasks/tasks.js';
import { topicsFor, freshTopics, topicsState, closedTopics, forTasks, nextQuestion, answered, stageOf, withGuess, withList, withStages, schoolYear, yearGone, EVERY_DAYS, AGAIN_DAYS, OLD_DAYS, sampleOf } from '../src/storage/topics-value.js';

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

test('a long word in the name of a topic may be broken on a narrow page', () => {
    for (const name of [...Object.values(KIND_NAMES), ...Object.values(MATHS_RANGES)].filter((one) => typeof one === 'string')) for (const part of name.split(/[ \u00ad-]/)) assert.ok(part.length < 15, `${name}: ${part}`);
});

test('names without a use are not kept', () => {
    const kinds = new Set([...Object.values(TABLES).flatMap((rows) => rows.flatMap((row) => Object.keys(row.kinds))), ...Object.keys(MATHS_ELSEWHERE)]);
    for (const kind of [...Object.keys(KIND_NAMES), ...Object.keys(NEW_ITEMS)]) assert.ok(kinds.has(kind), `${kind} is no task kind`);
    for (const grade of Object.keys(MATHS_RANGES)) assert.ok(MATHS_BY_GRADE.some((row) => row.from === Number(grade)), `no maths row starts in ${grade}`);
    for (const kind of Object.keys(NEW_ITEMS)) assert.ok(LANGUAGE_KINDS[kind].items.some((item) => item.from > 1), `${kind} has no later items`);
});

test('the first grade of a language has no topics, Italian none below grade 8; class 1 comes to 20 and then over the ten', () => {
    assert.deepEqual(topicsOf(MATHS, 1).map(({ id }) => id), ['math:range', 'math:evenOdd', 'math:doubling', 'math:overTen']);
    assert.deepEqual(topicsOf('german', 1), []);
    assert.deepEqual(topicsOf('english', 3), []);
    for (let grade = 1; grade < 8; grade++) assert.deepEqual(topicsOf('italian', grade), []);
    assert.deepEqual(topicsOf('italian', 8).map(({ id }) => id), ['italian:italianGrammar']);
    assert.deepEqual(topicsOf('music', 5), []);
});

test('the three sorts of topic', () => {
    assert.deepEqual(topicsOf(MATHS, 3).map(({ id, sort }) => [id, sort]), [['math:range', 'range'], ['math:squares', 'kind'], ['math:remainder', 'kind'], ['math:timesTens', 'kind'], ['math:writtenPlus', 'kind'], ['math:writtenMinus', 'kind'], ['math:weights', 'kind'], ['math:litres', 'kind'], ['math:cubeNet', 'kind'], ['math:enlarged', 'kind']]);
    assert.deepEqual(topicsOf('english', 6).map(({ id, sort }) => [id, sort]), [['english:grammar+', 'items'], ['english:participle', 'kind']]); // new words are no topic
    assert.deepEqual(topicsOf('english', 5).map(({ id }) => id), ['english:grammar', 'english:irregularPast']); // nor a word list that starts
    assert.deepEqual(topicsOf('english', 9).map(({ id }) => id), ['english:grammar+']);
    assert.deepEqual(topicsOf('german', 11).map(({ id }) => id), ['german:term+', 'german:styleDevice+']); // grade 11 runs on the row from 10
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
    assert.equal(level.kinds.plus, 1 / topicsOf(MATHS, 6).length); // one of them is closed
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
    const phrases = LANGUAGE_KINDS.phrase.items.map((item) => item.text), fourth = new Set(LANGUAGE_KINDS.grammar.items.map((item) => item.text).filter((text) => !phrases.includes(text)));
    for (let n = 0; n < 200; n++) {
        const task = newTask({ subject: 'english', grade: 5, random, closed: allClosed('english', 5) });
        assert.ok(![...fourth].some((text) => task.question.includes(text)), task.question);
        assert.ok(!task.question.startsWith('Simple Past'), task.question);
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

test('a new grade starts with nothing had', () => {
    const fresh = freshTopics(3, 100);
    assert.deepEqual(closedTopics(fresh), [...allClosed(MATHS, 3), ...allClosed('german', 3), ...allClosed('english', 3), ...allClosed('italian', 3)]);
    assert.deepEqual(closedTopics(freshTopics(1, 100)), allClosed(MATHS, 1));
});

test('a stored value for another grade or a broken one starts fresh', () => {
    assert.deepEqual(topicsState(null, 4, 50), freshTopics(4, 50));
    assert.deepEqual(topicsState({ grade: 3, had: ['math:range'] }, 4, 50), freshTopics(4, 50));
    assert.deepEqual(topicsState({ grade: 4, had: 'x', asked: 3, said: {} }, 4, 50), freshTopics(4, 50));
    const kept = { grade: 4, had: ['math:range'], now: ['math:range'], asked: { 'german:caseGap': 40 }, said: {}, next: 43, gifts: ['math:range'] };
    assert.deepEqual(topicsState(kept, 4, 50), kept);
    assert.deepEqual(topicsState({ ...kept, now: undefined }, 4, 50), { ...kept, now: [] }); // from before the class could be at something
    assert.deepEqual(topicsState({ ...kept, now: ['math:largeNumbers'] }, 4, 50).now, []);
});

test('only the subjects the child learns are listed', () => {
    const subjects = (grade, chosen) => [...new Set(topicsFor(grade, chosen).map(({ subject }) => subject))];
    assert.deepEqual(subjects(5, { english: true, italian: false }), [MATHS, 'german', 'english']);
    assert.deepEqual(subjects(5, { english: false, italian: false }), [MATHS, 'german']);
    assert.deepEqual(subjects(8, { english: true, italian: true }), [MATHS, 'german', 'english', 'italian']);
    assert.deepEqual(subjects(1, { english: false, italian: false }), [MATHS]);
});

test('questions: one every few days, the subjects take turns, "Noch nicht" rests', () => {
    const subjects = { english: true, italian: false };
    let state = freshTopics(5, 100);
    for (let day = 100; day < 100 + EVERY_DAYS; day++) assert.equal(nextQuestion(state, subjects, day), null);
    const first = nextQuestion(state, subjects, 100 + EVERY_DAYS);
    assert.ok(first);
    ({ state } = answered(state, first, true, 103));
    assert.ok(state.had.includes(first.id));
    assert.equal(nextQuestion(state, subjects, 104), null);
    const second = nextQuestion(state, subjects, 106);
    assert.notEqual(second.subject, first.subject);
    ({ state } = answered(state, second, false, 106));
    assert.ok(!state.had.includes(second.id));
    // the declined one does not come again before its rest is over
    const asked = [];
    for (let day = 109; day < 103 + AGAIN_DAYS; day += EVERY_DAYS) {
        const topic = nextQuestion(state, subjects, day);
        assert.ok(!topic.can);
        assert.notEqual(topic.id, second.id);
        asked.push(topic.subject);
        ({ state } = answered(state, topic, true, day));
    }
    assert.ok(new Set(asked).size > 1);
});

test('questions end when the child can do everything; a declined topic comes back', () => {
    const subjects = { english: false, italian: false };
    let state = freshTopics(4, 0); // maths: range, largeNumbers; German: caseGap, sentencePart, spelling+
    const ids = topicsFor(4, subjects).map(({ id }) => id), had = [], can = [];
    let day = EVERY_DAYS;
    const declined = nextQuestion(state, subjects, day).id;
    ({ state } = answered(state, { id: declined }, false, day));
    for (; can.length < ids.length; day += EVERY_DAYS) {
        assert.ok(day < 400);
        const topic = nextQuestion(state, subjects, day);
        if (!topic) continue;
        if (topic.id === declined && !topic.can) assert.ok(day >= EVERY_DAYS + AGAIN_DAYS); // it has rested
        if (topic.can) assert.ok(had.includes(topic.id));
        (topic.can ? can : had).push(topic.id);
        ({ state } = answered(state, topic, true, day));
    }
    assert.deepEqual([had.toSorted(), can.toSorted()], [ids.toSorted(), ids.toSorted()]);
    assert.equal(nextQuestion(state, subjects, 800), null);
    assert.deepEqual(forTasks(state).filter((id) => ids.includes(id.replace('+', ''))), []);
});

test('what the class is at is asked again in some weeks, and comes more often in the tasks', () => {
    const subjects = { english: false, italian: false };
    let state = withStages(freshTopics(3, 0), { 'math:remainder': 'now', 'math:range': 'can' }, 0);
    assert.deepEqual(['math:remainder', 'math:range', 'math:timesTens'].map((id) => stageOf(state, id)), ['now', 'can', 'not']);
    assert.ok(!nextQuestion(state, subjects, EVERY_DAYS).can);
    const again = nextQuestion(state, subjects, AGAIN_DAYS);
    assert.deepEqual([again.id, again.can], ['math:remainder', true]);
    assert.equal(answered(state, again, true, AGAIN_DAYS).gift, false);
    assert.equal(stageOf(answered(state, again, true, AGAIN_DAYS).state, again.id), 'can');
    assert.equal(stageOf(answered(state, again, false, AGAIN_DAYS).state, again.id), 'now');
    const { kinds } = levelOf(MATHS, 3, forTasks(state)), plain = levelOf(MATHS, 3, closedTopics(state)).kinds;
    assert.equal(kinds.remainder, 2 * plain.remainder);
    assert.deepEqual({ ...kinds, remainder: 0 }, { ...plain, remainder: 0 });
});

test('how much of the school year is over, and which one it is', () => {
    assert.deepEqual([8, 11, 1, 6, 7].map((month) => yearGone(month)), [0, 0.3, 0.5, 1, 1]);
    for (let month = 0; month < 12; month++) assert.ok(month === 8 || yearGone(month, 1) >= yearGone((month + 11) % 12, 30));
    assert.deepEqual([schoolYear(2026, 8), schoolYear(2027, 0), schoolYear(2027, 7), schoolYear(2027, 8)], [2026, 2026, 2026, 2027]);
});

test('from class 5 on the lessons named in the curriculum say when a topic of maths begins', () => {
    for (const [grade, parts] of Object.entries(MATHS_LESSONS)) {
        const listed = parts.flatMap(([, kinds]) => kinds).map((kind) => `${MATHS}:${kind}`), usual = listed.map((id) => USUAL_FROM[grade][id]);
        assert.deepEqual(listed.toSorted(), topicsOf(MATHS, Number(grade)).map(({ id }) => id).toSorted(), grade);
        assert.ok(usual.every((share, i) => share >= 0.05 && share < 1 && (!i || share > usual[i - 1])), `${grade}: ${usual}`);
    }
    assert.ok(Math.abs(USUAL_FROM[5]['math:negativeSums'] - (0.05 + (0.95 * 12) / 112)) < 1e-9, 'after the first twelve of 112 lessons');
});

test('where the child has said nothing, the time of the year says how far a class is', () => {
    for (const grade of GRADES) {
        const ids = topicsFor(grade).map(({ id }) => id), state = freshTopics(grade, 0);
        assert.deepEqual(withGuess(state, 0, 0), state);
        assert.deepEqual([withGuess(state, 1, 0).had.toSorted(), withGuess(state, 1, 0).now], [ids.toSorted(), []]);
        let before = [];
        for (let gone = 0; gone <= 1; gone += 0.05) {
            const { had, now } = withGuess(state, gone, 0);
            assert.ok(before.every((id) => had.includes(id)) && now.every((id) => had.includes(id)));
            before = had;
        }
    }
    const had = (grade, month) => withGuess(freshTopics(grade, 0), yearGone(month, 28), 0).had.filter((id) => id.startsWith('math:'));
    assert.deepEqual([had(1, 10), had(1, 11), had(1, 4)], [[], ['math:range'], ['math:range', 'math:evenOdd', 'math:doubling', 'math:overTen']]);
    assert.deepEqual([had(2, 11).includes('math:range'), had(2, 11).includes('math:times'), had(2, 2).includes('math:times')], [true, false, true]);
});

test('what a language only goes on with is there from autumn to the end of the year, what is new in it spread over the year', () => {
    const december = yearGone(11, 1), at = (grade, id) => stageOf(withGuess(freshTopics(grade, 0), december, 0), id);
    for (const id of ['english:grammar+', 'german:spelling+', 'german:comma+']) assert.equal(at(7, id), 'now', id);
    assert.deepEqual([at(5, 'english:grammar'), at(5, 'english:irregularPast'), at(7, 'german:subjunctive')], ['now', 'not', 'not']);
    const seven = withStages(freshTopics(7, 0), { 'english:grammar+': 'now', 'math:binomial': 'now' }, 0);
    assert.deepEqual(forTasks(seven).filter((id) => id.startsWith('+')), ['+math:binomial'], 'no more of it in the tasks than of the rest');
    for (const grade of GRADES) for (const { id, subject, usual } of topicsFor(grade)) if (subject !== MATHS) assert.ok(usual > 0 && usual < 1, `${grade} ${id}`);
});

test('after the whole list the next question waits as after any other answer', () => {
    const due = { ...freshTopics(3, 0), next: 5 }, subjects = { english: false, italian: false };
    assert.ok(nextQuestion(due, subjects, 8));
    const state = withList(due, { 'math:range': 'can' }, 8);
    assert.equal(stageOf(state, 'math:range'), 'can');
    assert.equal(nextQuestion(state, subjects, 8), null);
    assert.ok(nextQuestion(state, subjects, 8 + EVERY_DAYS));
});

test('what the child has said counts more than the time of the year, until it is old', () => {
    const july = 1, state = withStages(freshTopics(3, 0), { 'math:range': 'can', 'math:remainder': 'not', 'math:weights': 'now' }, 10);
    assert.deepEqual(['math:range', 'math:remainder', 'math:weights', 'math:litres'].map((id) => stageOf(withGuess(state, july, 20), id)), ['can', 'not', 'now', 'can']);
    assert.equal(stageOf(withGuess(state, 0, 20), 'math:range'), 'can', 'also what comes later in most classes');
    assert.equal(stageOf(withGuess(state, july, 10 + OLD_DAYS), 'math:remainder'), 'can');
    // the questions are about what was not said, guessed or not, what comes first in the year first
    const asked = nextQuestion(state, { english: false, italian: false }, 10 + EVERY_DAYS);
    assert.ok(!asked.can && asked.id !== 'math:remainder');
    assert.equal(nextQuestion(freshTopics(2, 0), { english: false, italian: false }, EVERY_DAYS).id, 'math:range');
});

test('what was left at "noch nicht" before that was stored still counts; the first class was never shown a list', () => {
    const old = (grade, had = []) => topicsState({ grade, had, now: [], asked: {}, next: 0, gifts: [] }, grade, 100);
    assert.deepEqual(withGuess(old(3, ['math:range']), 1, 100).had, ['math:range']);
    assert.ok(withGuess(old(3), 1, 100 + OLD_DAYS).had.includes('math:range'));
    assert.deepEqual(withGuess(old(1), 0.4, 100).had, ['math:range']);
    assert.deepEqual(topicsState(JSON.parse(JSON.stringify(old(3))), 3, 130), old(3), 'the day is kept from then on');
    assert.ok(nextQuestion(old(3), { english: false, italian: false }, 100), 'and is asked about as before');
});

test('a clock that was set back does not silence the questions', () => {
    const state = { ...freshTopics(3, 1000), asked: { 'math:range': 990 } };
    assert.ok(nextQuestion(state, { english: true, italian: false }, 500));
});

test('a berry once per topic', () => {
    let state = freshTopics(3, 0);
    let gift;
    ({ state, gift } = answered(state, { id: 'math:range' }, true, 3));
    assert.equal(gift, true);
    state = withStages(state, { 'math:range': 'not', 'math:remainder': 'can' }, 4); // switched off in the list
    assert.deepEqual(state.had, ['math:remainder']);
    ({ state, gift } = answered(state, { id: 'math:range' }, true, 6));
    assert.equal(gift, false);
    ({ gift } = answered(state, { id: 'math:timesTens' }, false, 9));
    assert.equal(gift, false);
});

test('the list only changes the topics it shows', () => {
    const state = { ...freshTopics(5, 0), had: ['english:grammar', 'math:power'] };
    const next = withStages(state, { 'math:power': 'not', 'math:negativeSums': 'can' }, 0);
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

test('every topic a child is asked about has a short example', () => {
    const used = new Set();
    for (let grade = 1; grade <= 13; grade++) {
        for (const { id, name } of [...topicsFor(grade, null), ...elsewhere(MATHS, grade)]) {
            const sample = sampleOf(id, grade);
            assert.ok(sample, `${grade} ${id}: ${name}`);
            assert.ok(sample.length <= LONGEST_SAMPLE, `${sample}: ${sample.length}`);
            used.add(id);
        }
    }
    assert.deepEqual(Object.keys(TOPIC_SAMPLES).filter((id) => !used.has(id)), []);
});

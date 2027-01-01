import test, { afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { LANGUAGE_BY_GRADE, MATHS_BY_GRADE, MATHS_ELSEWHERE } from '../src/data/curriculum.js';
import { ADULT_ROWS, LANGUAGES_COME_IN, MATHS_YEARS, RULES_COME_IN, SCHOOLS, SCHOOL_SAMPLES, TENSES_COME_IN } from '../src/data/schools.js';
import { LONGEST_SAMPLE, TOPIC_SAMPLES } from '../src/data/topicSamples.js';
import { LANGUAGE_KINDS } from '../src/data/tasks/index.js';
import { freshTopics, forTasks, nextQuestion, sampleOf, topicsFor, withGuess } from '../src/storage/topics-value.js';
import { chaptersOf } from '../src/tasks/chapters.js';
import { classesFor, notYet, rowsOf, setSchool } from '../src/tasks/school.js';
import { unitsOf } from '../src/tasks/units.js';
import { newTask } from '../src/tasks/tasks.js';
import { levelOf, topicsOf } from '../src/tasks/topics.js';
import { quietLines } from '../src/lessons/lines.js';
import { wordsForTasks } from '../src/storage/chapters-value.js';

const SUBJECTS = ['math', 'german', 'english', 'italian'], OWN = Object.keys(MATHS_YEARS), YEARS = [5, 6, 7, 8, 9, 10];
const seeded = (seed) => () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
const kindsOf = (subject, grade) => Object.keys(levelOf(subject, grade).kinds);
afterEach(() => setSchool(null));

test('at Grundschule and Gymnasium nothing is different from the tables of the curriculum', () => {
    for (const id of [null, 'primary', 'gymnasium']) {
        setSchool(id);
        assert.equal(rowsOf('math'), MATHS_BY_GRADE);
        for (const subject of ['german', 'english', 'italian']) assert.equal(rowsOf(subject), LANGUAGE_BY_GRADE[subject]);
        for (let grade = 1; grade <= 13; grade++) assert.deepEqual(notYet(grade), []);
        assert.deepEqual(classesFor(LANGUAGE_KINDS.grammar, { rule: 'passive', from: 8 }), [8, 13]);
    }
});

test('the plans name kinds and rules there are, each once', () => {
    const maths = new Set([...MATHS_BY_GRADE.flatMap(({ kinds }) => Object.keys(kinds)), ...Object.keys(MATHS_ELSEWHERE)]), rules = new Set(LANGUAGE_KINDS.grammar.items.map(({ rule }) => rule));
    for (const id of OWN) {
        const all = Object.values(MATHS_YEARS[id]).flat();
        assert.equal(new Set(all).size, all.length, id);
        for (const kind of all) assert.ok(maths.has(kind), `${id}: ${kind}`);
        for (const rule of Object.keys(RULES_COME_IN[id])) assert.ok(rules.has(rule), `${id}: ${rule}`);
        for (const kind of Object.keys(LANGUAGES_COME_IN[id])) assert.ok(kind in LANGUAGE_KINDS, `${id}: ${kind}`);
    }
    for (const row of ADULT_ROWS.math) for (const kind of Object.keys(row.kinds)) assert.ok(maths.has(kind), kind);
    for (const row of ADULT_ROWS.german) for (const kind of Object.keys(row.kinds)) assert.ok(kind in LANGUAGE_KINDS, kind);
});

test('what is new in a class is what its plan says, and nothing is asked before its class', () => {
    for (const id of OWN) {
        setSchool(id);
        const come = new Set(rowsOf('math').filter(({ from }) => from < 5).flatMap(({ kinds }) => Object.keys(kinds)));
        for (const grade of YEARS) {
            assert.deepEqual(topicsOf('math', grade).map(({ kind }) => kind).sort(), [...MATHS_YEARS[id][grade]].sort(), `${id} ${grade}`);
            for (const kind of MATHS_YEARS[id][grade]) come.add(kind);
            for (const kind of kindsOf('math', grade)) assert.ok(come.has(kind), `${id} ${grade}: ${kind}`);
            for (const kind of come) assert.ok(!notYet(grade).includes(`math:${kind}`), `${id} ${grade}: ${kind} is shut`);
        }
    }
});

test('every class of every school has tasks in every subject, also while nothing of the year has come up yet, and none is of a rule of a later class', () => {
    for (const { id, classes } of SCHOOLS) {
        setSchool(id);
        for (const grade of classes) for (const subject of SUBJECTS) {
            const shut = forTasks(freshTopics(grade, 0));
            for (const closed of [[], shut]) {
                const random = seeded(grade * 31 + closed.length);
                for (let i = 0; i < 60; i++) {
                    const task = newTask({ subject, grade, random, closed });
                    assert.ok(task?.answer !== undefined, `${id} ${grade} ${subject}`);
                    const kind = task.chapter?.split(':')[1];
                    if (closed.length && task.subject === 'math' && OWN.includes(id)) assert.ok(!closed.includes(`math:${kind}`), `${id} ${grade}: ${task.chapter}`);
                }
            }
        }
    }
});

test('the tenses come in the class of the plan', () => {
    const named = (id, grade) => { setSchool(id); return [...new Set(LANGUAGE_KINDS.tense.items.filter((item) => { const [from, to] = classesFor(LANGUAGE_KINDS.tense, item); return from <= grade && grade <= to; }).map(({ group }) => group))]; };
    assert.deepEqual(named('mittelschule', 5), ['Präsens', 'Präteritum', 'Perfekt']);
    for (const name of Object.keys(TENSES_COME_IN.mittelschule)) assert.ok(named('mittelschule', 6).includes(name) && named('realschule', 5).includes(name), name);
    for (const id of OWN) assert.ok(!named(id, 6).includes('Futur II') && named(id, 7).includes('Futur II'), id);
});

test('English grammar comes in the class of the plan', () => {
    for (const id of OWN) {
        setSchool(id);
        for (const [rule, grade] of Object.entries(RULES_COME_IN[id])) {
            const spans = LANGUAGE_KINDS.grammar.items.filter((item) => item.rule === rule).map((item) => classesFor(LANGUAGE_KINDS.grammar, item));
            assert.equal(Math.min(...spans.map(([from]) => from)), grade ?? Infinity, `${id}: ${rule}`);
        }
        for (const grade of YEARS) assert.ok(LANGUAGE_KINDS.grammar.items.filter((item) => { const [from, to] = classesFor(LANGUAGE_KINDS.grammar, item); return from <= grade && grade <= to; }).length >= 12, `${id} ${grade}`);
    }
});

test('every topic of every school has a short example, and the class comes to all of them in the course of the year', () => {
    for (const { id } of SCHOOLS.filter(({ id: school }) => OWN.includes(school))) {
        setSchool(id);
        for (const grade of YEARS) {
            const topics = topicsFor(grade, null);
            for (const topic of topics) {
                const sample = sampleOf(topic.id, grade);
                assert.ok(sample && sample.length <= LONGEST_SAMPLE, `${id} ${grade} ${topic.id}: ${sample}`);
                assert.ok(topic.usual > 0 && topic.usual < 1, `${id} ${grade} ${topic.id}: ${topic.usual}`);
            }
            assert.deepEqual(topics.filter(({ subject }) => subject === 'math').map(({ kind }) => kind), MATHS_YEARS[id][grade], `${id} ${grade}`);
            const july = withGuess(freshTopics(grade, 0), 1, 400);
            assert.equal(july.had.length, topics.length, `${id} ${grade}`);
        }
        for (const topic of Object.keys(SCHOOL_SAMPLES[id] ?? {})) assert.ok(topic in TOPIC_SAMPLES, topic);
    }
});

test('adults are asked about no class: nothing is shut, no question comes, and the chapter written for children is not in their book', () => {
    const children = quietLines().length;
    setSchool('adult');
    for (const grade of [7, 10]) {
        assert.deepEqual(topicsFor(grade, null), []);
        assert.deepEqual(forTasks(freshTopics(grade, 0)), []);
        assert.equal(nextQuestion(freshTopics(grade, 0), null, 100), null);
        assert.ok(chaptersOf('math', grade).length > 15);
        assert.deepEqual(wordsForTasks({ grade, right: {} }, 1).filter((id) => !id.startsWith('+')), [], 'all words are open');
    }
    assert.equal(quietLines().length, children - 1);
    const [basic, extended] = [7, 10].map((grade) => chaptersOf('english', grade).filter(({ words }) => words).length);
    assert.ok(extended > basic);
});

test('Italian words: whoever begins has the first ones first, a class that has learned a year the themes of its own', () => {
    const first = (grade) => unitsOf('italian', grade)[0].id;
    assert.equal(first(8), first(3));
    assert.notEqual(first(9), first(3));
    setSchool('adult');
    for (const level of [7, 10]) assert.equal(first(level), 'italian:unit:family');
});

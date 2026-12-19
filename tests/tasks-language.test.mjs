import test from 'node:test';
import assert from 'node:assert/strict';
import { newTask, check } from '../src/tasks/tasks.js';
import { NOUNS, VERBS, ADJECTIVES } from '../src/data/words.js';
import { seeded } from '../src/dragons/random.js';

const WORDS = [...NOUNS, ...VERBS, ...ADJECTIVES];
const KIND_OF = new Map([
    ...NOUNS.map((word) => [word.de, 'Nomen']),
    ...VERBS.map((word) => [word.de, 'Verb']),
    ...ADJECTIVES.map((word) => [word.de, 'Adjektiv']),
]);
const quoted = (question) => /„(.+)“/.exec(question)?.[1];

function tasks(subject, grade, count = 400) {
    const random = seeded(grade * 31 + subject.length);
    return Array.from({ length: count }, () => newTask({ subject, grade, random }));
}

function assertChoiceTask(task) {
    assert.deepEqual(Object.keys(task).sort(), ['answer', 'choices', 'input', 'question']);
    assert.equal(task.input, 'choice');
    assert.equal(task.choices.length, 3);
    assert.equal(new Set(task.choices).size, 3, `${task.question}: ${task.choices}`);
    assert.ok(task.choices.includes(task.answer), task.question);
    for (const choice of task.choices) assert.equal(check(task, choice), choice === task.answer);
}

test('the word lists are complete and have no doubles', () => {
    for (const word of WORDS) for (const field of ['de', 'en', 'it']) assert.ok(word[field], JSON.stringify(word));
    for (const noun of NOUNS) assert.ok(['der', 'die', 'das'].includes(noun.article), noun.de);
    for (const list of [NOUNS, VERBS, ADJECTIVES]) {
        for (const field of ['de', 'en', 'it']) assert.equal(new Set(list.map((word) => word[field])).size, list.length, field);
    }
    assert.equal(KIND_OF.size, WORDS.length);
});

test('English and Italian ask for the right translation in every grade', () => {
    for (const [subject, field, name] of [['english', 'en', 'Englisch'], ['italian', 'it', 'Italienisch']]) {
        for (const grade of [1, 4, 9, 13]) {
            for (const task of tasks(subject, grade, 150)) {
                assertChoiceTask(task);
                assert.ok(task.question.endsWith(`auf ${name}?`), task.question);
                const word = WORDS.find((each) => each.de === quoted(task.question));
                assert.equal(task.answer, word[field], task.question);
            }
        }
    }
});

test('German asks for the article, and from grade 3 also for the kind of word', () => {
    for (const grade of [1, 2, 3, 8]) {
        const all = tasks('german', grade);
        const kinds = all.filter((task) => task.question.startsWith('Welche Wortart'));
        assert.equal(kinds.length > 0, grade >= 3, `grade ${grade}`);
        assert.ok(kinds.length < all.length);
        for (const task of all) {
            assertChoiceTask(task);
            if (kinds.includes(task)) {
                assert.equal(task.answer, KIND_OF.get(quoted(task.question)), task.question);
            } else {
                const noun = NOUNS.find((each) => task.question.endsWith(`___ ${each.de}`));
                assert.equal(task.answer, noun.article, task.question);
            }
        }
    }
});

test('language tasks are the same for the same draws and use no other chance', (t) => {
    t.mock.method(Math, 'random', () => {
        throw new Error('Math.random must not be used');
    });
    for (const subject of ['german', 'english', 'italian']) {
        assert.deepEqual(newTask({ subject, grade: 4, random: seeded(5) }), newTask({ subject, grade: 4, random: seeded(5) }));
        for (const value of [0, 0.999999, 1]) assertChoiceTask(newTask({ subject, grade: 4, random: () => value }));
    }
});

test('changing the choices of one task does not change the next task', () => {
    const first = newTask({ subject: 'german', grade: 1, random: seeded(1) });
    first.choices.length = 0;
    assertChoiceTask(newTask({ subject: 'german', grade: 1, random: seeded(1) }));
});

test('check on a choice task wants exactly the right answer and never throws', () => {
    const task = { question: 'Was heißt „Hund“ auf Englisch?', answer: 'dog', input: 'choice', choices: ['cat', 'dog', 'cow'] };
    assert.equal(check(task, 'dog'), true);
    assert.equal(check(task, ' dog '), true);
    for (const wrong of ['cat', 'Dog', '', null, undefined, 1, {}]) assert.equal(check(task, wrong), false);
});

test('the right translation is not always in the same place', () => {
    const places = new Set(tasks('english', 4, 60).map((task) => task.choices.indexOf(task.answer)));
    assert.deepEqual([...places].sort(), [0, 1, 2]);
});

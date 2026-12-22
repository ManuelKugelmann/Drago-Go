import test from 'node:test';
import assert from 'node:assert/strict';
import { alike, unlike, apart } from '../src/tasks/alike.js';
import { languageTask } from '../src/tasks/language.js';
import { FOREIGN_WORDS, FOREIGN_ALIKE } from '../src/data/german-secondary.js';
import { WORDS, FIELDS, rightFor } from './alike-words.mjs';
import { seeded } from './seeded.mjs';

test('two words are alike when one is right for the other, whichever way round', () => {
    const heavy = { de: 'schwer', en: 'heavy', also: { en: ['difficult'] } }, difficult = { de: 'schwierig', en: 'difficult' }, easy = { de: 'einfach', en: 'easy' };
    assert.ok(alike(heavy, difficult, 'en'));
    assert.ok(alike(difficult, heavy, 'en'));
    assert.ok(!alike(heavy, easy, 'en'));
    assert.ok(!alike(heavy, difficult, 'it'), 'only in the language the list is for');
    assert.ok(alike({ de: 'Traum', en: 'dream' }, { de: 'träumen', en: 'dream' }, 'en'), 'the same text');
    assert.deepEqual(unlike(heavy, [heavy, difficult, easy], 'en'), [easy]);
    assert.deepEqual(apart([difficult, easy, heavy], 'en'), [difficult, easy]);
});

test('apart keeps what the rule keeps: no word that is alike to one before it, over the real lists', () => {
    for (const field of ['en', 'it']) {
        for (const seed of [1, 2, 3]) {
            const random = seeded(seed), list = [...WORDS].sort(() => random() - 0.5);
            const plain = list.reduce((kept, word) => (kept.some((each) => alike(each, word, field)) ? kept : [...kept, word]), []);
            assert.deepEqual(apart(list, field), plain);
        }
    }
});

test('every word of `also` is written as the lists write it, so it can meet a word of the game', () => {
    for (const word of WORDS.filter((each) => each.also)) {
        for (const [field, others] of Object.entries(word.also)) {
            assert.ok(['en', 'it'].includes(field), word.de);
            for (const other of others) {
                assert.ok(WORDS.some((each) => each[field] === other), `${word.de}: no word of the game is „${other}“`);
                assert.notEqual(other, word[field], word.de);
            }
        }
    }
    for (const name of FOREIGN_ALIKE.flat()) assert.ok(FOREIGN_WORDS.some((row) => row.word === name), name);
});

test('a translation task never offers a second right answer', () => {
    let seen = 0;
    for (const [subject, field] of Object.entries(FIELDS)) {
        for (let grade = 3; grade <= 13; grade++) {
            const random = seeded(grade * 31 + field.length);
            for (let round = 0; round < 1500; round++) {
                const task = languageTask(subject, grade, random);
                const de = task?.question.match(/^Was heißt „(.+)“ auf (Englisch|Italienisch)\?$/)?.[1];
                if (!de || !WORDS.some((word) => word.de === de)) continue;
                seen += 1;
                const right = rightFor(de, field);
                assert.deepEqual(task.choices.filter((choice) => right.has(choice)), [task.answer], `${subject} ${grade}: ${task.question} ${task.choices.join(' / ')}`);
            }
        }
    }
    assert.ok(seen > 2000, `${seen} translation tasks looked at`);
});

test('a personification may be called a metaphor: both answers count, and the task still shows three', async () => {
    const { check } = await import('../src/tasks/tasks.js');
    let seen = 0;
    const random = seeded(77);
    for (let round = 0; round < 4000 && seen < 40; round++) {
        const task = languageTask('german', 8, random);
        if (!task?.question.startsWith('Welches sprachliche Bild?')) continue;
        assert.equal(task.choices.length, 3);
        if (task.answer !== 'Personifikation') { assert.equal(task.also, undefined); assert.ok(!check(task, task.choices.find((choice) => choice !== task.answer))); continue; }
        seen += 1;
        assert.ok(check(task, 'Personifikation') && check(task, 'Metapher') && !check(task, 'Vergleich'), task.question);
    }
    assert.ok(seen >= 10, `${seen} personifications asked`);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { alike, unlike, apart } from '../src/tasks/alike.js';
import { languageTask } from '../src/tasks/language.js';
import { NOUNS, ARTICLE_NOUNS, VERBS, ADJECTIVES } from '../src/data/words.js';
import { MORE_WORDS } from '../src/data/english.js';
import { FOREIGN_WORDS, FOREIGN_ALIKE } from '../src/data/german-secondary.js';
import { newRound } from '../src/games/articles/rules.js';
import { newBoard } from '../src/games/pairs/rules.js';
import { seeded } from './seeded.mjs';

const WORDS = [...NOUNS, ...VERBS, ...ADJECTIVES, ...MORE_WORDS.flat()];
const FIELDS = { english: 'en', italian: 'it' };
const SAME_PLURAL = NOUNS.filter((noun) => !ARTICLE_NOUNS.includes(noun)).map((noun) => noun.de);
// every text that is right for a German word: over all rows that carry it (Traum and träumen are both "dream")
const rightFor = (de, field) => new Set(WORDS.filter((word) => word.de === de && word[field]).flatMap((word) => [word[field], ...(word.also?.[field] ?? [])]));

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

test('"Wörter sortieren" never has a second right bin, and asks no article of a noun whose plural reads the same', () => {
    for (const [subject, field] of Object.entries(FIELDS)) {
        for (let grade = 3; grade <= 13; grade++) {
            for (let seed = 1; seed <= 300; seed++) {
                for (const item of newRound({ subject, grade, random: seeded(seed) }).items) {
                    const right = rightFor(item.word, field);
                    assert.deepEqual(item.bins.filter((bin) => right.has(bin)), [item.right], `${subject} ${grade}, seed ${seed}: ${item.word} ${item.bins.join(' / ')}`);
                }
            }
        }
    }
    for (let seed = 1; seed <= 400; seed++) {
        const round = newRound({ subject: 'german', grade: 1, random: seeded(seed) });
        for (const item of round.items) assert.ok(!SAME_PLURAL.includes(item.word.replace('___ ', '')), item.word);
    }
});

test('"Drachen-Paare" lays no two cards that fit the same partner', () => {
    for (const [subject, field] of Object.entries(FIELDS)) {
        for (let grade = 3; grade <= 13; grade++) {
            for (let seed = 1; seed <= 300; seed++) {
                const board = newBoard({ subject, grade, random: seeded(seed) });
                const asks = board.cards.filter((card) => card.side === 'ask'), answers = board.cards.filter((card) => card.side === 'answer');
                for (const ask of asks) {
                    const right = rightFor(ask.text, field);
                    assert.equal(answers.filter((answer) => right.has(answer.text)).length, 1, `${subject} ${grade}, seed ${seed}: ${ask.text} fits ${answers.filter((answer) => right.has(answer.text)).map((answer) => answer.text).join(' and ')}`);
                }
            }
        }
    }
    for (let grade = 6; grade <= 13; grade++) {
        for (let seed = 1; seed <= 600; seed++) {
            const words = newBoard({ subject: 'german', grade, random: seeded(seed) }).cards.filter((card) => card.side === 'ask').map((card) => card.text);
            for (const group of FOREIGN_ALIKE) assert.ok(words.filter((word) => group.includes(word)).length <= 1, `grade ${grade}, seed ${seed}: ${words.join(', ')}`);
        }
    }
    for (let seed = 1; seed <= 600; seed++) {
        const board = newBoard({ subject: 'german', grade: 1, random: seeded(seed) });
        for (const card of board.cards) assert.ok(!SAME_PLURAL.includes(card.text), card.text);
    }
});

test('"Drachen-Paare" has a line for two cards of the same side, for every kind of board', () => {
    for (const subject of ['math', 'german', 'english', 'italian']) {
        for (let grade = 1; grade <= 13; grade++) {
            const { same } = newBoard({ subject, grade, random: seeded(grade) });
            assert.match(same.ask, /^Das sind zwei .+\. Such .+ dazu!$/, `${subject} ${grade}`);
            assert.match(same.answer, /^Das sind zwei .+\. Such .+ dazu!$/, `${subject} ${grade}`);
            assert.notEqual(same.ask, same.answer);
        }
    }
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

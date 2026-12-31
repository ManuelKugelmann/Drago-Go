// Colours, days, months and numbers asked the other way round, and what comes next (src/data/tasks/turned.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { inWords } from '../src/data/numberwords.js';
import { PHRASES } from '../src/data/italian.js';
import { LANGUAGE_KINDS } from '../src/data/tasks/index.js';
import { DAYS, MONTHS } from '../src/data/tasks/turned.js';
import { explained, hinted, questionOf } from '../src/tasks/language.js';
import { newTask } from '../src/tasks/tasks.js';
import { seeded } from './seeded.mjs';

const AT = { english: ['colourDay', 'numberWord', 'en-GB'], italian: ['italianColourDay', 'italianNumber', 'it-IT'] };
const itemsOf = (id, set) => LANGUAGE_KINDS[id].items.filter((item) => item.set === set);
const large = (word) => word[0].toUpperCase() + word.slice(1);

test('days and months are written as the calendar has them, in the same order', () => {
    for (const [language, locale] of [['german', 'de-DE'], ['english', 'en-GB'], ['italian', 'it-IT']]) {
        const named = (options, dates) => dates.map((date) => new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' }).format(date));
        assert.deepEqual(DAYS[language], named({ weekday: 'long' }, Array.from({ length: 7 }, (_, day) => new Date(Date.UTC(2026, 5, 1 + day))))); // 1 June 2026 is a Monday
        assert.deepEqual(MONTHS[language], named({ month: 'long' }, Array.from({ length: 12 }, (_, month) => new Date(Date.UTC(2026, month, 15)))));
    }
});

test('what comes after a day or a month comes before the one that follows', () => {
    for (const [language, [id]] of Object.entries(AT)) {
        const items = itemsOf(id, 'next'), answers = new Map(items.map((item) => [questionOf(LANGUAGE_KINDS[id], item), item.forms[0]]));
        assert.equal(items.length, 2 * (7 + 12));
        for (const [names, what] of [[DAYS, 'Tag'], [MONTHS, 'Monat']]) names[language].forEach((word, at, all) => {
            const next = all[(at + 1) % all.length];
            assert.equal(answers.get(`Welcher ${what} kommt nach „${word}“?`), next);
            assert.equal(answers.get(`Welcher ${what} kommt vor „${next}“?`), word);
        });
    }
    const [item] = itemsOf('colourDay', 'next'), kind = LANGUAGE_KINDS.colourDay;
    assert.equal(hinted(kind, item, 'Tuesday'), '„Monday“ ist der Montag.');
    assert.equal(explained(kind, item, 'Tuesday'), '„Monday“ ist der Montag. Danach kommt der Dienstag: „Tuesday“.');
});

test('the other way round: every word leads back to the one it was asked for', () => {
    for (const [ids] of Object.values(AT).map((row) => [row.slice(0, 2)])) for (const id of ids) {
        const forth = new Map(LANGUAGE_KINDS[id].items.filter((item) => !item.set).map((item) => [item.forms[0], item.word])), back = itemsOf(id, 'back');
        assert.ok(back.length >= 19, id);
        for (const { word, forms } of back) {
            assert.equal(forms[0], forth.get(word), `${id}: ${word}`);
            assert.ok(forms.every((form) => form && form.length <= 17), `${id}: ${forms}`);
        }
    }
});

test('numbers in words: as the rows made by hand have them, and never two alike', () => {
    for (const [language, [, id]] of Object.entries(AT)) {
        for (const { word, forms: [digits] } of LANGUAGE_KINDS[id].items.filter((item) => !item.set && Number(item.forms[0]) < 100)) assert.equal(inWords(language, Number(digits)), word);
        assert.equal(new Set(Array.from({ length: 100 }, (_, n) => inWords(language, n + 1))).size, 100);
    }
    const kind = LANGUAGE_KINDS.numberWord, item = itemsOf('numberWord', 'back').find(({ word }) => word === '36');
    assert.equal(questionOf(kind, item), 'Wie heißt die 36 auf Englisch?');
    assert.match(explained(kind, item, item.forms[0]), /^Die 36 heißt „thirty-six“\./);
});

test('answers stand only beside others of their sort: German beside German, days beside months at most', () => {
    const german = new Set([...DAYS.german, ...MONTHS.german]);
    for (const [language, [id]] of Object.entries(AT)) {
        const random = seeded(4), own = new Set([...DAYS[language], ...MONTHS[language]]), only = { id: `${language}:${id}`, subject: language, kind: id }, asked = new Set();
        for (let draw = 0; draw < 3000; draw++) {
            const task = newTask({ subject: language, grade: 4, random, only }), all = [...task.choices, ...(task.more ?? [])];
            asked.add(task.question);
            if (/auf Deutsch/.test(task.question)) assert.ok(all.every((one) => german.has(large(one)) || !own.has(one)), all.join());
            if (/kommt/.test(task.question)) assert.ok(all.every((one) => own.has(one)), all.join());
        }
        assert.ok(asked.size >= 70, `${language}: ${asked.size}`);
    }
});

test('Italian phrases lead back to German, and the two beside it mean something else', () => {
    const german = new Map(PHRASES.map(({ word, forms }) => [word, forms[0]])), back = itemsOf('italianPhrase', 'back');
    assert.equal(new Set(back.map(({ word }) => word)).size, back.length);
    for (const { word, forms: [right, ...wrong] } of back) {
        assert.equal(german.get(right), word);
        for (const other of wrong) assert.ok(german.has(other) && german.get(other) !== word, `${word}: ${other}`);
    }
    for (const { word, why, hint, forms } of itemsOf('italianPhrase', 'talk')) assert.ok(/[?!]$/.test(word) && new Set(forms).size === 3 && !why.includes('undefined') && !hint.includes('undefined'), word);
});

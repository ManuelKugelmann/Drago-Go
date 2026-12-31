import test from 'node:test';
import assert from 'node:assert/strict';
import { wordsMet } from '../src/games/words-met.js';
import { NOUNS, VERBS, ADJECTIVES } from '../src/data/words.js';
import { MORE_WORDS } from '../src/data/english.js';
import { THEMES_ITALIAN } from '../src/data/italianThemes.js';

const FIRST = [...NOUNS, ...VERBS, ...ADJECTIVES], THEMED = THEMES_ITALIAN.flatMap(({ words }) => words);
const GRADES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];

test('the words a class has met: lists that are not empty, every word in the language asked for and none from a later class', () => {
    for (const field of ['en', 'it']) for (const grade of GRADES) {
        const lists = wordsMet(field, grade);
        assert.ok(lists.length >= 3, `${field} ${grade}`);
        for (const list of lists) {
            assert.ok(list.length > 0, `${field} ${grade}: an empty list`);
            for (const word of list) assert.ok(word[field] && (word.from ?? 1) <= grade, `${field} ${grade}: ${word.de}`);
        }
    }
});

test('Italian keeps its first words in every class and takes the themes up to the class from class 5 on', () => {
    for (const grade of GRADES) {
        const met = wordsMet('it', grade).flat(), themed = THEMED.filter((word) => word.from <= grade);
        assert.equal(met.length, FIRST.length + themed.length, `class ${grade}`);
        for (const word of [...FIRST, ...themed]) assert.ok(met.includes(word), `class ${grade}: ${word.de}`);
    }
    assert.equal(wordsMet('it', 4).flat().length, FIRST.length);
    assert.equal(wordsMet('it', 13).flat().length, FIRST.length + THEMED.length);
    // one list for each theme: a word's wrong answers come out of its own theme
    for (const { grade, words } of THEMES_ITALIAN) assert.ok(wordsMet('it', grade).some((list) => list.length === words.length && list.every((word) => words.includes(word))));
});

test('English has the first words up to class 5 and the later ones from class 5 on, as the tasks do', () => {
    const later = MORE_WORDS.flat();
    for (const grade of GRADES) {
        const met = wordsMet('en', grade).flat();
        assert.equal(FIRST.every((word) => met.includes(word)), grade <= 5, `class ${grade}: the first words`);
        assert.equal(met.some((word) => later.includes(word)), grade >= 5, `class ${grade}: the later words`);
        if (grade >= 5) for (const word of later) assert.equal(met.includes(word), (word.from ?? 1) <= grade, `class ${grade}: ${word.de}`);
    }
});

test('the four games that deal words themselves know the Italian themes up to the class, and none of a later one', async () => {
    const [{ newRound: bridge }, { newBoard }, { newRound: sorting }, { createOrders }, { seeded }] = await Promise.all(['../src/games/bridge/rules.js', '../src/games/pairs/rules.js',
        '../src/games/articles/rules.js', '../src/games/slice/rules.js', './seeded.mjs'].map((file) => import(file)));
    const byPair = new Map(THEMED.map((word) => [`${word.de}=${word.it}`, word])), isFirst = (pair) => FIRST.some((word) => `${word.de}=${word.it}` === pair);
    // every game as the pairs of German and Italian it shows
    const DEALT = {
        bridge: (given) => bridge(given).words.map((word) => `${word.clue.replace(/^(der|die|das) /, '')}=${word.answer}`), // a noun is asked with its article
        pairs: (given) => newBoard(given).cards.filter((card) => card.side === 'answer').map((card) => `${card.value}=${card.text}`),
        sorting: (given) => sorting(given).items.map((item) => `${item.word}=${item.right}`),
        slice: (given) => createOrders({ ...given, closed: [] }).filter((order) => order.sign === 'passt zusammen')
            .flatMap((order) => order.items.filter((item) => item.right).map((item) => item.text.split('\n').reverse().join('='))),
    };
    for (const [game, dealt] of Object.entries(DEALT)) for (const grade of [4, 5, 9, 13]) {
        const themes = new Set();
        for (let seed = 1; seed <= 120; seed++) for (const pair of dealt({ subject: 'italian', grade, random: seeded(seed) })) {
            const word = byPair.get(pair);
            assert.ok(word || isFirst(pair), `${game}, class ${grade}: ${pair}`);
            if (word && !isFirst(pair)) { assert.ok(word.from <= grade, `${game}, class ${grade}: ${pair} is of class ${word.from}`); themes.add(word.theme); }
        }
        const open = THEMES_ITALIAN.filter((theme) => theme.grade <= grade).length;
        assert.ok(grade < 5 ? themes.size === 0 : themes.size >= open / 2, `${game}, class ${grade}: ${themes.size} of ${open} themes`);
    }
});

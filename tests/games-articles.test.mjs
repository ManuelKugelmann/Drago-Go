import test from 'node:test';
import assert from 'node:assert/strict';
import { WORDS, NEEDED, newRound, isRight, isWon } from '../src/games/articles/rules.js';
import { NOUNS, VERBS, ADJECTIVES } from '../src/data/words.js';
import { MORE_WORDS } from '../src/data/english.js';
import { THEMES_ITALIAN } from '../src/data/italianThemes.js';
import { LANGUAGE_BY_GRADE } from '../src/data/curriculum.js';
import { LONGEST_ON_A_SIGN, SORTS, SORTS_BY_GRADE } from '../src/data/sorts.js';
import { seeded } from './seeded.mjs';

const FIRST = [...NOUNS, ...VERBS, ...ADJECTIVES], THEMED = THEMES_ITALIAN.map(({ words }) => words);
const KIND_OF = new Map([...NOUNS.map((w) => [w.de, 'Nomen']), ...VERBS.map((w) => [w.de, 'Verb']), ...ADJECTIVES.map((w) => [w.de, 'Adjektiv'])]);

function rounds(subject, grade, count = 60) {
    const random = seeded(grade * 11 + subject.length);
    return Array.from({ length: count }, () => newRound({ subject, grade, random }));
}

function assertRound(round) {
    assert.ok(round.prompt);
    assert.equal(round.items.length, WORDS);
    assert.equal(new Set(round.items.map((item) => item.word)).size, WORDS, 'a word comes twice in a round');
    for (const item of round.items) {
        assert.equal(item.bins.length, 3, item.word);
        assert.equal(new Set(item.bins).size, 3, `${item.word}: ${item.bins}`);
        assert.deepEqual(item.bins.filter((bin) => isRight(item, bin)), [item.right], item.word);
        assert.ok(item.solved.includes(item.right) || item.solved === item.word, item.solved); // a sentence stays as it is
    }
}

test('German in grade 1 sorts nouns by article', () => {
    for (const round of rounds('german', 1)) {
        assertRound(round);
        for (const item of round.items) {
            assert.deepEqual(item.bins, ['der', 'die', 'das']);
            const noun = NOUNS.find((each) => item.word === `___ ${each.de}`);
            assert.equal(item.right, noun.article, item.word);
            assert.equal(item.solved, `${noun.article} ${noun.de}`);
        }
    }
});

test('German from grade 2 also sorts by kind of word', () => {
    for (const grade of [2, 3]) {
        const all = rounds('german', grade);
        const byKind = all.filter((round) => round.items[0].bins.includes('Nomen'));
        assert.ok(byKind.length > 0 && byKind.length < all.length, `grade ${grade}`);
        for (const round of all) assertRound(round);
        for (const round of byKind) {
            for (const item of round.items) assert.equal(item.right, KIND_OF.get(item.word), item.word);
        }
    }
});

test('German: every grade sorts what it has learnt, in three bins that stay, each with its share of the round, and says why after a miss', () => {
    for (let grade = 1; grade <= 13; grade++) {
        const { kinds } = SORTS_BY_GRADE.findLast(({ from }) => from <= grade), asked = new Set();
        for (const round of rounds('german', grade)) {
            assertRound(round);
            asked.add(round.prompt);
            assert.equal(new Set(round.items.map(({ bins }) => bins.join())).size, 1);
            for (const bin of round.items[0].bins) {
                assert.ok(round.items.filter(({ right }) => right === bin).length >= 3, `grade ${grade}, ${round.prompt}: ${bin}`);
                assert.ok(Math.max(...bin.split(' ').map((word) => word.length)) <= LONGEST_ON_A_SIGN, bin);
            }
            for (const item of round.items) assert.ok(item.why && item.why.length <= 100 && item.word.length <= 45, `${item.word}: ${item.why}`);
        }
        assert.deepEqual(asked, new Set(kinds.map((id) => SORTS[id].ask)), `grade ${grade}`);
    }
});

test('no kind of sorting comes before the tasks have begun with it', () => {
    for (const { from, kinds } of SORTS_BY_GRADE) for (const id of kinds) {
        const begins = LANGUAGE_BY_GRADE.german.find((level) => id in level.kinds)?.from;
        assert.ok(begins < from || from <= 2, `${id} in grade ${from}, in the tasks from ${begins}`);
    }
});

test('English and Italian sort a word to its translation, with wrong bins of the same kind', () => {
    for (const [subject, field, grade, words] of [['english', 'en', 3, FIRST], ['english', 'en', 5, [...FIRST, ...MORE_WORDS.flat().filter((word) => (word.from ?? 1) <= 5)]],
        ['english', 'en', 7, MORE_WORDS.flat().filter((word) => (word.from ?? 1) <= 7)], // no first words, none from grade 8
        ['english', 'en', 13, MORE_WORDS.flat()], ['italian', 'it', 3, FIRST], ['italian', 'it', 4, FIRST],
        ['italian', 'it', 9, [...FIRST, ...THEMED.flat().filter((word) => word.from <= 9)]]]) { // Italian keeps its first words, and has the themes up to the class
        const seen = new Set();
        for (const round of rounds(subject, grade)) {
            assertRound(round);
            for (const item of round.items) {
                const word = words.find((each) => each.de === item.word);
                assert.ok(word, `${subject} grade ${grade}: ${item.word}`);
                assert.equal(item.right, word[field]);
                const list = [NOUNS, VERBS, ADJECTIVES, ...MORE_WORDS, ...THEMED].find((each) => each.includes(word));
                for (const bin of item.bins) assert.ok(list.some((each) => each[field] === bin), `${item.word}: ${bin}`);
                seen.add(item.word);
            }
        }
        const usesMore = (subject === 'english' ? MORE_WORDS : THEMED).flat().some((word) => seen.has(word.de) && !FIRST.some((first) => first.de === word.de));
        assert.equal(usesMore, grade >= 5, `${subject} grade ${grade}`);
    }
});

test('a subject or grade without words of its own still gets a round', () => {
    for (const [subject, grade] of [['english', 1], ['italian', 2], ['math', 4], [undefined, undefined], ['german', 'abc']]) {
        assertRound(newRound({ subject, grade, random: seeded(2) }));
    }
});

test('the right bin is not always in the same place when the bins change', () => {
    const places = new Set(rounds('english', 4, 20).flatMap((round) => round.items.map((item) => item.bins.indexOf(item.right))));
    assert.deepEqual([...places].sort(), [0, 1, 2]);
});

test('a round is not won by tapping at random', () => {
    const choose = (n, k) => (k === 0 ? 1 : (choose(n, k - 1) * (n - k + 1)) / k);
    let chance = 0;
    for (let right = NEEDED; right <= WORDS; right++) chance += choose(WORDS, right) * (1 / 3) ** right * (2 / 3) ** (WORDS - right);
    assert.ok(chance < 0.01, `a random tapper wins ${(chance * 100).toFixed(2)} % of rounds`);
    assert.equal(isWon(NEEDED), true);
    assert.equal(isWon(NEEDED - 1), false);
});

test('the same draws give the same round, and no other chance is used', (t) => {
    t.mock.method(Math, 'random', () => {
        throw new Error('Math.random must not be used');
    });
    for (const subject of ['german', 'english', 'italian']) {
        assert.deepEqual(newRound({ subject, grade: 4, random: seeded(8) }), newRound({ subject, grade: 4, random: seeded(8) }));
        for (let step = 0; step <= 20; step++) assertRound(newRound({ subject, grade: 4, random: () => step / 20 }));
    }
});

test('from grade 9 an English round leans on the words of the upper grades: two earlier words at most', () => {
    const later = MORE_WORDS.flat();
    for (const [grade, most] of [[8, 10], [9, 2], [11, 2], [13, 2]]) {
        let early = 0;
        for (const round of rounds('english', grade)) {
            const old = round.items.filter((item) => (later.find((each) => each.de === item.word).from ?? 5) < 9).length;
            assert.ok(old <= most, `grade ${grade}: ${old} earlier words`);
            assert.equal(new Set(round.items.map((item) => item.word)).size, 10);
            for (const item of round.items) assert.equal(new Set(item.bins).size, 3, item.word);
            early += old;
        }
        assert.ok(early > 0);
    }
});

test('no sign says "right" or "wrong": such a word would look like the verdict', () => {
    for (const [subject, grade] of [['english', 3], ['english', 4], ['italian', 3], ['italian', 5]]) for (let seed = 1; seed <= 300; seed++) {
        for (const { word, bins } of newRound({ subject, grade, random: seeded(seed) }).items) assert.ok(![word, ...bins].some((text) => ['richtig', 'falsch', 'right', 'wrong', 'giusto', 'sbagliato'].includes(text)), `${word}: ${bins}`);
    }
});

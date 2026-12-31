import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { KNOWN, WORDS, WOBBLES_ALLOWED, gapsFor, isWon, newGame, newRound, stoneFor, tap } from '../src/games/bridge/rules.js';
import { NOUNS, VERBS, ADJECTIVES } from '../src/data/words.js';
import { DEFINITIONS } from '../src/data/definitions.js';
import { PICTURES } from '../src/data/pictures.js';
import { PLURALS } from '../src/data/german.js';
import { FOREIGN_WORDS, TERMS } from '../src/data/german-secondary.js';
import { MORE_WORDS } from '../src/data/english.js';
import { THEMES_ITALIAN } from '../src/data/italianThemes.js';
import { seeded } from './seeded.mjs';

const SUBJECTS = ['german', 'english', 'italian'];
const GRADES = [1, 2, 3, 4, 5, 8, 13];
const FIRST = [...NOUNS, ...VERBS, ...ADJECTIVES];

function rounds(subject, grade, count = 40) {
    const random = seeded(grade * 13 + subject.length);
    return Array.from({ length: count }, () => newRound({ subject, grade, random }));
}

/** The known words that fit the places of `word` when only the letters outside `gaps` stand there. */
function fitting(word, gaps) {
    const letters = [...word.toLowerCase()];
    return KNOWN.filter((other) => other.length === letters.length && other.every((letter, index) => gaps.includes(index) || letter === letters[index])).map((other) => other.join(''));
}

test('a round has six different words, each with the letters of its gaps among the stones and a few others', () => {
    for (const subject of SUBJECTS) {
        for (const grade of GRADES) {
            for (const round of rounds(subject, grade)) {
                assert.equal(round.words.length, WORDS, `${subject} ${grade}`);
                assert.equal(new Set(round.words.map((word) => word.answer)).size, WORDS);
                for (const word of round.words) {
                    const letters = [...word.answer].map(stoneFor);
                    assert.ok(letters.length >= 3 && /^\p{L}+$/u.test(word.answer), word.answer);
                    assert.ok(word.gaps.length >= 1 && word.gaps.every((index, at) => index >= 0 && index < letters.length && (at === 0 || index > word.gaps[at - 1])), `${word.answer}: gaps ${word.gaps}`);
                    const left = [...word.stones];
                    for (const letter of word.gaps.map((index) => letters[index])) assert.ok(left.includes(letter) && left.splice(left.indexOf(letter), 1), `${word.answer} lacks ${letter}`);
                    assert.equal(left.length, Math.max(grade <= 2 ? 2 : 3, 6 - word.gaps.length), `${word.answer}: stones that do not fit`);
                    assert.ok(left.every((letter) => !letters.includes(letter)), `${word.answer}: a spare stone would fit`);
                    assert.ok(word.stones.length <= 13, `${word.answer}: ${word.stones.length} stones`);
                    assert.ok(word.prompt && word.clue && word.solved.includes(word.answer));
                }
            }
        }
    }
});

test('the clue fits the subject and never shows the whole word', () => {
    for (const round of rounds('german', 1)) {
        for (const word of round.words) {
            const noun = NOUNS.find((each) => each.de === word.answer) ?? PICTURES.find((each) => each.word === word.answer && each.clear); // some painted things stand in no list of words
            assert.ok(noun && [...word.answer].length <= 5, word.answer);
            assert.equal(word.lead, noun.article);
            assert.ok(DEFINITIONS.some((each) => each.word === word.answer && each.clue === word.clue), word.clue);
            assert.ok(!word.gaps.includes(0) && word.gaps.length < [...word.answer].length, `${word.answer}: the first letter stands there`);
        }
    }
    const described = rounds('german', 4).flatMap((round) => round.words).filter((word) => word.prompt === 'Was ist das?');
    assert.ok(described.length > 0);
    for (const word of described) {
        assert.ok(DEFINITIONS.some((each) => each.word === word.answer && each.clue === word.clue), word.clue);
        assert.equal(word.gaps.length, [...word.answer].length, 'the whole word is built');
    }
    const plural = rounds('german', 4).flatMap((round) => round.words).filter((word) => word.prompt.includes('Mehrzahl'));
    assert.ok(plural.length > 0);
    for (const word of plural) assert.ok(PLURALS.some((each) => each.forms[0] === word.answer && word.clue.startsWith(each.word)) && !word.clue.includes(word.answer));
    for (const [subject, field] of [['english', 'en'], ['italian', 'it']]) {
        for (const grade of [3, 5, 9]) {
            const later = (subject === 'english' ? MORE_WORDS : THEMES_ITALIAN.map(({ words }) => words)).flat().filter((each) => (each.from ?? 1) <= grade);
            for (const word of rounds(subject, grade).flatMap((round) => round.words)) {
                const known = [...(subject === 'italian' || grade <= 5 ? FIRST : []), ...(grade >= 5 ? later : [])].find((each) => each[field] === word.answer && word.clue.endsWith(each.de));
                assert.ok(known, `${subject} ${grade}: ${word.clue} -> ${word.answer}`);
                assert.notEqual(word.answer.toLowerCase(), known.de.toLowerCase(), 'a word that only has to be copied');
            }
        }
        // before their own words start they build German nouns (the list of games keeps them on maths there anyway)
        assert.ok(rounds(subject, 1, 3).flatMap((round) => round.words).every((word) => NOUNS.some((noun) => noun.de === word.answer) || PICTURES.some((thing) => thing.word === word.answer)));
    }
});

// The owner met "der St___": Stern, Stuhl, Stift and Stein all fit, and only one of them counted.
test('a word with gaps fits no other word we know, whichever letters are left out', () => {
    const random = seeded(77);
    for (const { de } of NOUNS) {
        for (let turn = 0; turn < 60; turn++) {
            const gaps = gapsFor(random, de);
            assert.ok(gaps.length >= 1 && !gaps.includes(0), `${de}: gaps ${gaps}`);
            assert.deepEqual(fitting(de, gaps), [de.toLowerCase()], `${de} with gaps at ${gaps}`);
        }
    }
    // without the rule "St___" would be open to four words; with it the letters that stay tell them apart
    for (const other of ['stein', 'stern', 'stift', 'stuhl']) assert.ok(fitting('Stein', [2, 3, 4]).includes(other), other);
    // in whole rounds too, for every subject that builds German nouns
    for (const grade of GRADES) {
        for (const word of rounds('german', grade).flatMap((round) => round.words)) {
            if (word.gaps.length < [...word.answer].length) assert.deepEqual(fitting(word.answer, word.gaps), [word.answer.toLowerCase()]);
        }
    }
});

test('from class 7 on foreign words are built, with some letters there, and terms of the German lessons a year after they were learnt', () => {
    for (let grade = 7; grade <= 13; grade++) {
        const words = rounds('german', grade, 60).flatMap((round) => round.words);
        for (const word of words) {
            const foreign = FOREIGN_WORDS.find((each) => each.word === word.answer && word.clue === `„${each.forms[0]}“`), term = TERMS.find((each) => each.forms[0] === word.answer && each.word === word.clue);
            assert.ok(foreign || term?.from < grade, `grade ${grade}: ${word.clue} -> ${word.answer}`);
            assert.ok(!word.gaps.includes(0) && word.gaps.length < [...word.answer].length, word.answer);
        }
        assert.ok(new Set(words.map(({ answer }) => answer)).size >= 50, `grade ${grade}`);
    }
});

test('a clue never stands for two different answers', () => {
    for (const subject of SUBJECTS) {
        for (const grade of GRADES) {
            const answers = new Map();
            for (const word of rounds(subject, grade, 120).flatMap((round) => round.words)) {
                const clue = `${word.prompt}|${word.lead ?? ''}|${word.clue}`;
                assert.equal(answers.get(clue) ?? word.answer, word.answer, `${subject} ${grade}: "${word.clue}" asks for two words`);
                answers.set(clue, word.answer);
            }
        }
    }
});

test('the right stone lays a letter, the last letter a plank, the last plank the bridge; a wrong stone only wobbles', () => {
    const round = newRound({ subject: 'german', grade: 2, random: seeded(5) });
    let game = newGame(round);
    const wanted = (state) => { const word = state.round.words[state.current]; return stoneFor([...word.answer][word.gaps[state.laid]]); };
    const rightStone = (state) => state.round.words[state.current].stones.findIndex((stone, index) => !state.used.includes(index) && stone === wanted(state));
    const wrongStone = (state) => state.round.words[state.current].stones.findIndex((stone, index) => !state.used.includes(index) && stone !== wanted(state));
    const wobbled = tap(game, wrongStone(game));
    assert.deepEqual([wobbled.result, wobbled.state.wobbles, wobbled.state.laid, wobbled.state.used.length], ['wobble', 1, 0, 0]);
    const first = rightStone(game);
    let step = tap(game, first);
    assert.equal(step.result, 'letter');
    assert.equal(tap(step.state, first).result, 'none', 'a used stone is gone');
    for (const bad of [-1, 99, 1.5, undefined]) assert.equal(tap(game, bad).result, 'none');
    const results = [];
    for (let turn = 0; turn < 200 && !game.done; turn++) {
        step = tap(game, rightStone(game));
        game = step.state;
        results.push(step.result);
    }
    assert.equal(results.filter((result) => result === 'plank').length, WORDS - 1);
    assert.equal(results.at(-1), 'bridge');
    assert.equal(results.length, round.words.reduce((sum, word) => sum + word.gaps.length, 0), 'only the gaps are tapped');
    assert.ok(round.words.some((word) => word.gaps.length < [...word.answer].length), 'a round of grade 2 has a word with letters that stand there');
    assert.ok(game.done && isWon(game));
    assert.equal(tap(game, 0).result, 'none');
    assert.equal(isWon({ ...game, wobbles: WOBBLES_ALLOWED }), true);
    assert.equal(isWon({ ...game, wobbles: WOBBLES_ALLOWED + 1 }), false);
    assert.equal(isWon(newGame(round)), false);
});

// Plays a round by choosing stones with `choose(state, word, free stones) -> index`. -> the finished game
function playRound(round, choose) {
    let game = newGame(round);
    for (let turn = 0; turn < 5000 && !game.done; turn++) {
        const word = game.round.words[game.current];
        const free = word.stones.map((_, index) => index).filter((index) => !game.used.includes(index));
        game = tap(game, choose(game, word, free)).state;
    }
    return game;
}

test('tapping blindly does not win; a child who knows the words does, even with a slip now and then', () => {
    for (const subject of SUBJECTS) {
        for (const grade of [1, 3, 6]) {
            const random = seeded(grade * 101 + subject.length);
            let blind = 0, careful = 0, knows = 0, wobbles = 0;
            const ROUNDS = 1500;
            for (let n = 0; n < ROUNDS; n++) {
                const round = newRound({ subject, grade, random });
                // taps any free stone
                const first = playRound(round, (game, word, free) => free[Math.floor(random() * free.length)]);
                assert.ok(first.done);
                wobbles += first.wobbles;
                if (isWon(first)) blind += 1;
                // taps any free stone, but never twice the one that just wobbled at this letter
                let tried = [], at = '';
                const second = playRound(round, (game, word, free) => {
                    const here = `${game.current}:${game.laid}`;
                    if (here !== at) { at = here; tried = []; }
                    const open = free.filter((index) => !tried.includes(index));
                    const index = open[Math.floor(random() * open.length)];
                    tried.push(index);
                    return index;
                });
                if (isWon(second)) careful += 1;
                // knows the word, slips on one letter in twenty
                const third = playRound(round, (game, word, free) => {
                    const right = free.find((index) => word.stones[index] === stoneFor([...word.answer][word.gaps[game.laid]]));
                    return random() < 0.05 ? free[Math.floor(random() * free.length)] : right;
                });
                if (isWon(third)) knows += 1;
            }
            assert.equal(blind, 0, `${subject} ${grade}: blind tapping won ${blind} of ${ROUNDS}`);
            assert.ok(careful <= ROUNDS * 0.002, `${subject} ${grade}: careful blind tapping won ${careful} of ${ROUNDS}`);
            assert.ok(knows >= ROUNDS * 0.97, `${subject} ${grade}: a child who knows the words won only ${knows} of ${ROUNDS}`);
            assert.ok(wobbles / ROUNDS > WOBBLES_ALLOWED * 4, `${subject} ${grade}: blind tapping wobbles ${(wobbles / ROUNDS).toFixed(0)} times a round`);
        }
    }
});

test('the bridge rules stay pure', () => {
    const source = readFileSync(new URL('../src/games/bridge/rules.js', import.meta.url), 'utf8');
    assert.ok(!/Math\.random|Date\.now|document\.|window\./.test(source));
});

test('every noun has a definition that is short, fits one word only and does not give its word away', () => {
    assert.deepEqual(NOUNS.filter((noun) => !DEFINITIONS.some((each) => each.word === noun.de)).map((noun) => noun.de), []);
    assert.equal(new Set(DEFINITIONS.map((each) => each.word)).size, DEFINITIONS.length, 'a word is described twice');
    assert.equal(new Set(DEFINITIONS.map((each) => each.clue.toLowerCase())).size, DEFINITIONS.length, 'two words share a clue');
    for (const { word, clue } of DEFINITIONS) {
        assert.ok(NOUNS.some((noun) => noun.de === word) || PICTURES.some((one) => one.word === word && one.clear && one.article), `${word} is neither in words.js nor painted`);
        assert.ok(clue.split(/\s+/).length <= 8 && /[.!?]$/.test(clue), `${word}: ${clue}`);
        assert.ok(!clue.toLowerCase().includes(word.toLowerCase()), `${word} stands in its own clue`);
    }
});

test('classes 1 and 2: a described German noun that is painted and has one name only brings its picture for the sign, four words of a round in class 1 and three in class 2; later, and words that are translated, none', () => {
    const pictureOf = new Map(PICTURES.filter(({ clear, article }) => clear && article).map(({ word, picture }) => [word, picture]));
    assert.ok(!pictureOf.has('Karotte') && !pictureOf.has('Kirschen') && pictureOf.has('Apfel'), 'a carrot is a Möhre to many, and cherries are several');
    for (const subject of SUBJECTS) {
        for (const grade of GRADES) {
            const random = seeded(grade * 7 + subject.length), made = Array.from({ length: 80 }, () => newRound({ subject, grade, random }).words), words = made.flat();
            for (const round of made) assert.equal(round.filter((word) => word.picture).length, { 1: 4, 2: 3 }[grade] ?? 0, `${subject} ${grade}: ${round.map((word) => word.answer)}`);
            const early = grade <= 2; // English and Italian dragons build German nouns, too, before their first words
            for (const word of words) {
                assert.equal(word.picture, early && /^(Was|Welches Wort) ist das\?$/.test(word.prompt) ? pictureOf.get(word.answer) : undefined, `${subject} ${grade} ${word.answer}`);
                assert.ok(word.clue, 'the words stay, for a picture that does not come');
            }
            if (!early) continue;
            assert.ok(new Set(words.filter((word) => word.picture).map((word) => word.answer)).size >= 20, `${subject} ${grade}`);
            // they are few in the list of words: unmixed, the written clues would all come first
            const first = made.filter((round) => round[0].picture).length;
            assert.ok(first > made.length * 0.4 && first < made.length, `${subject} ${grade}: ${first} of ${made.length} rounds begin with a painted word`);
        }
    }
});

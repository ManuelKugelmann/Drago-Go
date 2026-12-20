import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { WORDS, WOBBLES_ALLOWED, isWon, newGame, newRound, stoneFor, tap } from '../src/games/bridge/rules.js';
import { NOUNS, VERBS, ADJECTIVES } from '../src/data/words.js';
import { DEFINITIONS } from '../src/data/definitions.js';
import { PLURALS } from '../src/data/german.js';
import { MORE_WORDS } from '../src/data/english.js';
import { seeded } from './seeded.mjs';

const SUBJECTS = ['german', 'english', 'italian'];
const GRADES = [1, 2, 3, 4, 5, 8, 13];
const FIRST = [...NOUNS, ...VERBS, ...ADJECTIVES];

function rounds(subject, grade, count = 40) {
    const random = seeded(grade * 13 + subject.length);
    return Array.from({ length: count }, () => newRound({ subject, grade, random }));
}

test('a round has six different words, each with all its letters among the stones and a few others', () => {
    for (const subject of SUBJECTS) {
        for (const grade of GRADES) {
            for (const round of rounds(subject, grade)) {
                assert.equal(round.words.length, WORDS, `${subject} ${grade}`);
                assert.equal(new Set(round.words.map((word) => word.answer)).size, WORDS);
                for (const word of round.words) {
                    const letters = [...word.answer].map(stoneFor);
                    assert.ok(letters.length >= 3 && /^\p{L}+$/u.test(word.answer), word.answer);
                    const left = [...word.stones];
                    for (const letter of letters) assert.ok(left.includes(letter) && left.splice(left.indexOf(letter), 1), `${word.answer} lacks ${letter}`);
                    assert.equal(left.length, grade <= 2 ? 2 : 3);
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
            const noun = NOUNS.find((each) => each.de === word.answer);
            assert.ok(noun && [...word.answer].length <= 5, word.answer);
            const [article, gaps] = word.clue.split(' ');
            assert.equal(article, noun.article);
            assert.equal(gaps.length, word.answer.length);
            assert.equal(gaps[0], word.answer[0]);
            assert.ok(gaps.includes('_') && [...gaps].every((sign, index) => sign === '_' || sign === word.answer[index]), word.clue);
        }
    }
    const described = rounds('german', 4).flatMap((round) => round.words).filter((word) => word.prompt === 'Was ist das?');
    assert.ok(described.length > 0);
    for (const word of described) assert.ok(DEFINITIONS.some((each) => each.word === word.answer && each.clue === word.clue), word.clue);
    const plural = rounds('german', 4).flatMap((round) => round.words).filter((word) => word.prompt.includes('Mehrzahl'));
    assert.ok(plural.length > 0);
    for (const word of plural) assert.ok(PLURALS.some((each) => each.forms[0] === word.answer && word.clue.startsWith(each.word)) && !word.clue.includes(word.answer));
    for (const [subject, field] of [['english', 'en'], ['italian', 'it']]) {
        for (const grade of [3, 5]) {
            for (const word of rounds(subject, grade).flatMap((round) => round.words)) {
                const known = [...FIRST, ...(subject === 'english' && grade >= 5 ? MORE_WORDS.flat() : [])].find((each) => each[field] === word.answer && word.clue.endsWith(each.de));
                assert.ok(known, `${subject} ${grade}: ${word.clue} -> ${word.answer}`);
                assert.notEqual(word.answer.toLowerCase(), known.de.toLowerCase(), 'a word that only has to be copied');
            }
        }
        // before their own words start they build German nouns (the list of games keeps them on maths there anyway)
        assert.ok(rounds(subject, 1, 3).flatMap((round) => round.words).every((word) => NOUNS.some((noun) => noun.de === word.answer)));
    }
});

test('the right stone lays a letter, the last letter a plank, the last plank the bridge; a wrong stone only wobbles', () => {
    const round = newRound({ subject: 'german', grade: 2, random: seeded(5) });
    let game = newGame(round);
    const rightStone = (state) => { const word = state.round.words[state.current]; return word.stones.findIndex((stone, index) => !state.used.includes(index) && stone === stoneFor([...word.answer][state.laid])); };
    const wrongStone = (state) => { const word = state.round.words[state.current]; return word.stones.findIndex((stone, index) => !state.used.includes(index) && stone !== stoneFor([...word.answer][state.laid])); };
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
    assert.equal(results.length, round.words.reduce((sum, word) => sum + [...word.answer].length, 0));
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
                    const right = free.find((index) => word.stones[index] === stoneFor([...word.answer][game.laid]));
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

test('every definition is short, fits one word only and does not give its word away', () => {
    assert.ok(DEFINITIONS.length >= 48);
    assert.equal(new Set(DEFINITIONS.map((each) => each.word)).size, DEFINITIONS.length, 'a word is described twice');
    assert.equal(new Set(DEFINITIONS.map((each) => each.clue.toLowerCase())).size, DEFINITIONS.length, 'two words share a clue');
    for (const { word, clue } of DEFINITIONS) {
        assert.ok(NOUNS.some((noun) => noun.de === word), `${word} is not in words.js`);
        assert.ok(clue.split(/\s+/).length <= 8 && /[.!?]$/.test(clue), `${word}: ${clue}`);
        assert.ok(!clue.toLowerCase().includes(word.toLowerCase()), `${word} stands in its own clue`);
    }
});

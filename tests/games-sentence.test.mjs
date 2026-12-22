import test from 'node:test';
import assert from 'node:assert/strict';
import { SENTENCES, SENTENCE_HINTS } from '../src/data/sentences.js';
import { GAMES } from '../src/games/games.js';
import { CHECKS, NEEDED, ROUND, isRight, isWon, newRound, rightOrders, written } from '../src/games/sentence/rules.js';
import { seeded } from './seeded.mjs';

// What fits the screen of a small phone, measured in the page (game-check, sentenceFit).
const MOST_TILES = 6, LONGEST_TILE = 15, MOST_LETTERS = 40, LONGEST_MEANING = 45;
const LEAST_LOOSE = 4; // with three loose tiles a blind tapper is right within two checks one time in three

const game = GAMES.find((each) => each.id === 'sentence');
const startOf = (subject) => game.fromGradeFor?.[subject] ?? game.fromGrade;

test('every sentence row is whole: tiles, end mark, hint, source, bands, and it fits a small phone', () => {
    for (const [subject, rows] of Object.entries(SENTENCES)) {
        assert.ok(game.subjects.includes(subject), subject);
        for (const row of rows) {
            const name = `${subject}: ${row.tiles.join(' ')}`;
            assert.ok(Number.isInteger(row.from) && row.from >= 1 && (row.to ?? 13) >= row.from && (row.to ?? 13) <= 13, name);
            assert.ok(['.', '?', '!'].includes(row.end), name);
            assert.ok(SENTENCE_HINTS[row.kind], `${name}: no hint for ${row.kind}`);
            assert.ok(row.source, name);
            assert.ok(row.tiles.length <= MOST_TILES && row.tiles.length - (row.pinned ?? 0) >= LEAST_LOOSE, `${name}: tiles`);
            for (const tile of row.tiles) assert.ok(tile.trim() === tile && tile.length > 0 && tile.length <= LONGEST_TILE && !/[.?!]$/.test(tile), `${name}: tile "${tile}"`);
            assert.ok(row.tiles.join('').length <= MOST_LETTERS, `${name}: ${row.tiles.join('').length} letters`);
            assert.ok(!row.de || row.de.length <= LONGEST_MEANING, name);
            assert.equal(Boolean(row.de), subject !== 'german', `${name}: the meaning is for the foreign languages`);
        }
    }
    for (const line of Object.values(SENTENCE_HINTS)) assert.ok(line.length <= 80, line);
});

test('every other right order is a real other order that keeps the pinned tiles', () => {
    for (const rows of Object.values(SENTENCES)) {
        for (const row of rows) {
            const orders = rightOrders(row);
            for (const order of row.also ?? []) {
                assert.deepEqual([...order].sort((a, b) => a - b), row.tiles.map((_, index) => index), row.tiles.join(' '));
                for (let index = 0; index < (row.pinned ?? 0); index++) assert.equal(order[index], index, row.tiles.join(' '));
            }
            assert.equal(new Set(orders.map((order) => order.join('|'))).size, orders.length, `${row.tiles.join(' ')}: an order twice`);
        }
    }
});

test('every grade the game is offered in has a full round of different sentences', () => {
    for (const subject of game.subjects) {
        for (let grade = startOf(subject); grade <= 13; grade++) {
            const random = seeded(grade * 3 + subject.length);
            for (let i = 0; i < 20; i++) {
                const { sentences } = newRound({ subject, grade, random });
                assert.equal(sentences.length, ROUND, `${subject} ${grade}`);
                assert.equal(new Set(sentences.map((each) => each.solved)).size, ROUND);
                for (const sentence of sentences) {
                    assert.equal(sentence.fixed.length + sentence.loose.length, sentence.places);
                    assert.ok(sentence.hint);
                    assert.ok(!isRight(sentence, [...sentence.fixed, ...sentence.loose]), `${sentence.solved} lies solved`);
                    for (const order of sentence.orders) assert.ok(isRight(sentence, order));
                }
            }
        }
    }
    assert.deepEqual(newRound({ subject: 'math', grade: 3, random: seeded(1) }).sentences, []);
});

test('checking goes by the words, and the sentence is written with a capital and its end mark', () => {
    const sentence = { orders: [['das', 'ist', 'das', 'Haus'], ['ist', 'das', 'das', 'Haus']] };
    assert.ok(isRight(sentence, ['das', 'ist', 'das', 'Haus']));
    assert.ok(isRight(sentence, ['ist', 'das', 'das', 'Haus']));
    assert.ok(!isRight(sentence, ['das', 'das', 'ist', 'Haus']));
    assert.ok(!isRight(sentence, ['das', 'ist', 'das']));
    assert.equal(written(['morgen', 'gehe', 'ich', 'in', 'den Zoo'], '.'), 'Morgen gehe ich in den Zoo.');
    assert.equal(written(['I', 'do', 'not', 'like', 'spiders'], '.'), 'I do not like spiders.');
    assert.equal(written(['ich bleibe,', 'weil', 'es', 'regnet'], '.'), 'Ich bleibe, weil es regnet.');
});

// A round played by the rules: each sentence gets CHECKS orders; -> how many were right in time.
function play(round, random, knows) {
    let right = 0;
    for (const sentence of round.sentences) {
        for (let check = 0; check < CHECKS; check++) {
            const order = knows ? sentence.orders[Math.floor(random() * sentence.orders.length)]
                : [...sentence.fixed, ...sentence.loose.map((text) => [random(), text]).sort((a, b) => a[0] - b[0]).map(([, text]) => text)];
            if (isRight(sentence, order)) { right += 1; break; }
        }
    }
    return right;
}

test('who knows the order wins every round; laying the tiles blindly does not', () => {
    assert.ok(isWon(NEEDED) && !isWon(NEEDED - 1));
    for (const subject of game.subjects) {
        for (let grade = startOf(subject); grade <= 13; grade++) {
            const random = seeded(grade * 17 + subject.length);
            let knowing = 0, blind = 0;
            for (let i = 0; i < 300; i++) {
                if (isWon(play(newRound({ subject, grade, random }), random, true))) knowing += 1;
                if (isWon(play(newRound({ subject, grade, random }), random, false))) blind += 1;
            }
            assert.equal(knowing, 300, `${subject} ${grade}`);
            assert.ok(blind / 300 < 0.05, `${subject} ${grade}: blind wins ${blind / 300}`);
        }
    }
});

test('every hint belongs to a kind that some row uses', () => {
    const used = new Set(Object.values(SENTENCES).flatMap((rows) => rows.map((row) => row.kind)));
    assert.deepEqual(Object.keys(SENTENCE_HINTS).filter((kind) => !used.has(kind)), []);
});

test('a wrong order is told by its first tile out of place, against the right order nearest to it', async () => {
    const { mistake } = await import('../src/games/sentence/rules.js');
    const sentence = { orders: [['der', 'Hund', 'frisst', 'einen', 'großen', 'Knochen'], ['einen', 'großen', 'Knochen', 'frisst', 'der', 'Hund']] };
    assert.deepEqual(mistake(sentence, ['der', 'Hund', 'frisst', 'einen', 'Knochen', 'großen']), { tile: 'großen', after: 'einen', place: 4 });
    assert.deepEqual(mistake(sentence, ['Hund', 'der', 'frisst', 'einen', 'großen', 'Knochen']), { tile: 'der', after: null, place: 0 });
    // nearer to the second right order: the hint leads there, not back to the first
    assert.deepEqual(mistake(sentence, ['einen', 'großen', 'Knochen', 'frisst', 'Hund', 'der']), { tile: 'der', after: 'frisst', place: 4 });
    assert.equal(mistake(sentence, sentence.orders[1]), null);
    // every row of the game: any wrong order gets a hint whose tile really lies elsewhere
    for (const subject of ['german', 'english', 'italian']) {
        for (let grade = 2; grade <= 13; grade++) {
            for (const each of newRound({ subject, grade, random: seeded(grade) }).sentences) {
                const wrong = [...each.fixed, ...each.loose];
                if (isRight(each, wrong)) continue;
                const told = mistake(each, wrong);
                assert.ok(told && wrong[told.place] !== told.tile, each.solved);
                if (told.after) assert.equal(wrong[told.place - 1], told.after, each.solved);
            }
        }
    }
});

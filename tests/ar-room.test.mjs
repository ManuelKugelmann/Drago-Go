import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { eachFor, goodGuess, guesses, newPlan, onPicture, onScreen, scattered, tripsFor, tripsOf, wordQuestion } from '../src/ar/room/rules.js';
import { LEAST, MOST, ROOM_KINDS, ROOM_TEXT } from '../src/data/room.js';

const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} is not ${b}`);
function chance(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), a | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const counts = Array.from({ length: MOST - LEAST + 1 }, (_, i) => LEAST + i), grades = Array.from({ length: 13 }, (_, i) => i + 1);

test('every plan has questions with exactly one right answer among two to four', () => {
    for (const grade of grades) for (const count of counts) for (const subject of ['math', 'german', 'english', 'italian']) for (const { id } of ROOM_KINDS) {
        const plan = newPlan({ kind: id, count, grade, subject, random: chance(grade * 1000 + count * 10 + id.length) }), where = `grade ${grade}, ${count} ${id}, ${subject}`;
        assert.ok(plan.questions.length >= 1 && plan.questions.length <= 2, where);
        assert.equal(plan.trips, Math.ceil(count / plan.each), where);
        for (const { text, answer, choices } of plan.questions) {
            assert.equal(choices.filter((one) => one === answer).length, 1, `${where}: ${text}`);
            assert.equal(new Set(choices).size, choices.length, where);
            assert.ok(choices.length >= 2 && choices.length <= 4, `${where}: ${choices}`);
            assert.ok(!/undefined|NaN/.test(text + choices), `${where}: ${text}`);
        }
    }
});

test('the sums are right', () => {
    for (let seed = 1; seed < 200; seed++) {
        const count = LEAST + (seed % (MOST - LEAST + 1)), grade = 1 + (seed % 7), { each, trips, questions } = newPlan({ kind: 'books', count, grade, subject: 'math', random: chance(seed) });
        for (const { id, answer, gone, steps } of questions) {
            const right = { left: () => count - gone, trips: () => trips, steps: () => trips * steps, fraction: () => null, percent: () => `${Math.round((100 * each) / count)} %` }[id]();
            if (right != null) assert.equal(answer, String(right)); else { const [a, b] = answer.split('/').map(Number); near(a / b, each / count); }
        }
    }
});

test('nobody walks more often than six times', () => {
    for (const grade of grades) for (const count of counts) assert.ok(tripsFor(count, eachFor(count, grade, chance(count))) <= 6);
});

test('the ways take all things, so many at a time, neighbours together', () => {
    const places = [{ x: 0.1, y: 0.1 }, { x: 0.9, y: 0.9 }, { x: 0.15, y: 0.12 }, { x: 0.85, y: 0.9 }, { x: 0.5, y: 0.5 }];
    const trips = tripsOf(places, 2);
    assert.equal(trips[0], trips[2]);
    assert.equal(trips.filter((one) => one === 0).length, 2);
    assert.equal(Math.max(...trips), 2);
    assert.ok(trips.every((one) => one >= 0));
    assert.deepEqual(tripsOf([], 2), []);
});

test('a guess is good when no other one was nearer', () => {
    assert.ok(goodGuess(3, 2) && goodGuess(6, 7) && goodGuess(10, 12) && !goodGuess(3, 9));
    for (const count of counts) assert.ok(guesses.some((guess) => goodGuess(guess, count)));
});

test('a language dragon asks for a word, from grade 5 no article any more', () => {
    assert.equal(wordQuestion({ kind: 'books', subject: 'german', grade: 2, random: chance(1) }).answer, 'das');
    assert.equal(wordQuestion({ kind: 'books', subject: 'german', grade: 5, random: chance(1) }), null);
    assert.equal(wordQuestion({ kind: 'pens', subject: 'italian', grade: 7, random: chance(1) }).answer, 'matite');
    assert.equal(wordQuestion({ kind: 'pens', subject: 'math', grade: 3, random: chance(1) }), null);
});

test('a mark stays on its thing when the window changes its shape', () => {
    for (const screen of [[390, 780], [780, 360], [246, 437]]) {
        const at = onScreen({ u: 0.4, v: 0.55 }, [1280, 960], screen), back = onPicture(at, [1280, 960], screen);
        near(back.u, 0.4);
        near(back.v, 0.55);
    }
});

test('without a picture the things lie apart on the ground', () => {
    for (const count of counts) {
        const places = scattered(count, chance(count));
        assert.equal(places.length, count);
        for (const { x, y } of places) assert.ok(x > 0 && x < 1 && y > 0 && y < 1);
    }
});

test('no word of the screen says that a room is untidy', () => {
    const words = Object.values(ROOM_TEXT).flatMap((one) => (typeof one === 'string' ? [one] : Array.isArray(one) ? one : []));
    for (const word of words) assert.ok(!/unordentlich|chaos|schmutzig|noch nicht|unaufgeräumt/i.test(word), word);
});

test('the pictures of the room are never written, read out or sent', () => {
    for (const name of ['picture.js', 'room.js']) {
        const code = readFileSync(new URL(`../src/ar/room/${name}`, import.meta.url), 'utf8');
        assert.doesNotMatch(code, /toDataURL|toBlob|convertToBlob|getImageData|captureStream|\bsave\(|\bupdate\(|fetch\(|sendBeacon|caches|indexedDB|localStorage|MediaRecorder/, name);
    }
});

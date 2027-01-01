// How a written question is said aloud (src/voice/spoken.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { spoken } from '../src/voice/spoken.js';
import { questionText } from '../src/tasks/question.js';
import { newTask } from '../src/tasks/tasks.js';
import { seeded } from '../src/dragons/random.js';

const said = (text, subject = 'math') => spoken(text, subject).map(({ words, tag }) => (tag === 'de' ? words : `${tag}: ${words}`));

test('signs of maths become words', () => {
    const SAID = {
        '7 · 8 = ?': 'Wie viel ist 7 mal 8?', '216 : 9 = ?': 'Wie viel ist 216 geteilt durch 9?', '45 − 18 + 2 = ?': 'Wie viel ist 45 minus 18 plus 2?', '3 + ? = 10': '3 plus wie viel ist 10', '? · 6 = 42': 'wie viel mal 6 ist 42',
        '−17 − (−14) = ?': 'Wie viel ist minus 17 minus (minus 14)?', '103 982 auf Zehntausender gerundet = ?': '103982 auf Zehntausender gerundet ist gleich?', '2/11 − 1/11 = ?': 'Wie viel ist 2 Elftel minus ein Elftel?',
        '15/20 = ?/4': '15 20stel ist wie viele Viertel', 'x² − 9x = 0': 'x hoch 2 minus 9x ist 0', '20 ct + 5 ct = ?': 'Wie viel ist 20 Cent plus 5 Cent?', 'Eine Karte kostet 10 €.': 'Eine Karte kostet 10 Euro.', '75 % von 260 = ?': '75 Prozent von 260 ist gleich?',
        '2¾ kg = ?': '2 drei Viertel Kilogramm ist gleich?', 'Das Verhältnis ist 3:4.': 'Das Verhältnis ist 3:4.'
    };
    for (const [written, words] of Object.entries(SAID)) assert.deepEqual(said(written), [words], written);
});

test('a gap is a pause, brackets round a part of a sentence are not said, every line is a sentence of its own', () => {
    assert.deepEqual(said('Was passt?\nWir haben den Hund Bello ___.', 'german'), ['Was passt?', 'Wir haben den Hund Bello ….']);
    assert.deepEqual(said('Welches Satzglied?\nSie leiht [ihrem Bruder] das Rad.', 'german'), ['Welches Satzglied?', 'Sie leiht ihrem Bruder das Rad.']);
});

test('words of another language go to a voice that knows it', () => {
    assert.deepEqual(said('Was heißt „butterfly“ auf Deutsch?', 'english'), ['Was heißt', 'en: butterfly', 'auf Deutsch?']);
    assert.deepEqual(said('Was heißt „Schnecke“ auf Englisch?', 'english'), ['Was heißt Schnecke auf Englisch?']);
    assert.deepEqual(said('What is true?\nThe sand falls ___.', 'english'), ['en: What is true?', 'en: The sand falls ….']);
    assert.deepEqual(said('Welche Antwort passt?\n„A che ora mangi?“', 'italian'), ['Welche Antwort passt?', 'it: A che ora mangi?']);
});

test('every question of the first classes is said without a sign that a voice would stumble over', () => {
    const random = seeded(7);
    for (const subject of ['math', 'german', 'english', 'italian']) for (const grade of [1, 2, 3, 4]) for (let i = 0; i < 150; i++) {
        const text = questionText(newTask({ subject, grade, random, recent: [], shown: () => true })), parts = spoken(text, subject);
        assert.ok(parts.length && parts.every(({ words }) => words), text);
        assert.doesNotMatch(parts.filter(({ tag }) => tag === 'de').map(({ words }) => words).join(' '), /[·=+−_√²³]| : \d/, text);
    }
});

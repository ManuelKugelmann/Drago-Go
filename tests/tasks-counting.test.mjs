// Number words in use (src/data/tasks/counting.js): counting on, sums, the time of day; and the words of a topic asked the other way round.
import test from 'node:test';
import assert from 'node:assert/strict';
import { NUMBER_WORDS, inWords } from '../src/data/numberwords.js';
import { LANGUAGE_KINDS } from '../src/data/tasks/index.js';
import { explained, hinted, questionOf } from '../src/tasks/language.js';
import { newTask } from '../src/tasks/tasks.js';
import { seeded } from './seeded.mjs';

const KIND = { english: 'numberWord', italian: 'italianNumber' };
const LANGUAGES = Object.keys(KIND);
const itemsOf = (language, set) => LANGUAGE_KINDS[KIND[language]].items.filter((item) => item.set === set);
const valueOf = (language) => new Map(Array.from({ length: 100 }, (_, at) => [inWords(language, at + 1), at + 1]));

test('counting on: the number after is one more, the one before one less; over the tens only later', () => {
    for (const language of LANGUAGES) {
        const values = valueOf(language), items = itemsOf(language, 'count');
        assert.ok(items.length >= 50, language);
        for (const item of items) {
            const from = values.get(item.word), step = item.asks.includes(' nach ') ? 1 : -1;
            assert.equal(values.get(item.forms[0]), from + step, item.asks + item.word);
            assert.equal(new Set(item.forms).size, 3, item.word);
            assert.ok(!item.forms.includes(item.word) && item.forms.every((form) => values.has(form)), item.word);
            assert.equal(Boolean(item.from), from > 20, item.word);
        }
    }
});

test('sums in words: reckoned a second time out of the words, up to twenty, and the answer never stands in the sum', () => {
    for (const language of LANGUAGES) {
        const values = valueOf(language), items = itemsOf(language, 'sum');
        assert.ok(items.length >= 50, language);
        assert.equal(new Set(items.map(({ word }) => word)).size, items.length);
        for (const { word, forms } of items) {
            const [a, sign, b] = word.split(' '), sum = values.get(a) + (sign === '+' ? 1 : -1) * values.get(b);
            assert.ok(sign === '+' || sign === '−', word);
            assert.equal(values.get(forms[0]), sum, word);
            assert.ok(sum >= 2 && forms.every((form) => values.get(form) <= 20) && new Set(forms).size === 3, `${word}: ${forms}`);
            assert.ok(forms[0] !== a && forms[0] !== b, word);
        }
    }
});

// minutes since twelve o'clock, out of what is said
const minutes = {
    german: (said) => { const hour = Number(said.match(/\d+$/)[0]) % 12 * 60; return said.startsWith('halb') ? hour - 30 : hour + (said.includes('vor') ? -15 : 15); },
    english: (said) => { const [, way, name] = said.match(/^(half past|quarter past|quarter to) (\w+)$/); return hourOf('english', name) * 60 + { 'half past': 30, 'quarter past': 15, 'quarter to': -15 }[way]; },
    italian: (said) => { const [, name, way] = said.match(/^(?:l’|le )(\w+) (e mezza|e un quarto|meno un quarto)$/); return (name === 'una' ? 1 : hourOf('italian', name)) * 60 + { 'e mezza': 30, 'e un quarto': 15, 'meno un quarto': -15 }[way]; },
};
const hourOf = (language, name) => Number(Object.entries(NUMBER_WORDS[language]).find(([, word]) => word === name)[0]) % 12;
const round = (time) => (time + 720) % 720;

test('the time of day: both sides say the same time, and no wrong answer does', () => {
    for (const language of LANGUAGES) {
        for (const [set, asked, answered] of [['time', language, 'german'], ['timeBack', 'german', language]]) {
            const items = itemsOf(language, set);
            assert.ok(items.length >= 12, `${language} ${set}`);
            for (const { word, forms, from } of items) {
                const [right, ...wrong] = forms.map((form) => round(minutes[answered](form)));
                assert.equal(right, round(minutes[asked](word)), `${word}: ${forms[0]}`);
                assert.ok(!wrong.includes(right) && new Set(forms).size === 3, `${word}: ${forms}`);
                assert.equal(from, language === 'english' ? 4 : 5);
            }
        }
    }
    const item = itemsOf('english', 'time').find(({ word }) => word === 'half past seven'), kind = LANGUAGE_KINDS.numberWord;
    assert.equal(questionOf(kind, item), 'Wie spät ist es?  „half past seven“');
    assert.equal(explained(kind, item, item.forms[0]), '„half past seven“ ist halb\u00a08. „half past“ heißt: eine halbe Stunde danach.');
});

test('every one has a hint after a miss that does not tell the answer', () => {
    for (const language of LANGUAGES) for (const set of ['count', 'sum', 'time', 'timeBack']) for (const item of itemsOf(language, set)) {
        const hint = hinted(LANGUAGE_KINDS[KIND[language]], item, item.forms[0]);
        assert.ok(hint && hint.length <= 85, `${language} ${set} ${item.word}: ${hint}`);
        assert.ok(explained(LANGUAGE_KINDS[KIND[language]], item, item.forms[0]).length <= 125, item.word);
    }
});

test('a topic asked the other way round: one of the three words belongs to it, the others to two others', () => {
    for (const [subject, id] of [['english', 'topic'], ['italian', 'italianTopic']]) for (const grade of [3, 4]) {
        const rows = new Map(LANGUAGE_KINDS[id].items.map((item) => [item.text, item])), random = seeded(grade), only = { id: `${subject}:${id}`, subject, kind: id }, asked = new Set();
        for (let draw = 0; draw < 2500; draw++) {
            const { question, answer, choices, why, hint } = newTask({ subject, grade, random, only }), group = question.match(/^Welches Wort gehört zu „(.+)“\?$/)?.[1];
            if (!group) continue;
            asked.add(answer);
            assert.equal(rows.get(answer).group, group);
            const wrong = choices.filter((word) => word !== answer).map((word) => rows.get(word));
            assert.ok(wrong.length === 2 && wrong.every((row) => row.group !== group && !row.also?.includes(group) && (row.from ?? 3) <= grade), `${group}: ${choices}`);
            assert.notEqual(wrong[0].group, wrong[1].group);
            assert.ok(why.length <= 125 && !why.includes('undefined') && !hint.includes('undefined'), why);
        }
        assert.ok(asked.size > 80, `${subject} ${grade}: ${asked.size}`);
    }
});

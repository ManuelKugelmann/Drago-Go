import test from 'node:test';
import assert from 'node:assert/strict';
import { drawGate, createGates, wrongNumbers, boardLines, ambiguous, thinkSeconds, levelFor, isWon, placeFor, passMarks, BOARD_LINE, QUESTION_LENGTH } from '../src/games/race/rules.js';
import { LANGUAGE_KINDS } from '../src/data/tasks/index.js';
import { LANGUAGE_BY_GRADE } from '../src/data/curriculum.js';
import { CLOSE_WORDS, KINDS_WITH_OVERLAP } from '../src/data/closeWords.js';
import { newTask } from '../src/tasks/tasks.js';
import { topicsOf } from '../src/tasks/topics.js';
import { seeded } from '../src/dragons/random.js';

const SUBJECTS = ['math', 'german', 'english', 'italian'];
const GRADES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];

// ---- exactly one gate is right ----

// The value of an answer as numbers that can be compared: '3 400', '−7', '0,25', '3/11', '4 Rest 2', and for terms
// in x their values at three places. A text it cannot read fails the test instead of slipping through.
function valueOf(text) {
    const plain = text.replaceAll('\u00a0', '').replaceAll('−', '-').replace(/,/g, '.');
    const number = (part) => { assert.match(part, /^-?\d+(\.\d+)?$/, `cannot read "${text}"`); return Number(part); };
    if (/ Rest /.test(plain)) return plain.split(' Rest ').map(number).join('r');
    if (plain.includes('/')) { const [top, bottom] = plain.split('/').map(number); return (top / bottom).toFixed(9); }
    if (plain.includes('x')) {
        const sum = plain.replaceAll(' ', '').match(/[+-]?[^+-]+/g).map((term) => {
            const parts = /^([+-]?)(\d*)(x²|x)?$/.exec(term);
            assert.ok(parts, `cannot read "${term}" in "${text}"`);
            const factor = (parts[1] === '-' ? -1 : 1) * (parts[2] === '' ? 1 : Number(parts[2]));
            return (x) => factor * (parts[3] === 'x²' ? x * x : parts[3] === 'x' ? x : 1);
        });
        return [2, 3, 7].map((x) => sum.reduce((all, term) => all + term(x), 0)).join('|');
    }
    return number(plain).toFixed(9);
}

test('maths: the three gates have three different values, in every grade', () => {
    assert.equal(valueOf('2/4'), valueOf('1/2'));
    assert.equal(valueOf('0,5'), valueOf('0,50'));
    assert.notEqual(valueOf('x² + 9'), valueOf('x² + 3x + 9'));
    assert.throws(() => valueOf('zwölf'));
    for (const grade of GRADES) {
        const random = seeded(grade);
        for (let i = 0; i < 4000; i++) {
            const gate = drawGate({ subject: 'math', grade, random });
            assert.equal(new Set(gate.choices.map(valueOf)).size, 3, `${gate.question} ${gate.choices.join(' | ')}`);
        }
    }
});

test('typed sums: the right number is worked out anew, the wrong ones differ, and its place among them tells nothing', () => {
    const work = { '+': (a, b) => a + b, '−': (a, b) => a - b, '·': (a, b) => a * b, ':': (a, b) => a / b };
    const ranks = [0, 0, 0];
    for (const grade of [1, 2, 3, 4]) {
        const random = seeded(grade + 50);
        for (let i = 0; i < 4000; i++) {
            const gate = drawGate({ subject: 'math', grade, random });
            const sum = /^(\d+) ([+−·:]) (\d+) = \?$/.exec(gate.question);
            if (!sum || gate.question.includes('\u00a0') || gate.choices.some((each) => each.includes('Rest'))) continue;
            assert.equal(Number(gate.answer), work[sum[2]](Number(sum[1]), Number(sum[3])), gate.question);
            const numbers = gate.choices.map(Number);
            assert.ok(numbers.every((n) => Number.isInteger(n) && n >= 0));
            if (Number(gate.answer) > 3) ranks[numbers.filter((n) => n < Number(gate.answer)).length] += 1;
        }
    }
    const all = ranks.reduce((a, b) => a + b);
    for (const rank of ranks) assert.ok(rank / all > 0.27 && rank / all < 0.4, `smallest, middle, largest: ${ranks.join(' ')}`);
    for (const edge of [() => 0, () => 0.999999]) for (const answer of [0, 1, 2, 21]) assert.equal(new Set([answer, ...wrongNumbers(edge, `${answer} + 0`, answer)]).size, 3);
});

// Every kind of language task that can come up in this game.
const asked = [...new Set(Object.values(LANGUAGE_BY_GRADE).flat().flatMap((row) => Object.keys(row.kinds)))].filter((kind) => !KINDS_WITH_OVERLAP.includes(kind));

test('language: nothing is the right answer in one place and a wrong one for the same question in another', () => {
    for (const id of asked) {
        const kind = LANGUAGE_KINDS[id];
        const items = kind.items ?? [];
        const said = (item) => kind.question.replace(/\{(\w+)\}/g, (_, field) => item[field]);
        const right = new Map();
        const add = (question, answer) => right.set(question, (right.get(question) ?? new Set()).add(answer));
        for (const item of items) add(said(item), item.group ?? item.forms[0]);
        for (const item of items) {
            if (item.group) assert.equal(right.get(said(item)).size, 1, `${id}: "${said(item)}" has two groups`);
            else for (const wrong of item.forms.slice(1)) assert.ok(!right.get(said(item)).has(wrong), `${id}: "${wrong}" is right elsewhere for "${said(item)}"`);
        }
        for (const item of items.filter((each) => each.forms)) assert.equal(new Set(item.forms).size, 3, `${id}: ${item.forms.join(' | ')}`);
    }
});

test('articles: no noun with two articles is asked', () => {
    const TWO = ['See', 'Band', 'Schild', 'Leiter', 'Tor', 'Kiefer', 'Steuer', 'Gehalt', 'Moment', 'Teil', 'Verdienst', 'Erbe', 'Bund', 'Golf', 'Heide', 'Otter', 'Tau', 'Weise',
        'Joghurt', 'Keks', 'Bonbon', 'Liter', 'Meter', 'Ketchup', 'Gummi', 'Cola', 'Virus', 'Filter', 'Blog', 'Laptop', 'Radar', 'Knäuel', 'Barock', 'Dschungel', 'Pyjama', 'Curry', 'Spray', 'Event', 'Poster', 'Match', 'Nutella', 'Triangel', 'Drittel', 'Zubehör', 'Kompromiss', 'Bereich', 'Mail', 'E-Mail', 'SMS', 'Paprika', 'Python', 'Sellerie', 'Dotter', 'Fussel', 'Häcksel', 'Lasso', 'Silo', 'Sakko', 'Terminal', 'Toast', 'Break', 'Hybrid', 'Mündel', 'Ar', 'Zigarillo'];
    const nouns = LANGUAGE_KINDS.article.items.map((item) => item.text);
    assert.ok(nouns.length > 20);
    assert.deepEqual(nouns.filter((noun) => TWO.includes(noun)), []);
});

test('translations: no gate shows a word that means nearly the same, and foreign words are never equal', () => {
    const german = new Map();
    for (const kind of Object.values(LANGUAGE_KINDS)) for (const word of kind.lists?.flat() ?? []) german.set(word[kind.field], [...(german.get(word[kind.field]) ?? []), word.de]);
    const near = (a, b) => a === b || CLOSE_WORDS.some((row) => row.includes(a) && row.includes(b));
    let seen = 0;
    for (const subject of ['english', 'italian']) for (const grade of GRADES.slice(2)) {
        const random = seeded(grade * 31);
        for (let i = 0; i < 2500; i++) {
            const gate = drawGate({ subject, grade, random });
            const word = /^Was heißt „(.+)“ auf (?:Englisch|Italienisch)\?$/.exec(gate.question)?.[1];
            if (!word) continue;
            seen += 1;
            for (const choice of gate.choices) if (choice !== gate.answer) for (const other of german.get(choice) ?? []) assert.ok(!near(other, word), `${gate.question} ${gate.choices.join(' | ')}`);
        }
    }
    assert.ok(seen > 10000);
    // the filter does catch the pairs it is there for
    assert.ok(ambiguous({ question: 'Was heißt „laufen“ auf Englisch?', answer: 'run', choices: ['run', 'go', 'sleep'] }));
    assert.ok(ambiguous({ question: 'Wozu gehört „fish“?', answer: 'Tiere', choices: ['Tiere', 'Einkaufen', 'Schule'] }));
    assert.ok(!ambiguous({ question: 'Was heißt „laufen“ auf Englisch?', answer: 'run', choices: ['run', 'read', 'sleep'] }));
});

test('the lists behind the filter name words and kinds that exist', () => {
    const words = new Set(Object.values(LANGUAGE_KINDS).flatMap((kind) => kind.lists?.flat() ?? []).map((word) => word.de));
    for (const row of CLOSE_WORDS) { assert.ok(row.length >= 2); for (const word of row) assert.ok(words.has(word), word); }
    for (const kind of KINDS_WITH_OVERLAP) assert.ok(LANGUAGE_KINDS[kind], kind);
});

// ---- the questions of a race ----

test('every subject and grade fills a race: three gates, one right, all texts fit, nothing twice', () => {
    for (const subject of SUBJECTS) for (const grade of GRADES) {
        const random = seeded(grade * 101 + subject.length);
        const lanes = [0, 0, 0];
        for (let race = 0; race < 60; race++) {
            const gates = createGates({ subject, grade, random });
            assert.equal(gates.length, levelFor(grade).gates);
            assert.equal(new Set(gates.map((gate) => `${gate.question}|${gate.answer}`)).size, gates.length, `${subject} ${grade}: a question twice`);
            for (const gate of gates) {
                assert.equal(new Set(gate.choices).size, 3);
                assert.equal(gate.choices[gate.right], gate.answer);
                assert.ok(gate.question.length <= QUESTION_LENGTH, gate.question);
                for (const choice of gate.choices) for (const line of boardLines(choice)) assert.ok(line.length <= BOARD_LINE, choice);
                lanes[gate.right] += 1;
            }
        }
        const all = lanes.reduce((a, b) => a + b);
        for (const lane of lanes) assert.ok(lane / all > 0.24 && lane / all < 0.43, `${subject} ${grade}: right gate left, middle, right ${lanes.join(' ')}`);
    }
});

test('the way out for questions that do not fit is never needed', () => {
    for (const subject of SUBJECTS) for (const grade of GRADES) {
        const random = seeded(grade);
        let refused = 0;
        for (let i = 0; i < 800; i++) {
            assert.ok(drawGate({ subject, grade, random }), `${subject} ${grade}`);
            const task = newTask({ subject, grade, random });
            if (task.choices && (ambiguous(task) || !task.choices.every(boardLines))) refused += 1;
        }
        assert.ok(refused / 800 < 0.5, `${subject} ${grade} refuses ${refused} of 800`); // 60 draws: never all refused
    }
});

test('topics the class has not had yet are not asked, and the race still fills', () => {
    for (const subject of SUBJECTS) for (const grade of GRADES) {
        const closed = topicsOf(subject, grade).map((topic) => topic.id);
        const gates = createGates({ subject, grade, random: seeded(3), closed });
        assert.equal(gates.length, levelFor(grade).gates);
    }
    const closed = topicsOf('math', 5).map((topic) => topic.id);
    for (let seed = 0; seed < 40; seed++) for (const gate of createGates({ subject: 'math', grade: 5, random: seeded(seed), closed })) assert.ok(!gate.choices.some((each) => each.startsWith('−')), gate.question);
});

test('boards break at spaces only, and longer texts get more time', () => {
    assert.deepEqual(boardLines('56'), ['56']);
    assert.deepEqual(boardLines('ice skating rink'), ['ice skating', 'rink']);
    assert.equal(boardLines('Schlussfolgerungen'), null);
    const short = thinkSeconds({ question: '3 · 4 = ?', choices: ['12', '9', '15'] }, 3), long = thinkSeconds({ question: 'Was heißt „Schmetterling“ auf Englisch?', choices: ['butterfly', 'spider', 'horse'] }, 3);
    assert.ok(long > short && short >= 6);
});

test('the place in the race follows from the right gates: first place is a won race', () => {
    for (const grade of GRADES) {
        const { gates, needed } = levelFor(grade);
        for (let good = 0; good <= gates; good++) assert.equal(placeFor(good, grade) === 1, isWon(good, grade));
        assert.equal(placeFor(0, grade), 4);
        assert.deepEqual([...passMarks(grade)].sort((a, b) => a - b), passMarks(grade));
        // chance of hitting `needed` of `gates` with one gate in three
        const ways = (n, k) => { let all = 1; for (let i = 0; i < k; i++) all = (all * (n - i)) / (i + 1); return all; };
        let blind = 0;
        for (let k = needed; k <= gates; k++) blind += ways(gates, k) * (1 / 3) ** k * (2 / 3) ** (gates - k);
        assert.ok(blind < 0.021, `grade ${grade}: ${blind}`);
    }
});

// "Funkenfluss": what stands on the gates. The most important promise is that exactly one gate is right, so it is shown
// here for everything the data can ask, not for a sample.
import test from 'node:test';
import assert from 'node:assert/strict';
import { LANGUAGE_BY_GRADE, SEVERAL_STEPS } from '../src/data/curriculum.js';
import { LANGUAGE_KINDS } from '../src/data/tasks/index.js';
import { questionOf } from '../src/tasks/language.js';
import { EMBER_BY_GRADE, EMBER_TEXT, GATE_GIFTS, MORE_NEEDS, SPARK_MAGIC, SPARK_SORTS } from '../src/data/ember.js';
import { chapterOf } from '../src/tasks/chapters.js';
import { CATEGORIES } from '../src/data/dragons.js';
import { layoutOf, writingOn } from '../src/games/ember/layout.js';
import { grouped } from '../src/tasks/question.js';
import { GATES, LONGEST_ANSWER, LONGEST_QUESTION, gatesFor, isClear, levelFor, nearMisses, newGates, onGates, piecesOf, solutionOf, valueOf } from '../src/games/ember/rules.js';
import { LEAST, MOST, howMany } from '../src/games/how-many.js';
import { createFresh } from '../src/games/fresh.js';
import { seeded } from './seeded.mjs';
import { assertMiddle, isMiddle } from './middle.mjs';
import { assertQuantity, isQuantity } from './quantities.mjs';

const GRADES = Array.from({ length: 13 }, (_, index) => index + 1);
const inBand = (grade) => (item) => (item.from ?? 1) <= grade && grade <= (item.to ?? 13);
const pairs = (list) => list.flatMap((one, i) => list.slice(i + 1).map((two) => [one, two]));

/**
 * Every task a kind can make in a grade: each item with each pair of wrong answers it may get. The word lists are long,
 * and a wrong answer is judged by itself, so there every word meets every other one beside a word that means nothing.
 */
const NOTHING = '…';
function* everyTask(kind, grade) {
    const task = (item, answer, wrong) => ({ question: questionOf(kind, item), answer, choices: [answer, ...wrong] });
    if (kind.shape === 'translate') {
        for (const list of kind.lists.map((each) => each.filter(inBand(grade))).filter((each) => each.length >= 3)) {
            for (const word of list) for (const other of list) if (other !== word) yield task(word, word[kind.field], [other[kind.field], NOTHING]);
        }
        return;
    }
    for (const item of kind.items.filter(inBand(grade))) {
        // the engine never deals a group that is right as well where there are more than fit on the gates
        const wrongs = (group) => group !== item.group && !(kind.groups.length > GATES && item.also?.includes(group));
        if (kind.shape === 'sort') for (const wrong of pairs(kind.groups.filter(wrongs))) yield { ...task(item, item.group, wrong), also: item.also };
        else yield task(item, item.forms[0], item.forms.slice(1));
    }
}

const kindsOf = (subject, grade) => Object.keys(LANGUAGE_BY_GRADE[subject].findLast((row) => row.from <= grade)?.kinds ?? {}).filter((id) => LANGUAGE_KINDS[id].shape !== 'picture'); // those are never asked at a gate

// What the content itself says, looked up apart from the rules: all right answers to one question, wherever they stand,
// and all German words one foreign word is given for.
const rightFor = new Map(), germanFor = new Map();
const add = (map, key, value) => map.set(key, (map.get(key) ?? new Set()).add(value));
for (const kind of Object.values(LANGUAGE_KINDS)) {
    for (const item of kind.items ?? kind.lists.flat()) {
        add(rightFor, questionOf(kind, item), item.group ?? item.forms?.[0] ?? item[kind.field]);
        if (kind.shape === 'translate') add(germanFor, `${kind.field} ${item[kind.field]}`, item.de);
    }
}

test('language gates: of everything the data can ask, a set that is let through has exactly one right gate', () => {
    let looked = 0, through = 0;
    for (const subject of Object.keys(LANGUAGE_BY_GRADE)) {
        for (const grade of GRADES) {
            for (const id of kindsOf(subject, grade)) {
                const kind = LANGUAGE_KINDS[id];
                for (const task of everyTask(kind, grade)) {
                    looked += 1;
                    if (!isClear(task)) continue;
                    through += 1;
                    const right = rightFor.get(task.question), label = `${subject} ${grade} ${id}: ${task.question} ${task.choices}`;
                    assert.deepEqual(task.choices.filter((each) => right.has(each)), [task.answer], label);
                    if (kind.shape !== 'translate') continue;
                    const german = task.question.match(/„([^“]+)“/)[1];
                    for (const wrong of task.choices.slice(1)) assert.ok(!germanFor.get(`${kind.field} ${wrong}`)?.has(german), label);
                }
            }
        }
    }
    assert.ok(looked > 100000 && through > looked * 0.5, `${looked} looked at, ${through} let through`);
});

test('language gates: the further wrong answers of a task fill a fourth and fifth gate, each text once', () => {
    for (const [subject, grade] of [['german', 1], ['english', 4], ['italian', 7]]) {
        const random = seeded(grade + subject.length), seen = new Set();
        for (let i = 0; i < 400; i++) {
            const { gates, right, question } = newGates({ subject, grade, random, many: MOST });
            seen.add(gates.length);
            assert.equal(new Set(gates).size, gates.length, `${question}: ${gates.join(' | ')}`);
            assert.ok(right >= 0 && right < gates.length, question);
        }
        assert.ok(seen.has(4) || seen.has(5), `${subject} ${grade}: never more than three gates`);
    }
});

test('second right answers are kept off the gates', () => {
    for (const [question, answer, also] of [['Was heißt „schwer“ auf Englisch?', 'heavy', 'difficult'], ['Was heißt „laufen“ auf Italienisch?', 'correre', 'andare']]) {
        assert.ok(!isClear({ question, answer, choices: [answer, also, 'xyz'] }), `${question} ${answer} / ${also}`);
        assert.ok(isClear({ question, answer, choices: [answer, 'abc', 'xyz'] }), question);
    }
    assert.ok(!isClear({ question: 'Welches sprachliche Bild?  „Der Wind singt.“', answer: 'Personifikation', choices: ['Personifikation', 'Vergleich', 'Metapher'], also: ['Metapher'] }));
});

test('values are compared, not letters', () => {
    assert.equal(valueOf('3,40'), 3.4);
    assert.equal(valueOf('−7'), -7);
    assert.equal(valueOf('2/4'), valueOf('1/2'));
    assert.equal(valueOf('340 000'), 340000);
    assert.equal(valueOf('Hund'), null);
    assert.ok(!isClear({ question: '1/2 = ?', answer: '1/2', choices: ['1/2', '2/4', '1/3'] }));
    assert.ok(!isClear({ question: 'x', answer: '1,5', choices: ['1,5', '1,50', '2'] }));
});

/** "x² − 6x + 9" at x = 2,75, so that equal terms are found however they are written; null for anything else. */
function polynomial(text) {
    const terms = text.replace(/ /g, '').replace(/−/g, '-').match(/[+-]?[^+-]+/g) ?? [], x = 2.75;
    const values = terms.map((term) => { const [, factor, power] = term.match(/^([+-]?\d*)(x²|x)?$/) ?? []; return factor === undefined ? NaN : Number(/\d/.test(factor) ? factor : `${factor}1`) * ({ 'x²': x * x, x }[power] ?? 1); });
    const sum = values.reduce((a, b) => a + b, 0);
    return Number.isNaN(sum) ? null : sum;
}

/** "3 Rest 2" as a number of its own for every pair. */
const remainder = (text) => { const [, whole, rest] = text.match(/^(\d+) Rest (\d+)$/) ?? []; return whole === undefined ? null : Number(whole) * 1000 + Number(rest) + 0.5; };

// What a gate of "Wo werden es am meisten?" makes of the sparks, worked out here a second time: "· 4", "+ 30", "· 1,5", "· 3/2", "+ 20 %", "· 2³", "· √49", "· 1,2²".
const HIGH = '⁰¹²³⁴⁵⁶⁷⁸⁹';
function numberOn(text) {
    const [, root] = text.match(/^√(\d+)$/) ?? [], [, base, high] = text.match(/^([\d,]+)([⁰¹²³⁴⁵⁶⁷⁸⁹]+)$/) ?? [], [, top, bottom] = text.match(/^(\d+)\/(\d+)$/) ?? [];
    if (root) return Math.sqrt(root);
    if (high) return Number(base.replace(',', '.')) ** Number([...high].map((digit) => HIGH.indexOf(digit)).join(''));
    return bottom ? top / bottom : /^\d+(,\d+)?$/.test(text) ? Number(text.replace(',', '.')) : NaN;
}
function sparksAfter(count, gate) {
    const [, percent] = gate.match(/^\+ (\d+) %$/) ?? [], made = percent ? count * (1 + percent / 100) : gate.startsWith('· ') ? count * numberOn(gate.slice(2)) : gate.startsWith('+ ') ? count + numberOn(gate.slice(2)) : NaN;
    return Math.round(made * 1e6) / 1e6;
}

// '−½√3': sine and cosine at 30, 45 and 60 degrees
function halfRoot(text) {
    const parts = /^(−?)½√(\d)$/.exec(text);
    return parts && ((parts[1] ? -1 : 1) * Math.sqrt(parts[2])) / 2;
}

test('maths gates in every grade: one right value, two to five that can be read, and the sum is right', () => {
    for (const grade of GRADES) {
        const random = seeded(grade * 31);
        const fresh = createFresh();
        let more = 0;
        const distinct = new Set(), sides = Array.from({ length: MOST + 1 }, (_, many) => new Array(many).fill(0)), counts = new Array(MOST + 1).fill(0);
        const row = howMany(random, 3000);
        for (let i = 0; i < 3000; i++) {
            const many = row[i], set = newGates({ subject: 'math', grade, random, fresh, many });
            assert.ok(!SEVERAL_STEPS.includes(set.chapter), `${set.question}: several steps while the spark runs`);
            const label = `grade ${grade}: ${set.question} ${set.gates}`;
            assert.ok(set.gates.length >= LEAST && set.gates.length <= Math.min(many, gatesFor(set.gates)), label);
            assert.ok(set.gates.every((text) => text.length <= LONGEST_ANSWER) && set.question.length <= LONGEST_QUESTION, label);
            distinct.add(set.question);
            sides[set.gates.length][set.right] += 1;
            counts[set.gates.length] += 1;
            const quantity = { question: set.question, answer: set.gates[set.right], choices: set.gates, input: 'choice', chapter: set.chapter };
            if (isQuantity(quantity)) { assertQuantity(quantity); continue; }
            if (isMiddle(quantity)) { assertMiddle(quantity); continue; }
            const [, count] = set.question.match(/^(\d+) Funken/) ?? [];
            const values = set.gates.map((text) => (count ? sparksAfter(Number(count), text) : valueOf(text) ?? halfRoot(text) ?? polynomial(text) ?? remainder(text)));
            assert.ok(values.every((each) => each !== null), `a gate that is no number: ${label}`);
            assert.equal(new Set(values).size, set.gates.length, label);
            if (count) {
                more += 1;
                assert.ok(values.every((each) => Number.isInteger(each) && each > count && each <= 999), `whole sparks, more than went in: ${label} -> ${values}`);
                assert.equal(set.gates.filter((text) => !/^\+ \d+$/.test(text)).length, 1, `one gate that is no sum: ${label}`);
                assert.equal(values[set.right], Math.max(...values), label);
            }
            const [, a, sign, b] = set.question.match(/^(\d+) ([·:+−]) (\d+) = \?$/) ?? [];
            const [, whole, rest] = set.gates[set.right].match(/^(\d+) Rest (\d+)$/) ?? [];
            if (whole) assert.ok(whole * b + Number(rest) === Number(a) && Number(rest) < b, label);
            else if (sign) assert.equal(values[set.right], { '·': a * b, ':': a / b, '+': Number(a) + Number(b), '−': a - b }[sign], label);
        }
        assert.ok(distinct.size >= 80, `grade ${grade}: ${distinct.size} different questions`);
        // every number of gates comes up, and with each of them the right one stands at every place about as often
        for (let many = LEAST; many <= MOST; many++) {
            assert.ok(counts[many] > 60, `grade ${grade}: ${counts[many]} sets of ${many} gates`);
            assert.ok(sides[many].every((each) => each > (counts[many] / many) * 0.4), `grade ${grade}, ${many} gates: right gate at ${sides[many]}`);
        }
        assert.equal(more > 0, Boolean(levelFor(grade).more), `grade ${grade}`);
    }
});

test('from class 7 on the gate that is no sum carries a number of the class, counts for its chapter, and is the best every second time', () => {
    const sorts = { 7: ['decimal', 'fraction', 'percent'], 8: ['decimal', 'fraction', 'percent'], 9: ['root', 'power', 'percent'], 11: ['growth', 'root', 'power'], 13: ['growth', 'root', 'power'] };
    const sortOf = (text) => Object.keys(SPARK_SORTS).find((id) => SPARK_SORTS[id].gates.some(([sign]) => sign === text));
    for (const [grade, wanted] of Object.entries(sorts)) {
        const random = seeded(grade * 17), seen = new Set(), texts = new Set(), best = new Array(MOST + 1).fill(0), sets = new Array(MOST + 1).fill(0);
        for (let i = 0; i < 6000; i++) {
            const set = newGates({ subject: 'math', grade: Number(grade), random, many: 3 + (i % 2) });
            if (!/Funken/.test(set.question)) continue;
            const other = set.gates.find((text) => !/^\+ \d+$/.test(text)), sort = sortOf(other);
            assert.ok(sort, `grade ${grade}: ${other} is of no sort`);
            seen.add(sort);
            texts.add(other);
            assert.equal(set.chapter, chapterOf(SPARK_SORTS[sort].chapter, Number(grade)) ? SPARK_SORTS[sort].chapter : undefined, `grade ${grade}, ${other}`);
            sets[set.gates.length] += 1;
            if (set.gates[set.right] === other) best[set.gates.length] += 1;
            assert.match(set.solution, /^\d+ [·+] .+ = \d+\. Das ist am meisten\.$/);
        }
        assert.deepEqual([...seen].sort(), [...wanted].sort(), `grade ${grade}`);
        assert.ok(texts.size >= 15, `grade ${grade}: ${texts.size} different gates`);
        for (let many = 3; many <= 4; many++) {
            assert.ok(sets[many] > 300, `grade ${grade}: ${sets[many]} sets of ${many}`);
            assert.ok(best[many] > sets[many] * 0.4 && best[many] < sets[many] * 0.6, `grade ${grade}, ${many} gates: the other gate is best in ${best[many]} of ${sets[many]}`); // so neither "the largest sum" nor "the gate that is no sum" is a way through
        }
    }
    // every sign makes whole sparks out of every number of sparks that can go in
    for (const { sparks, gates } of Object.values(SPARK_SORTS)) for (const [text, top, bottom] of gates) {
        assert.ok(Math.abs(sparksAfter(bottom, text) - top) < 1e-9, `${text} is ${top}/${bottom}`);
        assert.ok(top > bottom && Math.ceil(sparks[0] / bottom) * top <= 900 && text.length <= 7, text);
    }
    // a class that has not had a sort yet does not meet it; with all of them ahead there are only tasks of the engine
    const ahead = ['math:decimalTimes', 'math:fractionTimes'];
    const left = new Set();
    for (let i = 0, random = seeded(3); i < 3000; i++) {
        const set = newGates({ subject: 'math', grade: 7, random, closed: ahead, many: MOST });
        if (/Funken/.test(set.question)) left.add(sortOf(set.gates.find((text) => !/^\+ \d+$/.test(text))));
    }
    assert.deepEqual([...left], ['percent']);
    for (let i = 0, random = seeded(4); i < 2000; i++) assert.doesNotMatch(newGates({ subject: 'math', grade: 7, random, closed: [...ahead, 'math:percent'] }).question, /Funken/);
});

test('"am meisten" waits until the class has had times', () => {
    const random = seeded(5);
    for (let i = 0; i < 600; i++) assert.doesNotMatch(newGates({ subject: 'math', grade: 2, random, closed: [MORE_NEEDS] }).question, /Funken/);
});

test('the wrong numbers do not give the right one away', () => {
    const random = seeded(9);
    for (let many = LEAST; many <= MOST; many++) {
        const place = new Array(many).fill(0);
        for (let i = 0; i < 6000; i++) {
            const right = 24, all = [right, ...nearMisses('4 · 6', '24', random, many - 1).map(Number)];
            assert.equal(new Set(all).size, many);
            assert.ok(all.every((each) => each >= 0));
            place[[...all].sort((a, b) => a - b).indexOf(right)] += 1;
        }
        // smallest, in the middle or largest: whoever always takes the same place in the row of numbers is right no more than half of the time
        assert.ok(place.every((each) => each > 6000 * (0.4 / many) && each < 6000 * (many === 2 ? 0.65 : 0.5)), `${many} gates: ${place}`);
    }
    // sums with nothing or one in them have few numbers around them
    for (const [question, answer] of [['7 · 0', '0'], ['0 · 7', '0'], ['0 · 0', '0'], ['1 · 1', '1'], ['0 + 0', '0'], ['3 − 3', '0'], ['2 : 2', '1']]) {
        for (let i = 0; i < 200; i++) {
            const count = 1 + (i % (MOST - 1)), wrong = nearMisses(question, answer, random, count);
            assert.ok(wrong.every((each) => /^\d+$/.test(each)) && new Set([answer, ...wrong]).size === count + 1, `${question}: ${wrong}`);
        }
    }
});

test('an answer stands only on a gate it can be read on: long ones on fewer gates, or on the wide gate of a row', () => {
    // what a gate never breaks: a number with its unit, a sign with what follows it; a number may stand over its word
    assert.deepEqual(['340 000', '1 550 g', '4\u00a0m 3\u00a0cm', '+ 21', '+ 20 %', '· 3/2'].map((text) => piecesOf(text).length), [1, 1, 1, 1, 1, 1]);
    assert.deepEqual(piecesOf('25\u00a0Gruppen'), ['25', 'Gruppen']);
    assert.deepEqual(piecesOf('zur y-Achse'), ['zur', 'y-Achse']);
    assert.deepEqual(piecesOf('x² − 14x + 49'), ['x²', '− 14x', '+ 49']);
    // without a screen: gates of one width, every letter as wide as a digit
    const five = (text) => Array(5).fill(text);
    assert.deepEqual(['100', '1 000', '340 000', '3 400 000', 'geht', 'schreibte', 'Personifikation'].map((text) => gatesFor(five(text))), [5, 4, 4, 2, 5, 2, 2]);
    assert.equal(gatesFor(five('25\u00a0Gruppen')), 4, 'the number over its word');
    assert.equal(gatesFor(five('x² − 14x + 49')), 3, 'a sum in two lines, broken before a sign');
    assert.equal(gatesFor(['7', '63']), 2, 'never more gates than answers');
    // with a screen: the gate alone beside the opening is wide, and the long word goes there
    const letters = (line) => line.length * 7.5, random = seeded(4);
    const row = { rooms: (many) => (many === 3 ? [130, 62, 62] : Array(many).fill(many === 2 ? 130 : 50)), measure: letters };
    for (const texts of [['Montag', 'Mai', 'Donnerstag'], ['Mai', 'Donnerstag', 'Montag'], ['Donnerstag', 'Mai', 'Montag']]) {
        const placed = onGates(texts, random, row);
        assert.deepEqual([placed[0], [...placed].sort()], ['Donnerstag', [...texts].sort()]);
        if (texts[0] === 'Donnerstag') assert.equal(placed, texts, 'as they come where that works');
    }
    assert.equal(onGates(['Wochenende', 'Mai', 'Donnerstag'], random, row), null, 'two long words have no room on three');
    assert.equal(gatesFor(['Wochenende', 'Donnerstag', 'Mai'], row), 2);
    assert.equal(onGates(['Personifikation!!!!', 'Mai'], random, row), null, 'and some none at all');
    // on a phone 360 px wide "Donnerstag" and "25 Gruppen" stand on three gates in every lane, in letters of 14 px (7.5 px each)
    for (const [width, height] of [[360, 640], [412, 915], [780, 360]]) {
        const layout = layoutOf(width, height, 90);
        for (let lane = 0; lane < 3; lane++) {
            const signs = { rooms: (many) => writingOn(layout, many, lane), measure: letters };
            assert.ok(onGates(['Montag', 'Donnerstag', 'Mai'], random, signs), `${width} px, lane ${lane}: ${writingOn(layout, 3, lane)}`);
            assert.ok(onGates(['25\u00a0Gruppen', '15\u00a0Gruppen', '12\u00a0Gruppen'], random, signs), `${width} px, lane ${lane}`);
            for (let many = LEAST; many <= MOST; many++) assert.ok(Math.min(...writingOn(layout, many, lane)) >= 30, `${width} px, lane ${lane}: ${many} gates carry ${writingOn(layout, many, lane)} px`);
        }
    }
    // and every set the rules give has room as it stands, with the numbers written as the gates write them
    for (const subject of ['math', 'german', 'english', 'italian']) for (const grade of GRADES) for (let i = 0; i < 200; i++) {
        const layout = layoutOf(360, 640, 90), signs = { rooms: (count) => writingOn(layout, count, i % 3), measure: letters };
        const many = LEAST + (i % (MOST - LEAST + 1)), set = newGates({ subject, grade, random, many, signs });
        assert.ok(set.gates.length >= LEAST && set.gates.length <= many && set.right >= 0, `${subject} ${grade}: ${set.gates}`);
        assert.equal(onGates(set.gates, random, signs, (text) => grouped({ chapter: set.chapter }, text)), set.gates, `${subject} ${grade}, lane ${i % 3}: ${set.gates}`);
    }
});

test('every subject has enough to ask, in texts a phone can show', () => {
    for (const [subject, from] of [['german', 1], ['english', 3], ['italian', 3]]) {
        for (const grade of GRADES.filter((each) => each >= from)) {
            const random = seeded(grade * 7 + subject.length), seen = new Set();
            const fresh = createFresh();
            let before = '';
            for (let i = 0; i < 1500; i++) {
                const set = newGates({ subject, grade, random, fresh });
                assert.ok(set.gates.every((text) => text.length <= LONGEST_ANSWER) && set.question.length <= LONGEST_QUESTION);
                assert.ok(!/\d.*= \?$/.test(set.question), `${subject} ${grade} fell back to a sum`); // "six + two = ?" is one of the language
                assert.ok(set.solution.length <= LONGEST_QUESTION + 20 && !set.solution.includes('___'), set.solution);
                assert.notEqual(set.question + set.gates[set.right], before);
                before = set.question + set.gates[set.right];
                seen.add(before);
            }
            assert.ok(seen.size >= 180, `${subject} ${grade}: ${seen.size} different tasks`);
        }
    }
});

test('the dragon says the right answer as a whole sentence', () => {
    assert.equal(solutionOf({ question: '7 · 8 = ?', answer: '56' }), '7 · 8 = 56.');
    assert.equal(solutionOf({ question: 'Was passt?  Du ___ schnell. (laufen)', answer: 'läufst' }), 'Du läufst schnell.');
    assert.equal(solutionOf({ question: '25 Funken. Wo werden es am meisten?', answer: '· 3', sparks: 25, makes: 75 }), '25 · 3 = 75. Das ist am meisten.');
    assert.equal(solutionOf({ question: 'Was heißt „Hund“ auf Englisch?', answer: 'dog' }), 'Richtig ist: dog.');
});

test('the data is complete: levels, gifts, a spark for every kind of dragon', () => {
    assert.equal(levelFor(1), EMBER_BY_GRADE[0]);
    assert.equal(levelFor('4'), EMBER_BY_GRADE[2]);
    for (const grade of [undefined, null, '', 'abc', 0]) assert.equal(levelFor(grade), EMBER_BY_GRADE[0]);
    assert.deepEqual(Object.keys(SPARK_MAGIC).sort(), Object.keys(CATEGORIES).sort());
    const shapes = Object.values(SPARK_MAGIC).map((magic) => magic.shape);
    assert.equal(new Set(shapes).size, shapes.length, 'every kind of dragon has a shape of its own');
    for (const [kind, magic] of Object.entries(SPARK_MAGIC)) {
        for (const key of ['tilt', 'turns', 'sways', 'beat', 'runs', 'flickers', 'quick', 'fine']) assert.ok(Number.isFinite(magic[key]) && magic[key] >= 0, `${kind}: ${key}`);
        assert.ok(magic.flickers <= 0.5, `${kind}: nothing flashes`);
    }
    assert.deepEqual(Object.keys(GATE_GIFTS), ['spread', 'focus']);
    for (const [id, gift] of Object.entries(GATE_GIFTS)) assert.ok(gift.times > 1 && gift.seconds > 0 && gift.label && EMBER_TEXT.gift[id], id);
    const lines = Object.values(EMBER_TEXT).flatMap((each) => (typeof each === 'object' && !Array.isArray(each) ? Object.values(each) : each));
    for (const line of lines) assert.ok((typeof line === 'function' ? line('Zapfenzahn') : line).length <= 90);
});

test('the gates come with their task as the engine made it, so a miss can tell practice the rule behind it', () => {
    let rules = 0, sums = 0;
    for (const subject of ['math', 'english', 'german']) {
        for (const grade of [3, 6, 9]) {
            const random = seeded(`kept ${subject} ${grade}`);
            for (let i = 0; i < 30; i++) {
                const { task, gates, right, chapter, question } = newGates({ subject, grade, random, many: 3 });
                if (!task) { assert.match(question, /Funken/, 'only the game\'s own question has none'); continue; }
                assert.deepEqual([task.answer, task.chapter], [gates[right], chapter]);
                if (task.rule) rules += 1;
                if (task.question !== question) { sums += 1; assert.equal(`${task.question} = ?`, question); } // the gates ask "7 · 8 = ?", the task says "7 · 8"
            }
        }
    }
    assert.ok(rules > 0 && sums > 0);
});

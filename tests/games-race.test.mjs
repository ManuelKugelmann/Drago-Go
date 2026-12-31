import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { drawGate, createGates, wrongNumbers, boardLines, thinkSeconds, levelFor, isWon, placeFor, passMarks, guessWins, gatesAcross, signText, BOARD_LINE, SHORT_BOARD, SHORTEST_BOARD, QUESTION_LENGTH } from '../src/games/race/rules.js';
import { createTrack, curveAt, heightAt, laneX, nearestLane, HALF, SEGMENT } from '../src/games/race/track.js';
import { createRun, advance, steer, sidestep, board, place } from '../src/games/race/sim.js';
import { LEAST, MOST } from '../src/games/how-many.js';
import { LANGUAGE_KINDS } from '../src/data/tasks/index.js';
import { questionOf } from '../src/tasks/language.js';
import { LANGUAGE_BY_GRADE, SEVERAL_STEPS } from '../src/data/curriculum.js';
import { KINDS_WITH_OVERLAP } from '../src/data/tasks/overlap.js';
import { alike } from '../src/tasks/alike.js';
import { ambiguous } from '../src/tasks/oneRight.js';
import { newTask } from '../src/tasks/tasks.js';
import { topicsOf } from '../src/tasks/topics.js';
import { seeded } from '../src/dragons/random.js';
import { child, fidget, lane, race } from './race-players.mjs';
import { assertMiddle, isMiddle } from './middle.mjs';
import { assertQuantity, isQuantity } from './quantities.mjs';

const SUBJECTS = ['math', 'german', 'english', 'italian'];
const GRADES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];

// ---- exactly one gate is right ----

// The value of an answer as numbers that can be compared: '3 400', '−7', '0,25', '3/11', '4 Rest 2', and for terms
// in x their values at three places. A text it cannot read fails the test instead of slipping through.
function valueOf(text) {
    const plain = text.replaceAll('\u00a0', '').replaceAll('−', '-').replace(/,/g, '.');
    const number = (part) => { assert.match(part, /^-?\d+(\.\d+)?$/, `cannot read "${text}"`); return Number(part); };
    const root = /^(-?)½√(\d)$/.exec(plain);
    if (root) return (((root[1] ? -1 : 1) * Math.sqrt(root[2])) / 2).toFixed(9);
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

test('maths: the gates have different values, as many as there are gates, in every grade', () => {
    assert.equal(valueOf('2/4'), valueOf('1/2'));
    assert.equal(valueOf('0,5'), valueOf('0,50'));
    assert.notEqual(valueOf('x² + 9'), valueOf('x² + 3x + 9'));
    assert.throws(() => valueOf('zwölf'));
    for (const grade of GRADES) {
        const random = seeded(grade);
        for (let i = 0; i < 4000; i++) {
            const count = 3 + (i % 3), gate = drawGate({ subject: 'math', grade, random, count });
            if (grade < 5) assert.ok(gate.question.length <= levelFor(grade).longestSum, `${gate.question}: too long to work out in flight`);
            assert.ok(!SEVERAL_STEPS.includes(gate.task.chapter), `${gate.question}: several steps are not worked out in flight`);
            assert.ok(gate.choices.length >= 3 && gate.choices.length <= count, `${gate.question}: ${gate.choices.length} gates for ${count}`);
            if (isQuantity(gate.task)) assertQuantity(gate.task);
            else if (isMiddle(gate.task)) assertMiddle(gate.task);
            else assert.equal(new Set(gate.choices.map(valueOf)).size, gate.choices.length, `${gate.question} ${gate.choices.join(' | ')}`);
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

test('typed sums with four and five gates: as many different numbers, none below zero, and the place of the right one tells nothing', () => {
    for (const count of [4, 5]) {
        const ranks = new Array(count).fill(0), random = seeded(count * 17);
        for (const grade of [1, 2, 3, 4]) for (let i = 0; i < 4000; i++) {
            const gate = drawGate({ subject: 'math', grade, random, count });
            if (!/^\d+ [+−·:] \d+ = \?$/.test(gate.question) || gate.question.includes('\u00a0') || gate.choices.some((each) => each.includes('Rest'))) continue;
            const numbers = gate.choices.map(Number), answer = Number(gate.answer);
            assert.ok(numbers.every((n) => Number.isInteger(n) && n >= 0) && new Set(numbers).size === numbers.length, gate.choices.join(' | '));
            assert.ok(numbers.length >= 3 && numbers.length <= count, `${gate.question}: ${gate.choices.join(' | ')}`);
            if (answer > 20 && !gate.question.includes('·')) ranks[numbers.filter((n) => n < answer).length] += 1; // near nought there is no room below
        }
        const all = ranks.reduce((a, b) => a + b);
        assert.ok(all > 1500, `${count} gates: ${all} sums`);
        for (const rank of ranks) assert.ok(rank / all > 0.6 / count && rank / all < 1.5 / count, `${count} gates, smallest to largest: ${ranks.join(' ')}`);
        for (const edge of [() => 0, () => 0.999999]) for (const answer of [0, 1, 2, 21]) assert.equal(new Set([answer, ...wrongNumbers(edge, `${answer} + 0`, answer, count - 1)]).size, count);
    }
});

// Every kind of language task that can come up in this game.
const asked = [...new Set(Object.values(LANGUAGE_BY_GRADE).flat().flatMap((row) => Object.keys(row.kinds)))].filter((kind) => !KINDS_WITH_OVERLAP.includes(kind));

test('a question whose answers cannot be read on the boards of the screen is not asked', () => {
    const random = seeded(12), short = (gate) => gate.choices.every((text) => text.length <= 8);
    let long = 0;
    for (const subject of ['german', 'english']) for (const grade of [4, 8, 12]) for (let i = 0; i < 150; i++) {
        if (!short(drawGate({ subject, grade, random }))) long += 1;
        const gate = drawGate({ subject, grade, random, readable: short });
        assert.ok(gate && short(gate) && gate.choices.length >= 3 && gate.choices[gate.right] === gate.answer, `${subject} ${grade}: ${gate?.choices}`);
    }
    assert.ok(long > 50, `${long} gates with a long answer where nobody measures`);
    // the race of a screen that can read nothing still has all its gates: sums of the times tables
    assert.ok(createGates({ subject: 'german', grade: 12, random, closed: [], readable: () => false }).every((gate) => gate.choices.length >= 2 && / · /.test(gate.question)));
});

test('language: nothing is the right answer in one place and a wrong one for the same question in another', () => {
    for (const id of asked) {
        const kind = LANGUAGE_KINDS[id];
        const items = kind.shape === 'picture' ? [] : kind.items ?? []; // there the picture belongs to the question, see task-pictures.test.mjs
        const said = (item) => questionOf(kind, item);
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

test('language: the further wrong answers of a task fill a fourth and fifth gate, each text once, one of them right', () => {
    for (const [subject, grade] of [['german', 1], ['german', 3], ['english', 4], ['italian', 7]]) {
        const random = seeded(grade + subject.length), seen = new Set();
        for (let i = 0; i < 400; i++) {
            const gate = drawGate({ subject, grade, random, count: 5 });
            seen.add(gate.choices.length);
            assert.equal(new Set(gate.choices).size, gate.choices.length, `${gate.question}: ${gate.choices.join(' | ')}`);
            assert.ok(gate.right >= 0 && gate.right < gate.choices.length, gate.question);
        }
        assert.ok(seen.has(4) || seen.has(5), `${subject} ${grade}: never more than three gates`);
    }
});

test('articles: no noun with two articles is asked', () => {
    const TWO = ['See', 'Band', 'Schild', 'Leiter', 'Tor', 'Kiefer', 'Steuer', 'Gehalt', 'Moment', 'Teil', 'Verdienst', 'Erbe', 'Bund', 'Golf', 'Heide', 'Otter', 'Tau', 'Weise',
        'Joghurt', 'Keks', 'Bonbon', 'Liter', 'Meter', 'Ketchup', 'Gummi', 'Cola', 'Virus', 'Filter', 'Blog', 'Laptop', 'Radar', 'Knäuel', 'Barock', 'Dschungel', 'Pyjama', 'Curry', 'Spray', 'Event', 'Poster', 'Match', 'Nutella', 'Triangel', 'Drittel', 'Zubehör', 'Kompromiss', 'Bereich', 'Mail', 'E-Mail', 'SMS', 'Paprika', 'Python', 'Sellerie', 'Dotter', 'Fussel', 'Häcksel', 'Lasso', 'Silo', 'Sakko', 'Terminal', 'Toast', 'Break', 'Hybrid', 'Mündel', 'Ar', 'Zigarillo'];
    const nouns = LANGUAGE_KINDS.article.items.map((item) => item.text);
    assert.ok(nouns.length > 20);
    assert.deepEqual(nouns.filter((noun) => TWO.includes(noun)), []);
});

test('translations: no gate shows a word that is right for the question, too (the `also` of the word lists)', () => {
    const words = { english: [], italian: [] };
    for (const kind of Object.values(LANGUAGE_KINDS)) if (kind.lists) words[kind.field === 'en' ? 'english' : 'italian'].push(...kind.lists.flat());
    let seen = 0;
    for (const [subject, field] of [['english', 'en'], ['italian', 'it']]) for (const grade of GRADES.slice(2)) {
        const random = seeded(grade * 31);
        for (let i = 0; i < 2500; i++) {
            const gate = drawGate({ subject, grade, random });
            const word = /^Was heißt „(.+)“ auf (?:Englisch|Italienisch)\?$/.exec(gate.question)?.[1];
            if (!word) continue;
            seen += 1;
            const asked = words[subject].filter((each) => each.de === word);
            for (const choice of gate.choices) {
                if (choice === gate.answer) continue;
                for (const other of words[subject].filter((each) => each[field] === choice)) assert.ok(!asked.some((each) => alike(each, other, field)), `${gate.question} ${gate.choices.join(' | ')}`);
            }
        }
    }
    assert.ok(seen > 10000);
    // the filter does catch the pairs it is there for
    assert.ok(ambiguous({ question: 'Was heißt „laufen“ auf Englisch?', answer: 'run', choices: ['run', 'go', 'sleep'] }));
    assert.ok(ambiguous({ question: 'Welches Bild ist das?', answer: 'Metapher', also: ['Vergleich'], choices: ['Metapher', 'Vergleich', 'Ironie'] }));
    assert.ok(!ambiguous({ question: 'Was heißt „laufen“ auf Englisch?', answer: 'run', choices: ['run', 'read', 'sleep'] }));
    // per language: "forte" is loud and strong, "loud" and "strong" are two things
    assert.ok(ambiguous({ question: 'Was heißt „laut“ auf Italienisch?', answer: 'rumoroso', choices: ['rumoroso', 'forte', 'piccolo'] }));
    assert.ok(!ambiguous({ question: 'Was heißt „laut“ auf Englisch?', answer: 'loud', choices: ['loud', 'strong', 'small'] }));
});

test('the list behind the filter names kinds that exist', () => {
    for (const kind of KINDS_WITH_OVERLAP) assert.ok(LANGUAGE_KINDS[kind], kind);
});

// ---- the questions of a race ----

test('every subject and grade fills a race: two to five gates, one right, all texts fit, nothing twice, guessing wins none', () => {
    for (const most of [MOST, 4, 3]) for (const subject of SUBJECTS) {
        const places = Array.from({ length: MOST + 1 }, (_, count) => new Array(count).fill(0)); // where the right gate stood, by the number of gates
        for (const grade of GRADES) {
            const random = seeded(grade * 101 + subject.length + most);
            for (let race = 0; race < 60; race++) {
                const gates = createGates({ subject, grade, random, most });
                assert.equal(gates.length, levelFor(grade).gates);
                assert.equal(new Set(gates.map((gate) => `${gate.question}|${gate.answer}`)).size, gates.length, `${subject} ${grade}: a question twice`);
                for (const gate of gates) {
                    const count = gate.choices.length;
                    assert.ok(count >= LEAST && count <= most, `${subject} ${grade}: ${count} gates with ${most} at most`);
                    assert.equal(new Set(gate.choices).size, count);
                    assert.equal(gate.choices[gate.right], gate.answer);
                    assert.ok(gate.question.length <= QUESTION_LENGTH, gate.question);
                    for (const choice of gate.choices) for (const line of boardLines(choice)) assert.ok(line.length <= BOARD_LINE, choice);
                    if (count > 3) for (const choice of gate.choices) assert.ok(choice.length <= (count > 4 ? SHORTEST_BOARD : SHORT_BOARD), `${choice}: too long for one of ${count} boards`);
                    places[count][gate.right] += 1;
                }
                const blind = guessWins(gates.map((gate) => gate.choices.length), levelFor(grade).needed);
                assert.ok(blind <= 0.03, `${subject} ${grade}: guessing wins ${blind}`);
                assert.ok(gates.some((gate) => gate.choices.length !== gates[0].choices.length), `${subject} ${grade}: every question has ${gates[0].choices.length} gates`);
            }
        }
        for (const row of places.filter((each) => each.reduce((a, b) => a + b, 0) > 400)) {
            const all = row.reduce((a, b) => a + b);
            for (const place of row) assert.ok(place / all > 0.7 / row.length && place / all < 1.3 / row.length, `${subject}, ${row.length} gates: the right one from left to right ${row.join(' ')}`);
        }
        if (subject === 'math') for (let count = LEAST; count <= most; count++) assert.ok(places[count].reduce((a, b) => a + b, 0) > 600, `maths with ${most} at most: ${count} gates are rare`);
    }
});

test('how many gates fit side by side follows the width of the window: three at least, five at most', () => {
    assert.deepEqual([200, 246, 320, 360, 390, 568, 1100].map(gatesAcross), [3, 3, 4, 5, 5, 5, 5]);
});

test('guessing: the chance is worked out from the gates of each question', () => {
    assert.ok(Math.abs(guessWins([2, 2], 2) - 0.25) < 1e-12 && Math.abs(guessWins([2, 4], 1) - 0.625) < 1e-12);
    assert.ok(Math.abs(guessWins([3, 3, 3], 0) - 1) < 1e-12);
    assert.ok(guessWins(new Array(8).fill(2), 6) > 0.1, 'eight questions with two gates would be won by guessing');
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
        const blind = guessWins(new Array(gates).fill(3), needed); // with one gate in three
        assert.ok(blind < 0.021, `grade ${grade}: ${blind}`);
    }
});

// ---- the course ----

test('the course: straight and level before every gate, no wild bends or hills, the same for the same chance', () => {
    for (const grade of [1, 3, 7]) for (let seed = 1; seed <= 25; seed++) {
        const gates = createGates({ subject: 'math', grade, random: seeded(seed) });
        const track = createTrack({ gates, grade, random: seeded(seed) });
        assert.equal(track.stops.length, gates.length);
        for (const stop of track.stops) for (let z = stop - track.cruise * 1.8; z <= stop + 6; z += 1) {
            assert.ok(Math.abs(curveAt(track, z)) < 1e-6, `bend at a gate, seed ${seed}`);
            assert.ok(Math.abs(heightAt(track, z) - heightAt(track, stop)) < 0.4, `hill at a gate, seed ${seed}`);
        }
        for (let z = 0; z < track.length; z += SEGMENT) {
            assert.ok(Math.abs(curveAt(track, z)) < 0.035 && Math.abs(heightAt(track, z)) < 25);
            assert.ok(Math.abs(heightAt(track, z + 1) - heightAt(track, z)) < 0.4, 'too steep');
        }
        assert.ok(track.curve.filter((c) => Math.abs(c) > 0.004).length * SEGMENT > track.length * 0.3, 'it winds');
        for (const thing of track.things) assert.ok(Math.abs(thing.x) > HALF + 1, 'nothing stands on the way');
        for (const spark of track.sparks) assert.ok(Math.abs(spark.x) <= HALF && track.stops.every((stop) => stop < spark.z || stop - spark.z > track.cruise * 1.5), 'no spark right before a gate');
        assert.deepEqual(track.stops, createTrack({ gates, grade, random: seeded(seed) }).stops);
    }
});

// ---- whole races ----

test('a race takes one to two minutes, whatever the child does, and always leaves time to think', () => {
    for (const subject of SUBJECTS) for (const grade of [1, 2, 3, 4, 5, 7, 9, 11, 13]) {
        for (const play of [undefined, lane(0), fidget, child(1), child(0)]) for (let seed = 1; seed <= 4; seed++) {
            const { run, shown } = race(seed * 13 + grade, subject, grade, play);
            assert.ok(run.t > 58 && run.t < 125, `${subject} ${grade}: ${run.t.toFixed(0)} s`); // the longest: every gate wrong, and every line about it read
            shown.forEach((seconds, i) => assert.ok(seconds > thinkSeconds(run.gates[i], grade) - 0.35, `${subject} ${grade}: only ${seconds.toFixed(2)} s for "${run.gates[i].question}"`));
        }
    }
});

test('a child who knows no answer flies longer only by the lines it reads about them: a wind makes up for the missing gusts', () => {
    for (const subject of SUBJECTS) for (const grade of [1, 3, 5, 9, 13]) for (let seed = 1; seed <= 3; seed++) {
        const all = race(seed * 7 + grade, subject, grade, child(1)), none = race(seed * 7 + grade, subject, grade, child(0));
        assert.equal(none.run.good, 0);
        // a wrong gate shows its answer, and how one gets to it, for 5 s at most: 3.6 s longer than a right one; more than that the child is not kept
        const longer = none.run.t - all.run.t;
        assert.ok(longer > 0 && longer < levelFor(grade).gates * 4 + 1, `${subject} ${grade}: ${longer.toFixed(1)} s longer`);
        assert.ok(none.run.t < 125, `${subject} ${grade}: ${none.run.t.toFixed(0)} s with every gate wrong`);
    }
});

test('a right gate makes faster, a wrong one slower and never stops; the others are passed one by one', () => {
    const run = createRun({ gates: createGates({ subject: 'math', grade: 3, random: seeded(1) }), grade: 3, random: seeded(2) });
    const { cruise } = run.track;
    const through = (right) => {
        const before = run.passed;
        while (run.passed === before) { const gate = run.gates[run.passed], count = gate.choices.length; steer(run, laneX(right ? gate.right : (gate.right + 1) % count, count)); advance(run, 1 / 60); }
        let low = Infinity, high = 0;
        for (let i = 0; i < 90; i++) { advance(run, 1 / 60); low = Math.min(low, run.speed); high = Math.max(high, run.speed); }
        return { low, high };
    };
    assert.equal(place(run), 4);
    assert.ok(through(true).high > cruise * 1.5);
    const slow = through(false);
    assert.ok(slow.low < cruise * 0.6 && slow.low > cruise * 0.4);
    assert.equal(board(run).result.right, false); // the right answer still stands on the board
    for (let i = 0; i < 6; i++) through(true);
    assert.equal(run.good, 7);
    assert.equal(place(run), 1);
    assert.ok(run.rivals.every((rival) => rival.lead < 0));
});

test('the arches of a gate share the width of the way: every one is found from its middle and from near its posts', () => {
    for (let count = LEAST; count <= MOST; count++) {
        const wide = (2 * HALF) / count;
        for (let lane = 0; lane < count; lane++) {
            assert.equal(nearestLane(laneX(lane, count), count), lane);
            for (const off of [-0.45, 0.45]) assert.equal(nearestLane(laneX(lane, count) + off * wide, count), lane);
        }
        assert.ok(Math.abs(laneX(0, count) + laneX(count - 1, count)) < 1e-9, 'the same room left and right');
        assert.ok(Math.abs(laneX(0, count) + HALF - wide / 2) < 1e-9, 'the first arch begins at the rim of the way');
        assert.equal(nearestLane(-99, count), 0);
        assert.equal(nearestLane(99, count), count - 1);
    }
    assert.deepEqual([0, 1, 2].map((lane) => laneX(lane)), [-4, 0, 4]);
});

test('a dragon nobody steers flies through an arch and not into a post, however many arches there are; the keys step from arch to arch', () => {
    for (let seed = 1; seed <= 12; seed++) {
        const gates = createGates({ subject: 'math', grade: 3, random: seeded(seed) });
        const run = createRun({ gates, grade: 3, random: seeded(seed + 40) });
        while (!run.done) {
            const before = run.passed;
            advance(run, 1 / 60);
            if (run.passed === before) continue;
            const count = gates[before].choices.length, wide = (2 * HALF) / count;
            assert.ok(Math.abs(run.x - laneX(run.last.lane, count)) < wide * 0.3, `seed ${seed}, ${count} arches: at ${run.x.toFixed(2)} m, ${(Math.abs(run.x - laneX(run.last.lane, count)) / wide).toFixed(2)} of an arch from its middle`);
        }
    }
    const run = createRun({ gates: createGates({ subject: 'math', grade: 3, random: seeded(3) }), grade: 3, random: seeded(3) }), count = run.gates[0].choices.length;
    steer(run, laneX(0, count));
    for (let lane = 1; lane < count; lane++) { sidestep(run, 1); assert.ok(Math.abs(run.target - laneX(lane, count)) < 1e-9); }
    sidestep(run, 1);
    assert.ok(Math.abs(run.target - laneX(count - 1, count)) < 1e-9, 'no further than the last arch');
});

test('a bend carries the dragon outwards, the finger holds it, and full rows of sparks give a gust', () => {
    const run = createRun({ gates: createGates({ subject: 'math', grade: 3, random: seeded(4) }), grade: 3, random: seeded(4) });
    let out = 0;
    while (run.passed === 0) { advance(run, 1 / 60); out = Math.max(out, Math.abs(run.x)); }
    assert.ok(out > 2, `drifted ${out.toFixed(1)} m`);
    const held = createRun({ gates: createGates({ subject: 'math', grade: 3, random: seeded(4) }), grade: 3, random: seeded(4) });
    out = 0;
    while (held.passed === 0) { steer(held, 0); advance(held, 1 / 60); out = Math.max(out, Math.abs(held.x)); }
    assert.ok(out < 1.3, `held within ${out.toFixed(1)} m`);
    const eager = createRun({ gates: createGates({ subject: 'math', grade: 3, random: seeded(4) }), grade: 3, random: seeded(4) });
    let rows = 0;
    while (!eager.done) {
        const spark = eager.track.sparks.find((each) => each.z > eager.z);
        if (spark) steer(eager, spark.x);
        advance(eager, 1 / 60);
        rows += eager.notes.splice(0).filter((note) => note.kind === 'row').length;
    }
    assert.ok(rows >= 5, `${rows} full rows`);
});

test('the race rules stay pure', () => {
    for (const file of ['rules.js', 'track.js', 'sim.js']) {
        const source = readFileSync(new URL(`../src/games/race/${file}`, import.meta.url), 'utf8');
        assert.ok(!/Math\.random|Date\.now|document\.|window\./.test(source), file);
    }
});

test('the sign over the boards: what is asked and its sentence have a line each; a low sign leaves out what a gap says by itself', () => {
    assert.equal(signText('Was passt?  Mia ___ das Tor.', true), 'Was passt?\nMia ___\u00a0das Tor.');
    assert.equal(signText('Was passt?  Mia ___ das Tor.', false), 'Mia ___\u00a0das Tor.');
    assert.equal(signText('Welches Wort schreibt man groß?  … der hund bellt …', true), 'Welches Wort schreibt man groß?\n…\u00a0der hund bellt\u00a0…');
    assert.equal(signText('Welches Wort schreibt man groß?  … der hund bellt …', false), 'Welches Wort schreibt man groß? …\u00a0der hund bellt\u00a0…', 'without a gap nothing says what is asked');
    for (const low of [true, false]) assert.equal(signText('7 · 8 = ?', low), '7 · 8 = ?');
    for (const [subject, grade] of [['german', 2], ['german', 4], ['english', 4], ['math', 3]]) {
        for (const gate of createGates({ subject, grade, random: seeded(`sign ${subject} ${grade}`), count: 8 })) {
            const two = signText(gate.question, true), one = signText(gate.question, false);
            assert.ok(two.split('\n').length <= 2 && !one.includes('\n') && !/ {2}/.test(two + one), gate.question);
            assert.equal(two.includes('\n'), / {2}/.test(gate.question), gate.question);
        }
    }
});

test('a gate keeps its task as the engine made it, so a miss can tell practice the rule behind it', () => {
    let rules = 0;
    for (const subject of ['math', 'english', 'german']) {
        for (const grade of [3, 6, 9]) {
            for (const gate of createGates({ subject, grade, random: seeded(`kept ${subject} ${grade}`), count: 10 })) {
                if (!gate.task) { assert.equal(gate.chapter, undefined, 'only the way out has no task'); continue; }
                assert.deepEqual([gate.task.answer, gate.task.chapter], [gate.answer, gate.chapter]);
                if (gate.task.rule) rules += 1;
            }
        }
    }
    assert.ok(rules > 0, 'language tasks bring their rule along');
});

test('the sign writes a maths question as the task sheet does: a gap from a thousand on', () => {
    assert.equal(signText('850 + ? = 1000', true, 'math:plus'), '850 + ? = 1\u00a0000');
    assert.equal(signText('Wann war das?  Im Jahr 1989 ___ die Mauer.', false, 'german:verbs'), signText('Wann war das?  Im Jahr 1989 ___ die Mauer.', false));
    assert.doesNotMatch(signText('Wann war das?  Im Jahr 1989 ___ die Mauer.', false), /1\u00a0989/);
});

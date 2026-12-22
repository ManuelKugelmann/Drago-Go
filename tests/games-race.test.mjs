import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { drawGate, createGates, wrongNumbers, boardLines, ambiguous, thinkSeconds, levelFor, isWon, placeFor, passMarks, BOARD_LINE, QUESTION_LENGTH } from '../src/games/race/rules.js';
import { createTrack, curveAt, heightAt, laneX, HALF, SEGMENT } from '../src/games/race/track.js';
import { createRun, advance, steer, board, place } from '../src/games/race/sim.js';
import { LANGUAGE_KINDS } from '../src/data/tasks/index.js';
import { LANGUAGE_BY_GRADE } from '../src/data/curriculum.js';
import { KINDS_WITH_OVERLAP } from '../src/data/tasks/overlap.js';
import { alike } from '../src/tasks/alike.js';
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
    assert.ok(ambiguous({ question: 'Wozu gehört „fish“?', answer: 'Tiere', choices: ['Tiere', 'Einkaufen', 'Schule'] }));
    assert.ok(!ambiguous({ question: 'Was heißt „laufen“ auf Englisch?', answer: 'run', choices: ['run', 'read', 'sleep'] }));
    // per language: "forte" is loud and strong, "loud" and "strong" are two things
    assert.ok(ambiguous({ question: 'Was heißt „laut“ auf Italienisch?', answer: 'rumoroso', choices: ['rumoroso', 'forte', 'piccolo'] }));
    assert.ok(!ambiguous({ question: 'Was heißt „laut“ auf Englisch?', answer: 'loud', choices: ['loud', 'strong', 'small'] }));
});

test('the list behind the filter names kinds that exist', () => {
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

function race(seed, subject, grade, play) {
    const run = createRun({ gates: createGates({ subject, grade, random: seeded(seed) }), grade, random: seeded(seed + 500) });
    const hands = seeded(seed + 9000);
    const shown = []; // seconds each question stood before its gate
    let since = 0, index = -1;
    for (let frame = 0; frame < 60 * 200 && !run.done; frame++) {
        const now = board(run);
        if (now && !now.result && now.index !== index) { index = now.index; since = run.t; }
        play?.(run, hands, index >= 0 && !now?.result ? run.t - since : 0);
        const before = run.passed;
        advance(run, 1 / 60);
        if (run.passed > before) shown.push(run.t - since);
        for (const value of [run.x, run.z, run.speed, run.height, run.lean]) assert.ok(Number.isFinite(value));
        run.notes.length = 0;
    }
    assert.ok(run.done, `${subject} ${grade} arrives`);
    assert.equal(run.good + run.bad, run.gates.length);
    return { run, shown, won: isWon(run.good, grade) };
}

const lane = (which) => (run) => steer(run, laneX(which));
const fidget = (run, hands) => { if (hands() < 0.03) steer(run, hands() < 0.2 ? null : (hands() * 2 - 1) * HALF); };
// Knows `share` of the answers; decides after 1.5 to 4 seconds, points a little beside the lane, lifts the finger now and then.
const child = (share) => {
    let index = -1, goal = 0, after = 0;
    return (run, hands, waited) => {
        if (run.passed !== index) { index = run.passed; after = 1.5 + 2.5 * hands(); const gate = run.gates[index]; goal = !gate ? 0 : laneX(hands() < share ? gate.right : (gate.right + (hands() < 0.5 ? 1 : 2)) % 3) + (hands() - 0.5) * 2.4; }
        if (waited > after) steer(run, goal);
        else if (hands() < 0.02) steer(run, hands() < 0.5 ? null : (hands() * 2 - 1) * HALF);
    };
};

test('a race takes a minute to a minute and a half, whatever the child does, and always leaves time to think', () => {
    for (const subject of SUBJECTS) for (const grade of [1, 2, 3, 4, 5, 7, 9, 11, 13]) {
        for (const play of [undefined, lane(0), fidget, child(1), child(0)]) for (let seed = 1; seed <= 4; seed++) {
            const { run, shown } = race(seed * 13 + grade, subject, grade, play);
            assert.ok(run.t > 58 && run.t < 101, `${subject} ${grade}: ${run.t.toFixed(0)} s`);
            shown.forEach((seconds, i) => assert.ok(seconds > thinkSeconds(run.gates[i], grade) - 0.35, `${subject} ${grade}: only ${seconds.toFixed(2)} s for "${run.gates[i].question}"`));
        }
    }
});

function wins(play, grade, races = 300) {
    let won = 0;
    for (let seed = 1; seed <= races; seed++) if (race(seed, 'math', grade, play?.make ? play.make() : play).won) won += 1;
    return won / races;
}

test('who does not look does not win; who knows most answers does', () => {
    for (const grade of [2, 6]) {
        for (const blind of [undefined, lane(0), lane(1), lane(2), fidget]) assert.ok(wins(blind, grade) <= 0.06, `grade ${grade}: a blind hand wins ${wins(blind, grade)}`);
        assert.ok(wins({ make: () => child(0.9) }, grade) >= 0.88);
        assert.equal(wins({ make: () => child(1) }, grade), 1);
    }
});

test('a right gate makes faster, a wrong one slower and never stops; the others are passed one by one', () => {
    const run = createRun({ gates: createGates({ subject: 'math', grade: 3, random: seeded(1) }), grade: 3, random: seeded(2) });
    const { cruise } = run.track;
    const through = (right) => {
        const before = run.passed;
        while (run.passed === before) { const gate = run.gates[run.passed]; steer(run, laneX(right ? gate.right : (gate.right + 1) % 3)); advance(run, 1 / 60); }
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

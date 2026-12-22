// "Funkenfluss": the two rivers, and whole rounds played by children who do nothing, move blindly, guess or know.
import test from 'node:test';
import assert from 'node:assert/strict';
import { CLOUD, COLUMNS, EMBER, FLUFF, LINE_LOW, PACKETS, createFlow, lineAt, lineY, meanLine, moveFlow, send } from '../src/games/ember/flow.js';
import { ASKED, GATE_PLACES, START_LINE, STEP, advance, createRound, feed, flying, greyFlow, riverFlow, steer } from '../src/games/ember/sim.js';
import { GATE_SIZE, gateAt, keptOnScreen, layoutOf, screenY } from '../src/games/ember/layout.js';
import { LAST_LEVEL, createPace } from '../src/games/ember/pace.js';
import { seeded } from './seeded.mjs';

const GRADES = Array.from({ length: 13 }, (_, index) => index + 1);
const share = (list, test) => list.filter(test).length / list.length;
const middle = (numbers) => [...numbers].sort((a, b) => a - b)[numbers.length >> 1];

/**
 * Plays one round. kind: 'idle' never touches the screen; 'blind' drags about, over whatever is there; 'knows' reads,
 * picks the right gate in `skill` of the sets (1/3 = guesses), leads the river to most clouds and back to the middle.
 */
function play(kind, { subject = 'math', grade = 3, seed = 1, skill = 0.85, prepare, watch } = {}) {
    const chance = seeded(seed * 7919 + 11), round = createRound({ subject, grade, random: seeded(seed) });
    prepare?.(round);
    let plan = null, wait = 0, back = 0, most = 0, low = 1, peak = START_LINE, drop = 0;
    while (!round.done) {
        assert.ok(round.t < 900, 'a round comes to an end');
        if (kind === 'blind') {
            wait -= STEP;
            if (wait <= 0) {
                wait = 0.4 + chance() * 3;
                if (round.gates && chance() < 0.7) feed(round, Math.floor(chance() * 3));
                else steer(round, chance());
            }
        } else if (kind === 'knows') {
            if (round.gates && !plan) {
                const wrong = [0, 1, 2].filter((gate) => gate !== round.gates.right);
                plan = { gate: chance() < skill ? round.gates.right : wrong[Math.floor(chance() * 2)], at: round.t + 1.5 + round.gates.question.length * 0.06 + chance() * 4 };
            }
            if (!round.gates && plan) { plan = null; steer(round, 0.5); }
            if (plan && round.t >= plan.at && round.feeding < 0) feed(round, plan.gate);
            for (const note of round.notes) if (note.type === 'cloud' && round.feeding < 0 && chance() < 0.7) { steer(round, note.x); back = round.t + 4; }
            if (back && round.t > back && round.feeding < 0) { steer(round, 0.5); back = 0; }
        }
        round.notes.length = 0;
        advance(round, STEP);
        watch?.(round);
        const line = meanLine(round.flow);
        low = Math.min(low, line);
        most = Math.max(most, flying(round));
        peak = Math.max(peak, line);
        drop = Math.max(drop, peak - line);
    }
    return { won: round.won, t: round.t, right: round.right, asked: round.asked, ending: round.ending, most, low, drop, line: meanLine(round.flow) };
}
// other children in every grade and subject, but always the same ones
const many = (kind, count, options) => Array.from({ length: count }, (_, i) => play(kind, { ...options, seed: i + 1 + (options.grade ?? 0) * 1000 + (options.subject ?? '').length * 20000 }));

// ---- the flow ----

test('sparks and fluff cancel one for one', () => {
    const flow = createFlow(0.5), rules = { gain: 0.002, caught: 0.15, onGate() {} };
    for (let i = 0; i < 1200; i++) {
        const x = ((i * 7) % COLUMNS + 0.5) / COLUMNS;
        if (i % 6 === 0) {
            send(flow, { kind: EMBER, x: 0.5, y: 0, toX: x, toY: LINE_LOW, speed: 0.9, amount: 1 });
            send(flow, { kind: FLUFF, x: 0.5, y: 1, toX: x, toY: 0.7, speed: 0.5, amount: 1 });
        }
        moveFlow(flow, STEP, rules);
    }
    for (let i = 0; i < 300; i++) moveFlow(flow, STEP, rules);
    assert.equal(flow.left, PACKETS, 'everything has landed');
    assert.ok(Math.abs(meanLine(flow) - 0.5) < 0.004, `the line is at ${meanLine(flow)}`);
    assert.equal(flow.hits, 400);
});

test('the stronger river moves the line, first where it arrives, and the line stays in the valley', () => {
    const pushed = createFlow(0.5), rules = { gain: 0.004, caught: 0.15, onGate() {} };
    for (let i = 0; i < 40; i++) {
        send(pushed, { kind: EMBER, x: 0.2, y: 0, toX: 0.2, toY: LINE_LOW, speed: 0.9, amount: 1 });
        for (let step = 0; step < 3; step++) moveFlow(pushed, STEP, rules);
    }
    assert.ok(lineAt(pushed, 0.2) > lineAt(pushed, 0.8) + 0.05);
    assert.ok(Math.abs(lineY(pushed, 0.2) - (LINE_LOW + lineAt(pushed, 0.2) * (1 - LINE_LOW))) < 1e-6);
    for (const kind of [EMBER, FLUFF]) {
        const flow = createFlow(0.5);
        for (let i = 0; i < 2000; i++) {
            send(flow, { kind, x: 0.5, y: kind === EMBER ? 0 : 1, toX: 0.5, toY: 0.7, speed: 0.9, amount: 5 });
            moveFlow(flow, STEP, { ...rules, gain: 0.02 });
        }
        assert.ok(flow.line.every((each) => each >= 0 && each <= 1));
    }
});

test('a cloud turns into light where the river meets it, and pushes a dent where nobody is', () => {
    const cloudAt = (withRiver) => {
        const flow = createFlow(0.5), rules = { gain: 0.004, caught: 0.15, onGate() {} };
        let caught = 0, dents = 0;
        send(flow, { kind: CLOUD, x: 0.5, y: 1, toX: 0.5, toY: 0.7, speed: 0.3, amount: 8 });
        for (let i = 0; i < 200; i++) {
            if (withRiver) send(flow, { kind: EMBER, x: 0.5, y: 0.3, toX: 0.5, toY: LINE_LOW, speed: 0.9, amount: 0.001 });
            const met = moveFlow(flow, STEP, rules);
            caught += met.caught;
            dents += met.dents;
        }
        return { caught, dents, line: meanLine(flow) };
    };
    const met = cloudAt(true), missed = cloudAt(false);
    assert.deepEqual([met.caught, met.dents, missed.caught, missed.dents], [1, 0, 0, 1]);
    assert.ok(0.5 - met.line < (0.5 - missed.line) * 0.2);
});

// ---- what the child does ----

test('the same round comes out of the same input, whatever the length of the frames', () => {
    const run = (frame) => {
        const round = createRound({ subject: 'math', grade: 4, random: seeded(8) });
        const at = (seconds) => { while (round.t < seconds - 1e-6) advance(round, Math.min(frame, seconds - round.t)); };
        at(5); steer(round, 0.3); at(7); feed(round, 1); at(12); steer(round, 0.6); at(20);
        return [...round.flow.line, round.right, round.wrong, round.asked, round.flow.hits];
    };
    assert.deepEqual(run(STEP), run(STEP));
    assert.deepEqual(run(STEP), run(STEP * 3));
});

test('a gate has to be filled: sparks in it are missing at the line, and a gate left half full keeps them', () => {
    const round = createRound({ subject: 'math', grade: 3, random: seeded(3) });
    while (!round.gates) advance(round, STEP);
    const gate = round.gates.right, other = (gate + 1) % 3;
    feed(round, gate);
    advance(round, 1.2);
    const half = round.gates.charge[gate];
    assert.ok(half > 0 && half < round.gates.takes);
    steer(round, 0.5);
    advance(round, 2);
    assert.ok(round.gates.charge[gate] >= half, 'what is in stays in');
    assert.equal(round.gates.charge[other], 0, 'the river touches no gate it was not sent to');
    feed(round, gate);
    advance(round, 2.5);
    assert.deepEqual([round.right, round.gates], [1, null]);
    assert.ok(riverFlow(round) > riverFlow({ right: 0 }), 'the river has grown');
});

test('reading is free: while gates stand and none is fed, nothing is lost', () => {
    for (const seed of [1, 2, 3, 4]) {
        const round = createRound({ subject: 'german', grade: 4, random: seeded(seed) });
        while (!round.gates) advance(round, STEP);
        advance(round, 3);
        assert.ok(greyFlow(round) <= riverFlow(round));
        const before = meanLine(round.flow);
        for (let i = 0; i < 20; i++) { advance(round, 1); steer(round, 0.5); }
        assert.ok(round.gates, 'the same gates still stand');
        // a cloud may come down meanwhile; the river in the middle and the calm grey make up for it
        assert.ok(meanLine(round.flow) > before - 0.12, `seed ${seed}: ${before} -> ${meanLine(round.flow)}`);
    }
});

test('there is no clock on a task: who thinks for long without a touch can still answer it', () => {
    for (const thinks of [50, 85]) {
        const round = createRound({ subject: 'math', grade: 3, random: seeded(6) });
        while (!round.gates) advance(round, STEP);
        const before = meanLine(round.flow), { right } = round.gates;
        advance(round, thinks);
        assert.ok(!round.done && round.gates && round.asked === 1, `${thinks} s: ${round.ending}`);
        assert.ok(meanLine(round.flow) > before - 0.12, `the line fell from ${before} to ${meanLine(round.flow)}`);
        feed(round, right);
        advance(round, 4);
        assert.equal(round.right, 1);
    }
    // then the answer is shown and new gates come; only after two sets without a touch the round ends
    const round = createRound({ subject: 'math', grade: 3, random: seeded(6) });
    advance(round, 100);
    assert.deepEqual([round.done, round.skipped, round.asked], [false, 1, 2]);
});

test('for the first time the gates wait until the river was moved once', () => {
    const round = createRound({ subject: 'math', grade: 1, random: seeded(1), hold: true });
    advance(round, 20);
    assert.equal(round.asked, 0);
    steer(round, 0.7);
    advance(round, 4);
    assert.equal(round.asked, 1);
});

test('nothing is ever lost for good: from the very bottom, right gates in a row still win', () => {
    for (const grade of [1, 3, 5, 13]) {
        for (let seed = 1; seed <= 25; seed++) {
            const result = play('knows', { grade, seed, skill: 1, prepare: (round) => round.flow.line.fill(0) });
            assert.ok(result.won && result.right <= 8, `grade ${grade} seed ${seed}: ${JSON.stringify(result)}`);
        }
    }
});

// ---- whole rounds ----

test('who does nothing never wins, and the round ends by itself', () => {
    for (const grade of GRADES) {
        for (const result of many('idle', 3, { grade })) {
            assert.deepEqual([result.won, result.ending], [false, 'waited'], `grade ${grade}`);
            assert.ok(result.t < 200 && result.line > 0.1, `the sun is never swallowed: ${result.t} s, ${result.line}`);
        }
    }
});

test('who moves blindly or guesses seldom wins, in every grade', () => {
    for (const [kind, skill] of [['blind'], ['knows', 1 / 3]]) {
        const all = GRADES.map((grade) => many(kind, 14, { grade, skill }));
        for (const [i, results] of all.entries()) assert.ok(share(results, (each) => each.won) <= 0.22, `${kind} grade ${GRADES[i]}: ${share(results, (each) => each.won)}`);
        assert.ok(share(all.flat(), (each) => each.won) <= 0.06, `${kind}: ${share(all.flat(), (each) => each.won)}`);
    }
});

test('who answers most tasks rightly wins nearly always, in one to two minutes, with ups and downs', () => {
    const all = [];
    for (const subject of ['math', 'german', 'english', 'italian']) {
        for (const grade of GRADES.filter((each) => each >= (['math', 'german'].includes(subject) ? 1 : 3))) {
            const results = many('knows', 12, { subject, grade, skill: 0.88 }), label = `${subject} ${grade}`, seconds = middle(results.map((each) => each.t));
            all.push(...results);
            assert.ok(share(results, (each) => each.won) >= 0.75, `${label}: ${share(results, (each) => each.won)}`);
            assert.ok(seconds >= 55 && seconds <= 120, `${label}: ${seconds} s`);
            assert.ok(Math.max(...results.map((each) => each.asked)) <= ASKED, label);
        }
    }
    assert.ok(share(all, (each) => each.won) >= 0.93, `${share(all, (each) => each.won)}`);
    assert.ok(middle(all.map((each) => each.drop)) >= 0.15, `the line falls back by ${middle(all.map((each) => each.drop))}`);
});

test('the pool of packets is never used up, and nothing is thrown away', () => {
    for (const kind of ['blind', 'knows']) for (const result of many(kind, 30, { grade: 6, skill: 1 })) assert.ok(result.most < PACKETS * 0.8, `${result.most} packets`);
});

// ---- where things lie on the screen ----

test('gates lie apart, on the screen and in reach on every phone', () => {
    for (const [width, height] of [[360, 640], [360, 780], [384, 832], [412, 915]]) {
        const layout = layoutOf(width, height, 190), { boxes } = layout, label = `${width}x${height}`;
        assert.ok(GATE_SIZE.width >= 48 && GATE_SIZE.height >= 48);
        for (const [i, box] of boxes.entries()) {
            assert.ok(box.left >= 0 && box.left + box.width <= width && box.top > height * 0.4 && box.top + box.height < height, label);
            assert.equal(gateAt(layout, box.left + box.width / 2, box.top + box.height / 2), i, label);
            for (const other of boxes.slice(i + 1)) assert.ok(box.left + box.width <= other.left || other.left + other.width <= box.left || Math.abs(box.top - other.top) >= box.height + 8, `${label}: gates touch`);
            assert.ok(Math.abs(box.left + box.width / 2 - width / 2) > box.width / 2 + 24, `${label}: the middle stays free`);
        }
        assert.equal(gateAt(layout, width / 2, height * 0.7), -1);
        assert.ok(layout.lowY - layout.topY >= 130, `${label}: ${layout.lowY - layout.topY} px between the lowest line and the source`);
        assert.ok(screenY(layout, 0) === layout.sunY && Math.abs(screenY(layout, 1) - layout.topY) < 1e-6);
    }
    assert.equal(GATE_PLACES.length, 3);
});

test('a slow phone paints fewer sparks, step by step, and a pause is no slow picture', () => {
    const pace = createPace();
    for (let i = 0; i < 500; i++) pace.add(16.7);
    assert.equal(pace.level, 0);
    for (let i = 0; i < 100; i++) pace.add(5000);
    assert.equal(pace.level, 0);
    for (let i = 0; i < 50; i++) pace.add(30);
    assert.equal(pace.level, 1);
    const slowStart = createPace();
    for (let i = 0; i < 14; i++) slowStart.add(100);
    for (let i = 0; i < 200; i++) slowStart.add(16.7);
    assert.equal(slowStart.level, 0, 'loading at the start says nothing');
    for (let i = 0; i < 1000; i++) pace.add(30);
    assert.equal(pace.level, LAST_LEVEL);
});

test('a word over an outer gate stays on the screen', () => {
    for (const width of [277, 320, 360, 412]) {
        const { boxes } = layoutOf(width, 640, 120);
        for (const box of boxes) {
            for (const wide of [60, 160, 190]) {
                const middle = keptOnScreen(box.left + box.width / 2, wide, width);
                assert.ok(middle - wide / 2 >= 0 && middle + wide / 2 <= width, `${wide} px at ${width}: ${middle}`);
            }
        }
    }
    assert.equal(keptOnScreen(180, 60, 360), 180, 'a word with room stays where it is');
    assert.equal(keptOnScreen(100, 400, 360), 180, 'a word wider than the screen stands in the middle');
});

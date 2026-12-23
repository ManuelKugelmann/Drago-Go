// "Funkenfluss": the two rivers, and whole rounds played by children who do nothing, move blindly, guess or know.
import test from 'node:test';
import assert from 'node:assert/strict';
import { CLOUD, COLUMNS, EMBER, FLUFF, LANE, LANES, LINE_LOW, PACKETS, createFlow, laneLine, laneOf, laneX, lineAt, lineY, meanLine, moveFlow, send } from '../src/games/ember/flow.js';
import { ASKED, GATE_PLACES, SOURCE, START_LINE, STEP, TIRED, advance, createRound, feed, flying, giftFor, holding, riverFlow, steer } from '../src/games/ember/sim.js';
import { GATE_SIZE, gateAt, keptOnScreen, layoutOf, screenY, valleyY } from '../src/games/ember/layout.js';
import { LAST_LEVEL, createPace } from '../src/games/pace.js';
import { seeded } from './seeded.mjs';

const GRADES = Array.from({ length: 13 }, (_, index) => index + 1);
const share = (list, test) => list.filter(test).length / list.length;
const middle = (numbers) => [...numbers].sort((a, b) => a - b)[numbers.length >> 1];

const lines = (round) => Array.from({ length: LANES }, (_, lane) => laneLine(round.flow, lane));
const farthest = (round) => lines(round).reduce((best, line, lane, all) => (line > all[best] ? lane : best), 0);

/**
 * Plays one round. kind: 'idle' never touches the screen; 'blind' drags about, over whatever is there; 'knows' reads and
 * picks the right gate in `skill` of the sets (1/3 = guesses). moves: 'sweeps' – a child that looks at the valley every
 * second or two, goes to a lane where the fluff has reached the sun, and otherwise leads the river and what a gate
 * gives up the lane that was farthest; 'still' – one that only ever taps gates.
 */
function play(kind, { subject = 'math', grade = 3, seed = 1, skill = 0.85, moves = 'sweeps', prepare, watch } = {}) {
    const chance = seeded(seed * 7919 + 11), round = createRound({ subject, grade, random: seeded(seed) });
    prepare?.(round);
    let plan = null, wait = 0, look = 0, home = 1, most = 0, low = 1, peak = START_LINE, drop = 0, tired = 0;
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
            if (!round.gates && plan) {
                plan = null;
                home = moves === 'still' ? 1 : farthest(round);
                steer(round, laneX(home));
                look = round.t + 1.6;
            }
            if (plan && round.t >= plan.at && round.feeding < 0) feed(round, plan.gate);
            if (moves === 'sweeps' && !round.gates && round.t >= look) {
                look = round.t + 0.8 + chance() * 1.4;
                const all = lines(round), lowest = all.indexOf(Math.min(...all));
                if (chance() < 0.85) steer(round, laneX(all[lowest] < 0.05 ? lowest : home) + (chance() - 0.5) * 0.1);
            }
        }
        round.notes.length = 0;
        advance(round, STEP);
        watch?.(round);
        const line = meanLine(round.flow);
        low = Math.min(low, line);
        most = Math.max(most, flying(round));
        peak = Math.max(peak, line);
        drop = Math.max(drop, peak - line);
        tired = Math.max(tired, round.tired);
    }
    return { won: round.won, t: round.t, right: round.right, asked: round.asked, ending: round.ending, most, low, drop, tired, river: riverFlow(round), line: meanLine(round.flow) };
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
    assert.deepEqual([laneLine(pushed, 1), laneLine(pushed, 2)], [0.5, 0.5], 'every lane has its own line');
    assert.ok(Math.max(...pushed.line.subarray(0, LANE)) - Math.min(...pushed.line.subarray(0, LANE)) < 0.05, 'inside a lane the line evens out');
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

test('what is pushed past the source gets through, what is pushed past the sun lands on it, spark for spark', () => {
    const rules = { gain: 0.004, caught: 0.15, onGate() {} };
    for (const [kind, start, list] of [[EMBER, 0.9, 'through'], [FLUFF, 0.1, 'landed']]) {
        const flow = createFlow(start);
        let past = [0, 0, 0];
        for (let i = 0; i < 900; i++) {
            if (i < 300 && i % 3 === 0) send(flow, { kind, x: laneX(2), y: kind === EMBER ? 0 : 1, toX: laneX(2), toY: 0.5, speed: 0.9, amount: 1 });
            moveFlow(flow, STEP, rules);
            past = past.map((sum, lane) => sum + flow[list][lane]);
        }
        const moved = Math.abs(laneLine(flow, 2) - start) / (rules.gain * LANES); // sparks that moved the line of the lane
        assert.equal(laneLine(flow, 2), kind === EMBER ? 1 : 0);
        assert.ok(Math.abs(past[2] + moved - 100) < 0.01, `${list}: ${past[2]} past the line, ${moved} moved it`);
        assert.deepEqual([past[0], past[1], laneLine(flow, 0), laneLine(flow, 1)], [0, 0, Math.fround(start), Math.fround(start)], 'the other lanes have nothing to do with it');
        assert.deepEqual([...flow[kind === EMBER ? 'landed' : 'through']], [0, 0, 0]);
    }
    assert.deepEqual([laneOf(0.1), laneOf(0.5), laneOf(0.99), laneOf(laneX(2))], [0, 1, 2, 2]);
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
    assert.ok(riverFlow(round) > riverFlow({ right: 0, tired: 0 }), 'the river has grown');
});

test('reading is free: while gates stand and none is fed, the grey only holds, in every lane', () => {
    for (const seed of [1, 2, 3, 4]) {
        const round = createRound({ subject: 'german', grade: 4, random: seeded(seed) });
        while (!round.gates) advance(round, STEP);
        steer(round, laneX(seed % LANES));
        advance(round, 4); // what was in the air has landed
        assert.ok(holding(round));
        const before = lines(round), { tired, woken } = round;
        for (let i = 0; i < 20; i++) { advance(round, 1); steer(round, laneX(seed % LANES)); }
        assert.ok(round.gates, 'the same gates still stand');
        for (const [lane, line] of lines(round).entries()) assert.ok(Math.abs(line - before[lane]) < 0.03, `seed ${seed} lane ${lane}: ${before[lane]} -> ${line}`);
        assert.deepEqual([round.tired, round.woken], [tired, woken]);
    }
    // not even with fluff at the sun in every lane: the sun does not get more tired while the child thinks
    const round = createRound({ subject: 'math', grade: 2, random: seeded(9) });
    while (!round.gates) advance(round, STEP);
    round.flow.line.fill(0);
    advance(round, 30);
    assert.equal(round.tired, 0);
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

test('for the first time the gates and the grey wait until the river was moved once', () => {
    const round = createRound({ subject: 'math', grade: 1, random: seeded(1), hold: true });
    advance(round, 20);
    assert.equal(round.asked, 0);
    // the river arrives before the first fluff does: its lane goes up a little and stays there
    for (const [lane, line] of lines(round).entries()) assert.ok(Math.abs(line - START_LINE) < (lane === 1 ? 0.15 : 0.03), `lane ${lane} moved to ${line}`);
    assert.equal(round.tired, 0);
    steer(round, 0.7);
    advance(round, 4);
    assert.equal(round.asked, 1);
});

test('fluff that lands on the sun makes it tired and the river thinner, never by more than a share; pushed away, it wakes', () => {
    const round = createRound({ subject: 'math', grade: 3, random: seeded(5) });
    const fresh = riverFlow(round), notes = [];
    round.next = 1e9; // no gates in this valley
    steer(round, laneX(1));
    for (let i = 0; i < 60 * 12; i++) {
        round.flow.line.fill(0, 0, LANE); // the fluff of the left lane stands at the sun
        advance(round, STEP);
        notes.push(...round.notes.splice(0).map((note) => note.type));
    }
    assert.ok(round.tired > 0.1 && round.tired < TIRED.most && notes.includes('tired'), `tired ${round.tired}`);
    assert.ok(Math.abs(riverFlow(round) - fresh * (1 - round.tired)) < 1e-9);
    // however long it lasts
    const long = createRound({ subject: 'math', grade: 3, random: seeded(5) });
    long.next = 1e9;
    for (let i = 0; i < 60 * 60; i++) { long.flow.line.fill(0); advance(long, STEP); }
    assert.equal(long.tired, TIRED.most);
    assert.ok(riverFlow(long) >= fresh * 0.5, 'half the river always stays');
    // the river pushes the fluff away from the sun: after a moment the sun is fresh again
    long.notes.length = 0;
    for (let i = 0; i < 60 * 12; i++) { long.flow.line.fill(0.3); advance(long, STEP); }
    assert.equal(long.tired, 0);
    assert.ok(long.notes.some((note) => note.type === 'rested'));
    // and a right gate wakes it at once
    const gated = createRound({ subject: 'math', grade: 3, random: seeded(6) });
    while (!gated.gates) advance(gated, STEP);
    gated.tired = TIRED.most;
    feed(gated, gated.gates.right);
    while (gated.gates) advance(gated, STEP);
    assert.deepEqual([gated.right, gated.tired], [1, 0]);
});

test('sparks only get through where a lane stands at the source; they tickle the grey, and enough of them wake it', () => {
    const round = createRound({ subject: 'math', grade: 3, random: seeded(4) });
    round.next = 1e9; // no gates in this valley
    steer(round, laneX(0));
    for (let i = 0; i < 60 * 30; i++) {
        round.flow.line.fill(START_LINE, LANE); // somebody looks after the other lanes
        advance(round, STEP);
    }
    assert.equal(round.woken, 0, 'the river alone holds a lane, it does not get through');
    assert.ok(laneLine(round.flow, 0) < 0.95 && laneLine(round.flow, 0) > 0.5, `the lane stands at ${laneLine(round.flow, 0)}`);
    const told = [];
    for (let i = 0; i < 60 * 60 && !round.done; i++) {
        round.flow.line.fill(1, 0, LANE); // as after right gates: the left lane stands at the source
        round.right = 4;
        advance(round, STEP);
        told.push(...round.notes.splice(0).filter((note) => note.type === 'woke').map((note) => note.thirds));
    }
    assert.deepEqual([round.done, round.won, round.ending], [true, true, 'won']);
    assert.ok(round.woken >= SOURCE.wake);
    assert.deepEqual(told, [1, 2]);
});

test('a right gate gives what the valley needs: a river fanned out over all lanes while one needs help, a strong narrow beam otherwise', () => {
    const after = (prepare) => {
        const round = createRound({ subject: 'math', grade: 3, random: seeded(7) });
        while (!round.gates) advance(round, STEP);
        prepare(round);
        const wanted = giftFor(round);
        feed(round, round.gates.right);
        let given = null;
        while (round.gates) { advance(round, STEP); given = round.notes.find((note) => note.gift)?.gift ?? given; round.notes.length = 0; }
        steer(round, laneX(2));
        const before = lines(round);
        advance(round, 3.2);
        return { wanted, given: given.id, label: given.label, rose: lines(round).map((line, lane) => line - before[lane]) };
    };
    const safe = after((round) => round.flow.line.fill(0.4));
    assert.deepEqual([safe.wanted, safe.given, safe.label], ['focus', 'focus', 'Stark!']);
    assert.ok(safe.rose[2] > 0.3 && safe.rose[0] < 0 && safe.rose[1] < 0, `the beam goes up the lane the child points to: ${safe.rose}`);
    for (const needs of [(round) => { round.flow.line.fill(0.4); round.flow.line.fill(0.05, 0, LANE); }, (round) => { round.flow.line.fill(0.4); round.tired = TIRED.most; }]) {
        const helped = after(needs);
        assert.deepEqual([helped.wanted, helped.given, helped.label], ['spread', 'spread', 'Breit!']);
        assert.ok(helped.rose.every((rise) => rise > 0.03), `every lane goes up: ${helped.rose}`);
    }
});

test('nothing is ever lost for good: from the very bottom and with a tired sun, right gates in a row still win', () => {
    for (const grade of [1, 3, 5, 13]) {
        for (let seed = 1; seed <= 25; seed++) {
            for (const moves of ['sweeps', 'still']) {
                const result = play('knows', { grade, seed, skill: 1, moves, prepare: (round) => { round.flow.line.fill(0); round.tired = TIRED.most; } });
                assert.ok(result.won && result.right <= 8, `grade ${grade} seed ${seed} ${moves}: ${JSON.stringify(result)}`);
            }
        }
    }
});

// ---- whole rounds ----

test('who does nothing never wins, and the round ends by itself', () => {
    for (const grade of GRADES) {
        for (const result of many('idle', 3, { grade })) {
            assert.deepEqual([result.won, result.ending], [false, 'waited'], `grade ${grade}`);
            assert.ok(result.t < 200 && result.river >= 5, `the sun is never swallowed: ${result.t} s, river ${result.river}`);
        }
    }
});

test('who moves blindly or guesses seldom wins, in every grade', () => {
    for (const [kind, skill, moves] of [['blind'], ['knows', 1 / 3, 'sweeps'], ['knows', 1 / 3, 'still']]) {
        const all = GRADES.map((grade) => many(kind, 14, { grade, skill, moves }));
        // what got through to the source stays there, so a child that guesses wins a round now and then: about one in ten
        const [most, mostly] = kind === 'blind' ? [0.22, 0.06] : [0.3, 0.12];
        for (const [i, results] of all.entries()) assert.ok(share(results, (each) => each.won) <= most, `${kind} ${moves} grade ${GRADES[i]}: ${share(results, (each) => each.won)}`);
        assert.ok(share(all.flat(), (each) => each.won) <= mostly, `${kind} ${moves}: ${share(all.flat(), (each) => each.won)}`);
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

test('a child that only taps the gates and never leads the river wins as well; its sun gets tired, and the gates help it up again', () => {
    const all = GRADES.flatMap((grade) => many('knows', 10, { grade, skill: 0.88, moves: 'still' }));
    assert.ok(share(all, (each) => each.won) >= 0.85, `${share(all, (each) => each.won)}`);
    assert.ok(share(all, (each) => each.tired > 0.05) >= 0.5, `the fluff reaches the sun when nobody looks after the lanes: ${share(all, (each) => each.tired > 0.05)}`);
});

test('the pool of packets is never used up, and nothing is thrown away', () => {
    for (const kind of ['blind', 'knows']) for (const result of many(kind, 30, { grade: 6, skill: 1 })) assert.ok(result.most < PACKETS * 0.8, `${result.most} packets`);
});

// ---- where things lie on the screen ----

test('gates hang far up the river, one in each lane, apart, on the screen and in reach on every phone', () => {
    for (const [width, height, top] of [[246, 437, 150], [277, 492, 160], [320, 568, 180], [360, 640, 190], [360, 780, 190], [384, 832, 190], [412, 915, 190], [1440, 900, 190]]) {
        const layout = layoutOf(width, height, top), { boxes } = layout, label = `${width}x${height}`;
        for (const [i, box] of boxes.entries()) {
            assert.ok(box.width >= 96 && box.width <= GATE_SIZE.width && box.height >= 48, label);
            assert.ok(box.left >= 0 && box.left + box.width <= width && box.top > height * 0.4 && box.top + box.height < height, `${label}: gate ${i} at ${box.top}`);
            assert.ok(box.top > layout.topY + 30, `${label}: gate ${i} lies on the source`);
            assert.ok(box.top + box.height <= layout.lowY && layout.sunY - box.top >= 100, `${label}: gate ${i} is far from the sun`);
            assert.equal(gateAt(layout, box.left + box.width / 2, box.top + box.height / 2), i, label);
            assert.equal(laneOf((box.left + box.width / 2) / width), i, `${label}: gate ${i} hangs in its lane`);
            for (const other of boxes.slice(i + 1)) assert.ok(box.left + box.width + 8 <= other.left || other.left + other.width + 8 <= box.left || Math.abs(box.top - other.top) >= box.height + 8, `${label}: gates touch`);
            assert.ok(Math.abs(screenY(layout, valleyY(layout, box.top + box.height / 2)) - (box.top + box.height / 2)) < 1e-6);
        }
        assert.equal(gateAt(layout, width / 2, layout.sunY - 20), -1);
        assert.ok(layout.lowY - layout.topY >= 130, `${label}: ${layout.lowY - layout.topY} px between the sun's end of the lanes and the source`);
        assert.ok(screenY(layout, 0) === layout.sunY && Math.abs(screenY(layout, 1) - layout.topY) < 1e-6 && Math.abs(screenY(layout, LINE_LOW) - layout.lowY) < 1e-6);
        for (const y of [0, 0.05, LINE_LOW, 0.5, 1]) assert.ok(Math.abs(valleyY(layout, screenY(layout, y)) - y) < 1e-9);
    }
    assert.deepEqual(GATE_PLACES.map((place) => laneOf(place.x)), [0, 1, 2]);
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

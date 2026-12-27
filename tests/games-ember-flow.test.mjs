// "Funkenfluss": the two rivers, the gates, and where everything lies on the screen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { CLOUD, COLUMNS, EMBER, FLUFF, LANE, LANES, LINE_LOW, PACKETS, createFlow, laneLine, laneOf, laneX, lineAt, lineY, meanLine, moveFlow, send } from '../src/games/ember/flow.js';
import { ASKED, GATE_WAIT, ROW, SOURCE, START_LINE, STEP, TIRED, advance, createRound, giftFor, holding, release, riverFlow, sluiceOf, sluiceX, steer } from '../src/games/ember/sim.js';
import { BEAM_HIGH, GATE_HIGH, gatesAcross, keptOnScreen, layoutOf, powerAt, rowOf, screenY, sluiceBoxes, valleyY } from '../src/games/ember/layout.js';
import { LEAST, MOST } from '../src/games/how-many.js';
import { OPENING } from '../src/games/ember/row.js';
import { fewer } from '../src/games/ember/rules.js';
import { LAST_LEVEL, createPace } from '../src/games/pace.js';
import { seeded } from './seeded.mjs';
import { middle, lines, farthest, feed, play, many, run } from './ember-players.mjs';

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

test('a gate fills from the river that is led into it and runs empty when the river leaves it; nothing passes the row meanwhile', () => {
    const round = createRound({ subject: 'math', grade: 3, random: seeded(3) });
    while (!round.gates) advance(round, STEP);
    const gate = round.gates.right, other = (gate + 1) % round.gates.texts.length;
    advance(round, 3); // what was in the air has landed; the river stands at the row
    const line = meanLine(round.flow);
    advance(round, 6);
    assert.ok(Math.abs(meanLine(round.flow) - line) < 0.03, `nothing passes the row, and the grey only holds: ${line} -> ${meanLine(round.flow)}`);
    assert.deepEqual([round.feeding, ...round.gates.charge], [-1, 0, 0, 0, 0, 0], 'a river that was not led fills nothing');
    feed(round, gate);
    advance(round, 1.2);
    const half = round.gates.charge[gate];
    assert.ok(half > 0 && half < round.gates.takes);
    assert.equal(round.gates.charge[other], 0, 'the river fills no gate it was not led into');
    feed(round, other);
    advance(round, 0.8);
    assert.ok(round.gates.charge[gate] < half && round.gates.charge[other] > 0, 'the gate it has left runs empty, the other one fills');
    assert.ok(meanLine(round.flow) < line, 'the sparks in the gates are missing in the lanes');
    feed(round, gate);
    advance(round, 4);
    assert.deepEqual([round.right, round.wrong, round.gates], [1, 0, null]);
    assert.ok(riverFlow(round) > riverFlow({ right: 0, tired: 0 }), 'the river has grown');
});

test('gates take the river only when it is led on purpose and held: not from a finger that rests, not after it is lifted', () => {
    for (let seed = 1; seed <= 12; seed++) {
        // a finger that was leading the river when the gates came, rests there and trembles
        const rests = createRound({ subject: 'math', grade: 3, random: seeded(seed) });
        steer(rests, 0.31, true);
        while (!rests.gates) advance(rests, STEP);
        for (let i = 0; i < 16; i++) { steer(rests, i % 2 ? 0.33 : 0.31); advance(rests, 1); }
        assert.ok(rests.gates && rests.asked === 1 && rests.feeding === -1 && holding(rests), `seed ${seed}: a finger that rests chose a gate`);
        assert.deepEqual([...rests.gates.charge], [0, 0, 0, 0, 0]);
        steer(rests, 0.31 + 0.2); // led away: now the river fills the gate it points into
        advance(rests, 1);
        assert.equal(rests.feeding, sluiceOf(rests, rests.aim));
        advance(rests, 4);
        assert.equal(rests.right + rests.wrong, 1, `seed ${seed}`);

        // a thumb in the middle of a sweep across the lanes when the gates come: it goes on, stops and stays while the child reads
        const sweeps = createRound({ subject: 'math', grade: 3, random: seeded(seed) });
        steer(sweeps, 0.2, true);
        while (!sweeps.gates) { steer(sweeps, 0.2 + ((sweeps.t * 0.5) % 0.1)); advance(sweeps, STEP); }
        for (let x = sweeps.wish; x < 0.75; x += 0.012) { steer(sweeps, x); advance(sweeps, STEP); }
        advance(sweeps, 10);
        steer(sweeps, sweeps.wish + 0.02); // and trembles
        advance(sweeps, 2);
        assert.ok(sweeps.gates && sweeps.asked === 1 && sweeps.feeding === -1 && holding(sweeps), `seed ${seed}: a sweep that ended under a gate chose it`);
        assert.deepEqual([...sweeps.gates.charge], [0, 0, 0, 0, 0]);
        steer(sweeps, sweeps.wish - 0.2); // then it leads the river on purpose
        advance(sweeps, 5);
        assert.equal(sweeps.right + sweeps.wrong, 1, `seed ${seed}`);
        // a tap: the finger comes down on a gate and leaves again. Nothing is chosen, and what went in runs out
        const taps = createRound({ subject: 'math', grade: 3, random: seeded(seed) });
        while (!taps.gates || taps.gates.stands <= GATE_WAIT) advance(taps, STEP);
        steer(taps, sluiceX(taps, taps.gates.right), true);
        advance(taps, 0.9);
        assert.ok(taps.gates.charge[taps.gates.right] > 0 && !holding(taps), `seed ${seed}: the river goes in while the finger holds it`);
        release(taps);
        advance(taps, 10);
        assert.ok(taps.gates && taps.right + taps.wrong === 0 && holding(taps) && taps.feeding === -1, `seed ${seed}: a tap chose a gate`);
        assert.deepEqual([...taps.gates.charge], [0, 0, 0, 0, 0]);

        // a finger that comes down in the gates' first moment and stays: it counts as soon as that moment is over
        const early = createRound({ subject: 'math', grade: 3, random: seeded(seed) });
        while (!early.gates) advance(early, STEP);
        advance(early, 0.2);
        steer(early, sluiceX(early, early.gates.right), true);
        advance(early, 0.2);
        assert.equal(early.feeding, -1, 'new gates take nothing');
        while (early.gates) advance(early, STEP);
        assert.ok(early.right === 1 && early.t < 12, `seed ${seed}: ${early.t} s`);
    }
});

test('the right gate opens in bounded time from anywhere: tired sun, fluff at the sun, every number of gates, every place', () => {
    const seen = new Set();
    for (let seed = 1; seed <= 40; seed++) {
        const round = createRound({ subject: 'math', grade: 2 + (seed % 5), random: seeded(seed) });
        round.flow.line.fill(0);
        round.tired = TIRED.most;
        steer(round, seed % 2 ? 0.05 : 0.95); // the river points to the far side
        while (!round.gates) advance(round, STEP);
        const { right, texts } = round.gates;
        seen.add(`${texts.length} ${right}`);
        feed(round, right);
        const began = round.t;
        while (round.gates) advance(round, STEP);
        assert.deepEqual([round.right, round.wrong], [1, 0], `seed ${seed}`);
        assert.ok(round.t - began < 4.5, `seed ${seed}: ${texts.length} gates, the right one at ${right}: ${round.t - began} s`);
    }
    for (let many = LEAST; many <= MOST; many++) assert.ok([...seen].some((each) => each.startsWith(`${many} `)), `${many} gates were seen`);
    assert.ok(seen.size >= 9, `${seen.size} places`);
});

test('reading is free: while gates stand and no finger holds the river in one, the grey only holds, in every lane', () => {
    for (const seed of [1, 2, 3, 4]) {
        const round = createRound({ subject: 'german', grade: 4, random: seeded(seed) });
        while (!round.gates) advance(round, STEP);
        steer(round, laneX(seed % LANES));
        release(round); // the finger led the river somewhere and left the screen
        advance(round, 4); // what was in the air has landed
        assert.ok(holding(round));
        const before = lines(round), { tired, woken } = round;
        advance(round, 20);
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

test('the gates never close the whole valley: the river flows on through the opening in its lane, and that brings nothing', () => {
    const seen = new Set();
    for (let seed = 1; seed <= 12; seed++) {
        for (const top of [null, 1]) {
            const round = createRound({ subject: 'math', grade: 2 + (seed % 5), random: seeded(seed) });
            steer(round, laneX(seed % LANES), true);
            while (!round.gates) { round.untouched = 0; advance(round, STEP); }
            const { lane, texts } = round.gates;
            seen.add(lane);
            assert.equal(lane, seed % LANES, 'the opening is where the river was led');
            assert.equal(sluiceOf(round, laneX(lane)), -1);
            if (top) round.flow.line.fill(top); // even with the line at the source nothing gets through
            advance(round, 4); // what was in the air has landed
            const before = lines(round), { woken, tired } = round;
            let through = 0, crossed = 0;
            // a finger that rests in the opening, trembles there, or has left: the river goes on up its lane, past the gates
            for (let t = 0; t < 40; t += STEP) {
                if (seed % 3 === 0) steer(round, laneX(lane) + (t % 1 < 0.5 ? 0.02 : -0.02));
                else if (seed % 3 === 1 && t < STEP) steer(round, laneX(lane), true);
                advance(round, STEP);
                assert.ok(holding(round) && round.feeding === -1);
                for (let i = 0; i < round.flow.top; i++) {
                    if (round.flow.kind[i] !== EMBER || round.flow.y[i] < round.row.y - 0.01 || round.flow.y[i] > round.row.y + 0.01) continue;
                    crossed += 1;
                    if (Math.abs(round.flow.x[i] - laneX(lane)) < OPENING / 2) through += 1;
                }
            }
            assert.ok(crossed > 100 && through === crossed, `seed ${seed}: ${through} of ${crossed} sparks at the row are in the opening`);
            assert.ok(round.gates && round.gates.texts === texts && round.asked === 1, 'the same gates still stand');
            assert.deepEqual([...round.gates.charge], [0, 0, 0, 0, 0]);
            assert.deepEqual([round.woken, round.tired], [woken, tired], `seed ${seed}: the river beside the gates woke the grey`);
            for (const [at, line] of lines(round).entries()) assert.ok(line <= before[at] + 0.03, `seed ${seed} lane ${at}: ${before[at]} -> ${line}`);
        }
    }
    assert.equal(seen.size, LANES);
    // a finger that came down in another lane a moment before the gates: the opening is there, the river goes on turning to it
    for (const [from, lane] of [[0, 2], [2, 0], [1, 0], [0, 1]]) {
        const round = createRound({ subject: 'math', grade: 3, random: seeded(7) });
        steer(round, laneX(from), true);
        while (round.next > 0.15) { round.untouched = 0; advance(round, STEP); }
        steer(round, laneX(lane), true);
        while (!round.gates) advance(round, STEP);
        assert.equal(round.gates.lane, lane, `from lane ${from} to ${lane}`);
        steer(round, laneX(lane) + 0.01); // the finger rests there and trembles
        advance(round, 6);
        assert.ok(holding(round) && round.feeding === -1 && round.asked === 1 && round.gates.charge.every((charge) => charge === 0), `from lane ${from} to ${lane}: a gate under a resting finger`);
    }
    // who only ever leads the river through the opening never wins: every set goes by unanswered
    for (const seed of [1, 2, 3]) {
        const round = createRound({ subject: 'math', grade: 3, random: seeded(seed) });
        while (!round.done) {
            assert.ok(round.t < 2000);
            steer(round, round.gates ? laneX(round.gates.lane) : laneX(farthest(round)), !round.gates);
            advance(round, STEP);
        }
        assert.deepEqual([round.won, round.right, round.wrong], [false, 0, 0], `seed ${seed}: ${round.ending}`);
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
    advance(round, 104); // what was right is read first, as long as its line takes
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
    for (let i = 0; i < 60 * 9; i++) {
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

test('the pool of packets is never used up, and nothing is thrown away', () => {
    for (const kind of ['blind', 'knows']) for (const result of many(kind, 30, { grade: 6, skill: 1 })) assert.ok(result.most < PACKETS * 0.8, `${result.most} packets`);
});

// ---- where things lie on the screen ----

test('the gates stand in one row beside the river\'s way, under the beam with the task: apart, on the screen and in reach on every phone', () => {
    // upright phones, and phones held sideways: there the lanes are 480 px wide, in the middle of a wider window
    for (const [width, height, top, across] of [[246, 437, 96], [277, 492, 100], [320, 568, 110], [360, 640, 120], [360, 780, 120], [384, 832, 120], [412, 915, 120], [480, 900, 120], [480, 300, 62, 640], [480, 320, 62, 568], [480, 360, 62, 780], [480, 412, 62, 915]]) {
        const layout = layoutOf(width, height, top, across), { row, beam } = layout, label = `${width}x${height}`;
        assert.ok(beam.top >= top && beam.top + beam.height === row.top && beam.height === BEAM_HIGH && row.height === GATE_HIGH, `${label}: the beam lies on the row, under the bubble`);
        assert.ok(row.top + row.height <= layout.lowY && layout.sunY - row.top >= 90, `${label}: the row stands over the end of the lanes, ${layout.sunY - row.top} px over the sun`);
        assert.ok(row.top + row.height + 12 <= layout.power.top, `${label}: the row touches the power's button`);
        if (height >= 430) assert.ok(row.top > height * 0.4 && beam.top > layout.topY + 30, `${label}: in reach of a thumb, clear of the source`);
        const room = gatesAcross(layout, MOST);
        assert.ok(room.every((many) => many >= (width < 300 ? 2 : 3)) && Math.max(...room) >= (width < 300 ? 3 : 4), `${label}: ${room} gates have room`);
        for (let lane = 0; lane < LANES; lane++) {
            for (let many = LEAST; many <= room[lane]; many++) {
                const boxes = sluiceBoxes(layout, many, lane), round = { row: rowOf(layout), gates: { texts: new Array(many), lane } };
                assert.equal(boxes.length, many);
                // the river's way stays open: no gate stands in it, and a finger there chooses none
                const way = [(laneX(lane) - OPENING / 2) * width, (laneX(lane) + OPENING / 2) * width];
                assert.equal(sluiceOf(round, laneX(lane)), -1, `${label}: the opening in lane ${lane} is a gate`);
                for (const [i, box] of boxes.entries()) {
                    assert.ok(box.width >= 48 - 1e-6 && box.height >= 48, `${label}: gate ${i} of ${many} beside lane ${lane} is ${box.width} px wide`);
                    assert.ok(box.left >= 6 - 1e-9 && box.left + box.width <= width - 6 + 1e-9, `${label}: gate ${i} of ${many} is on the picture`);
                    assert.ok(box.left + box.width <= way[0] + 1e-6 || box.left >= way[1] - 1e-6, `${label}: gate ${i} of ${many} stands in the river's way in lane ${lane}`);
                    if (i) assert.ok(box.left - (boxes[i - 1].left + boxes[i - 1].width) >= (width < 300 ? 2 : 6) - 1e-6, `${label}: gates touch`);
                    // where a finger on the gate sends the river is that gate for the round
                    assert.equal(sluiceOf(round, (box.left + box.width / 2) / width), i, `${label}: gate ${i} of ${many}`);
                    assert.ok(Math.abs(sluiceX(round, i) * width - (box.left + box.width / 2)) <= 3, `${label}: gate ${i} of ${many}`);
                }
            }
        }
        const { y } = rowOf(layout);
        assert.ok(y > LINE_LOW && y < 0.7 && Math.abs(screenY(layout, y) - (row.top + row.height / 2)) < 1e-6, `${label}: the row stands at ${y} of the valley`);
        assert.ok(layout.left === ((across ?? width) - width) / 2 && layout.across === (across ?? width), label);
        assert.ok(layout.lowY - layout.topY >= (height >= 430 ? 130 : 60), `${label}: ${layout.lowY - layout.topY} px between the sun's end of the lanes and the source`);
        assert.ok(screenY(layout, 0) === layout.sunY && Math.abs(screenY(layout, 1) - layout.topY) < 1e-6 && Math.abs(screenY(layout, LINE_LOW) - layout.lowY) < 1e-6);
        for (const each of [0, 0.05, LINE_LOW, 0.5, 1]) assert.ok(Math.abs(valleyY(layout, screenY(layout, each)) - each) < 1e-9);
    }
    assert.ok(ROW.y > LINE_LOW && ROW.left < 0.05 && ROW.right > 0.95);
});

test('the button of the dragon\'s power lies in the corner beside the sun: large enough, on the screen, clear of the gates, the sun and the lamps', () => {
    // the lanes are 480 px wide at most on a phone or a tablet
    for (const [width, height, top] of [[246, 437, 150], [277, 492, 160], [320, 568, 180], [360, 640, 190], [412, 915, 190], [480, 320, 82], [480, 300, 82], [480, 900, 190]]) {
        const layout = layoutOf(width, height, top), { power } = layout, boxes = [0, 1, 2].flatMap((lane) => sluiceBoxes(layout, MOST, lane)), label = `${width}x${height}`;
        assert.ok(power.width >= 48 && power.height >= 48, label);
        assert.ok(power.left + power.width <= width - 6 && power.top + power.height <= height - 20, `${label}: on the screen, over the lamps`);
        assert.ok(power.left >= layout.sunX + 44, `${label}: ${power.left - layout.sunX} px beside the middle of the sun`);
        for (const box of boxes) assert.ok(box.top + box.height + 12 <= power.top || box.left + box.width + 12 <= power.left, `${label}: a gate is near`);
        assert.ok(power.top >= layout.lowY - 12, `${label}: under the lanes, where no line and no gate is`);
        assert.ok(powerAt(layout, power.left + 30, power.top + 30) && !powerAt(layout, layout.sunX, power.top + 30) && !powerAt(layout, power.left + 30, layout.lowY - 40), label);
    }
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
        for (const box of [LEAST, MOST].flatMap((many) => [0, 1, 2].flatMap((lane) => sluiceBoxes(layoutOf(width, 640, 120), many, lane)))) {
            for (const wide of [60, 160, 190]) {
                const middle = keptOnScreen(box.left + box.width / 2, wide, width);
                assert.ok(middle - wide / 2 >= 0 && middle + wide / 2 <= width, `${wide} px at ${width}: ${middle}`);
            }
        }
    }
    assert.equal(keptOnScreen(180, 60, 360), 180, 'a word with room stays where it is');
    assert.equal(keptOnScreen(100, 400, 360), 180, 'a word wider than the screen stands in the middle');
});

test('a narrow phone gets at most as many gates as have room for a finger each', () => {
    const { counts } = createRound({ subject: 'math', grade: 2, random: seeded(2) });
    assert.ok(Math.max(...counts) === MOST && Math.min(...counts) === LEAST && counts.length === ASKED, String(counts));
    // where fewer have room, every number that has room still comes about as often as the others
    for (let most = LEAST; most <= MOST; most++) {
        const row = fewer(counts, most), often = Array.from({ length: most - LEAST + 1 }, (_, i) => row.filter((count) => count === LEAST + i).length);
        assert.ok(row.length === ASKED && Math.max(...row) === most && Math.min(...row) === LEAST, `${most}: ${row}`);
        assert.ok(Math.max(...often) - Math.min(...often) <= 1, `${most}: ${often}`);
        for (const [i, count] of counts.entries()) if (count <= most) assert.equal(row[i], count);
    }
    // the round asks for as many as have room beside the opening in the lane the child leads the river to
    for (const [lane, most] of [3, 4, 2].entries()) {
        const round = createRound({ subject: 'math', grade: 2, random: seeded(4), most: [3, 4, 2] });
        const seen = [];
        while (!round.done && round.asked < ASKED) {
            steer(round, laneX(lane), !round.gates);
            const { asked } = round;
            advance(round, STEP);
            if (round.asked > asked) { seen.push(round.gates.texts.length); feed(round, round.gates.right); }
        }
        assert.ok(seen.length >= 5 && Math.max(...seen) <= most, `lane ${lane}: ${seen}`);
    }
});

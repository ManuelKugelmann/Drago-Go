// "Funkenfluss": children that play whole rounds for the tests – they do nothing, move blindly, guess or know.
import assert from 'node:assert/strict';
import { LANES, laneLine, laneX, meanLine } from '../src/games/ember/flow.js';
import { GATE_WAIT, START_LINE, STEP, advance, createRound, flying, riverFlow, sluiceX, steer } from '../src/games/ember/sim.js';
import { seeded } from './seeded.mjs';

export const GRADES = Array.from({ length: 13 }, (_, index) => index + 1);
export const share = (list, test) => list.filter(test).length / list.length;
export const middle = (numbers) => [...numbers].sort((a, b) => a - b)[numbers.length >> 1];

export const lines = (round) => Array.from({ length: LANES }, (_, lane) => laneLine(round.flow, lane));
export const farthest = (round) => lines(round).reduce((best, line, lane, all) => (line > all[best] ? lane : best), 0);

/** Leads the river into a gate, as a finger does that comes down on it; new gates take nothing in their first moment. */
export function feed(round, gate) {
    while (round.gates && round.gates.stands <= GATE_WAIT) advance(round, STEP);
    if (round.gates) steer(round, sluiceX(round, gate), true);
}

/**
 * Plays one round. kind: 'idle' never touches the screen; 'blind' drags about, over whatever is there; 'knows' reads and
 * leads the river into the right gate in `skill` of the sets ('guess': any of them). moves: 'sweeps' – a child that looks at the valley every
 * second or two, goes to a lane where the fluff has reached the sun, and otherwise leads the river and what a gate
 * gives up the lane that was farthest; 'still' – one that only ever taps gates.
 */
export function play(kind, { subject = 'math', grade = 3, seed = 1, skill = 0.85, moves = 'sweeps', prepare, watch } = {}) {
    const chance = seeded(seed * 7919 + 11), round = createRound({ subject, grade, random: seeded(seed) });
    prepare?.(round);
    let plan = null, wait = 0, look = 0, home = 1, most = 0, low = 1, peak = START_LINE, drop = 0, tired = 0;
    while (!round.done) {
        assert.ok(round.t < 900, 'a round comes to an end');
        if (kind === 'blind') {
            wait -= STEP;
            if (wait <= 0) {
                wait = 0.4 + chance() * 3;
                if (round.gates && chance() < 0.7) feed(round, Math.floor(chance() * round.gates.texts.length));
                else steer(round, chance());
            }
        } else if (kind === 'knows') {
            if (round.gates && !plan) {
                const all = round.gates.texts.map((_, gate) => gate), wrong = all.filter((gate) => gate !== round.gates.right), draw = chance(), other = chance();
                plan = { gate: skill === 'guess' ? all[Math.floor(draw * all.length)] : draw < skill ? round.gates.right : wrong[Math.floor(other * wrong.length)], at: round.t + 1.5 + round.gates.question.length * 0.06 + chance() * 4 };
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
export const many = (kind, count, options) => Array.from({ length: count }, (_, i) => play(kind, { ...options, seed: i + 1 + (options.grade ?? 0) * 1000 + (options.subject ?? '').length * 20000 }));

export const run = (round, seconds) => { for (let t = 0; t < seconds - 1e-9; t += STEP) { round.untouched = 0; advance(round, STEP); } };

// A leg: one short piece of a game on a way (data/legs.js; games/shell.js plays it without an end page).
import test from 'node:test';
import assert from 'node:assert/strict';
import { LEG } from '../src/data/legs.js';
import { BOARDS, isRight, isWon as wayFound, newRound } from '../src/games/path/rules.js';
import { isNovel, legCrossing, legNovel, legWork, roundFor, workFor } from '../src/games/builder/rules.js';
import { NEEDED, SQUARES, isWon as rideWon } from '../src/games/ride/rules.js';
import { advance, createRun } from '../src/games/ride/sim.js';
import { seeded } from '../src/dragons/random.js';
import { attentive } from './ride-players.mjs';

test('what a leg says is short, and it goes on soon', () => {
    for (const line of [LEG.there, LEG.path]) assert.ok(line.length <= 30 && /[!.]$/.test(line), line);
    assert.ok(LEG.stays >= 1500 && LEG.stays <= 4000);
});

test('Zahlenweg as a leg: one board, the first of a round, and finding it is being there', () => {
    for (const grade of [2, 3, 4, 6]) {
        for (let seed = 1; seed <= 20; seed++) {
            const [board, ...more] = newRound({ grade, random: seeded(seed), many: 1 }), whole = newRound({ grade, random: seeded(seed) });
            assert.equal(more.length, 0);
            assert.equal(whole.length, BOARDS);
            assert.deepEqual(board.cells, whole[0].cells, 'the same board a round begins with');
            assert.ok(isRight(board, board.solution));
        }
    }
    assert.ok(wayFound(1, 1));
    assert.ok(!wayFound(0, 1));
    assert.ok(!wayFound(1), 'a whole round still takes its four');
});

test('Brückenbauer as a leg: one bridge, for every grade and however many rounds were built', () => {
    for (const grade of [1, 2, 4, 6]) {
        for (const built of [0, 1, 5, 30]) {
            const levels = roundFor({ grade, built, random: seeded(grade * 100 + built), bridges: 1 });
            assert.equal(levels.length, 1, `grade ${grade}, ${built} built`);
            assert.ok(levels[0].gap > 0 && levels[0].pile);
        }
    }
});

test('Brückenbauer as a leg: on foot unless the way asks for the cart; a cart is loaded, never billed, and shown how only until one has crossed', () => {
    for (const asked of [undefined, null, 'walk', 'train', 'budget', '']) {
        assert.equal(legCrossing(asked), 'walk', String(asked));
        assert.equal(legWork(legCrossing(asked)), null);
        for (const built of [0, 1, 7]) assert.equal(legNovel(legCrossing(asked), built, false), false);
    }
    assert.equal(legCrossing('cart'), 'cart');
    assert.equal(legWork('cart'), 'load');
    // a child that has ended a round with the cart (the second round of all) knows how it is loaded; so does one that pulled one over a way
    for (const built of [0, 1]) { assert.equal(workFor(built) === null || isNovel(built, workFor(built)), true); assert.equal(legNovel('cart', built, false), true, `${built} built`); assert.equal(legNovel('cart', built, true), false); }
    for (const built of [2, 3, 30]) assert.equal(legNovel('cart', built, false), false, `${built} built`);
});

// A slope so short has few numbers: luck counts for more than on a whole ride, and failing costs nothing but another slope.
test('Reihen-Rutsch as a leg: one slope, about a third of a ride; who knows the row is there four times of five, who does nothing far less often', () => {
    assert.ok(LEG.ride.needed < NEEDED && LEG.ride.share < 0.5 && LEG.ride.waits >= 2000);
    for (const [grade, row = 7] of [[2], [3], [4], [6], [5, 17], [10, SQUARES]]) { // from class 5 on the slope has a row of 11 to 19 or the squares
        let there = 0, idle = 0, longest = 0;
        for (let seed = 1; seed <= 60; seed++) {
            for (const play of [attentive(false), null]) {
                const run = createRun({ row, grade, random: seeded(seed), share: LEG.ride.share }), hands = seeded(seed + 1000);
                for (let frame = 0; frame < 60 * 200 && !run.done; frame++) { play?.(run, hands); advance(run, 1 / 60); }
                assert.ok(run.done, 'it arrives');
                longest = Math.max(longest, run.t);
                if (rideWon(run, LEG.ride.needed)) play ? there++ : idle++;
            }
        }
        assert.ok(longest < 60, `grade ${grade}, ${row}: the longest slope takes ${longest.toFixed(0)} s`);
        assert.ok(there >= 48, `grade ${grade}, ${row}: ${there} of 60 are there`);
        assert.ok(idle <= 20 && idle * 2.5 <= there, `grade ${grade}, ${row}: ${idle} of 60 are there without a finger`);
    }
});

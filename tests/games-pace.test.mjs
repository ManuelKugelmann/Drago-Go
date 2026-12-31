import test from 'node:test';
import assert from 'node:assert/strict';
import { LAST_DETAIL } from '../src/fidelity.js';
import { RATIOS, SHORTEST, LAST_LEVEL, createPace, createPacer } from '../src/games/pace.js';

// The pictures a screen of so many a second gets painted in one second.
function painted(perSecond, shortest) {
    const pacer = createPacer();
    let count = 0;
    for (let frame = 0; frame <= perSecond; frame++) if (pacer.due(1000 + (frame * 1000) / perSecond, shortest) !== null) count += 1;
    return count - 1; // the first one starts the second
}

test('a game paints every picture of a 60 or 90 Hz screen, and about half of a faster one', () => {
    assert.equal(painted(60), 60);
    assert.equal(painted(90), 90);
    assert.equal(painted(120), 60);
    assert.ok(painted(144) === 72 && painted(165) >= 82 && painted(165) <= 83 && painted(240) === 80);
    assert.ok(SHORTEST > 1000 / 120 + 1 && SHORTEST < 1000 / 90 - 1, 'a frame that comes a little early or late is still told apart');
});

test('at rest a game can ask for fewer pictures', () => {
    assert.equal(painted(60, 30), 30);
    assert.equal(painted(120, 30), 30);
});

test('the time handed to the game is the time since its last picture, and never a long gap', () => {
    const pacer = createPacer(0.05);
    assert.equal(pacer.due(5000), 0, 'the first picture has no time before it');
    assert.equal(pacer.due(5004), null);
    assert.ok(Math.abs(pacer.due(5016) - 0.016) < 1e-9, 'the frame left out is in the time of the next');
    assert.equal(pacer.due(9000), 0.05, 'the game was out of sight');
    assert.equal(pacer.gap, 3984, 'the judge of slow phones is told the gap as it was');
    assert.equal(pacer.due(8990), 0, 'a clock that jumps back paints at once');
});

test('there is a sharpness for every level a slow phone can step down to', () => {
    assert.equal(RATIOS.length, LAST_LEVEL + 1);
    assert.deepEqual([...RATIOS].sort((a, b) => b - a), RATIOS);
    const pace = createPace();
    for (let frame = 0; frame < 400; frame++) pace.add(12.1); // every second frame of a 165 Hz screen
    assert.equal(pace.level, 0, 'a paced game on a fast screen is not taken for a slow phone');
    for (let frame = 0; frame < 400; frame++) pace.add(33.4);
    assert.ok(pace.level >= 1);
});

test('a very slow phone is found out soon, however long its pictures take; a break or a rough patch is none', () => {
    const needs = (ms) => { const pace = createPace(); let took = 0; while (pace.level < LAST_LEVEL && took < 60_000) { pace.add(ms); took += ms; } return pace.level === LAST_LEVEL ? took : null; };
    assert.ok(needs(100) < 8500 && needs(500) < 16_500 && needs(1000) < 30_000, [100, 500, 1000].map(needs).join(' '));
    const pace = createPace();
    for (let round = 0; round < 20; round++) {
        for (let i = 0; i < 12; i++) pace.add(16.7);
        pace.add(1500); // something was fetched
        for (let i = 0; i < 4; i++) pace.add(120);
        pace.add(90_000); // the phone was in a pocket
    }
    assert.equal(pace.level, 0);
});

test('a game that had to step down begins there the next time, and steps on from there', () => {
    const pace = createPace(1);
    assert.equal(pace.level, 1);
    let steps = 0;
    for (let i = 0; i < 2000; i++) if (pace.add(30)) steps += 1;
    assert.equal(pace.level, LAST_LEVEL);
    assert.equal(steps, LAST_LEVEL - 1);
    assert.equal(createPace(9).level, LAST_LEVEL);
});

test('a game has as many levels as the device has steps of detail (device-pace.js keeps the one in the other)', () => {
    assert.equal(LAST_LEVEL, LAST_DETAIL);
});

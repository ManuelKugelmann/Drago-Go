// What dragons as 3D forms leave behind the tip of their tail and breathe out (src/dragons/form/wake.js).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { AURAS } from '../src/data/dragonAuras.js';
import { CLOUDY, createWake } from '../src/dragons/form/wake.js';

const seen = (wake) => { const all = []; wake.each((one) => { if (one.light > 0) all.push(one); }); return all; };
const run = (wake, seconds, at) => { for (let t = 0; t < seconds; t += 0.02) wake.step(0.02, at(t)); };

test('a still tail leaves a spark now and then, one that swings leaves more, and they stay behind it', () => {
    for (const aura of Object.values(AURAS)) {
        const still = createWake(aura), swings = createWake(aura);
        run(still, 3, () => ({ tip: [0, 1, 0] }));
        run(swings, 3, (t) => ({ tip: [t * 0.4, 1, 0] }));
        assert.ok(seen(still).length >= 1 && seen(still).length <= 3 && seen(swings).length > seen(still).length + 3, `${seen(still).length} ${seen(swings).length}`);
        assert.ok(seen(swings).every(({ at }) => at[0] < 1.25 && at[0] > 0.2));
    }
});

test('nothing begins while no time goes by, and none is drawn as a line through a leap', () => {
    const wake = createWake(AURAS.embers);
    wake.step(0, { tip: [0, 0, 0], blows: 1 });
    wake.step(0, { tip: [0.3, 0, 0], blows: 1 });
    assert.equal(seen(wake).length, 0);
    wake.step(0.02, { tip: [9, 0, 0] });
    assert.equal(seen(wake).length, 0);
});

test('its breath goes the way its snout points, gets slower, and is gone soon after', () => {
    const wake = createWake(AURAS.frost), mouth = [0, 1, 0];
    run(wake, 0.8, () => ({ tip: [-1, 0.5, 0], mouth, way: [1, 0, 0], blows: 1 }));
    const ahead = seen(wake).filter(({ at }) => at[0] > -0.5);
    assert.ok(ahead.length > 10 && ahead.some(({ share }) => share >= CLOUDY) && ahead.every(({ at }) => at[0] > -0.05 && at[0] < 0.6), String(ahead.length));
    run(wake, 1.6, () => ({ tip: [-1, 0.5, 0], mouth, way: [1, 0, 0] }));
    assert.equal(seen(wake).filter(({ at }) => at[0] > -0.5).length, 0);
});

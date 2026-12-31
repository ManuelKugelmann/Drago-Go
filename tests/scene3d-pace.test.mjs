import test from 'node:test';
import assert from 'node:assert/strict';
import { COUNTS_MS, MIN_FRAMES, SPELL_MS as RUN_MS } from '../src/map/quality.js';
import { SOON_MS, WARM_MS, createPace } from '../src/scene3d/pace.js';

/** Feeds the same gap for `ms` of time. -> after how many ms the pace said "too slow", or null. */
function feed(pace, gap, ms) {
    for (let at = gap; at <= ms; at += gap) if (pace.add(gap)) return at;
    return null;
}

test('a phone that keeps up is never called slow', () => {
    assert.equal(feed(createPace(), 16.7, 60000), null);
    assert.equal(feed(createPace(), 30, 60000), null);
});

/** ms a spell of pictures `gap` apart takes: long enough, and with pictures enough to say something. */
const spell = (gap) => Math.max(MIN_FRAMES, Math.ceil(RUN_MS / Math.min(gap, COUNTS_MS))) * gap;

test('a slow phone is found out after the start and two runs, however few pictures it manages: down to 2 a second', () => {
    for (const gap of [50, 60, 70, 120, 200, 333, 400, 500]) {
        const after = feed(createPace(), gap, 60000), warm = Math.ceil(WARM_MS / gap) * gap; // the picture that ends the start is not counted yet
        assert.equal(after, warm + 2 * spell(gap), `${gap} ms`);
    }
    assert.ok(feed(createPace(), 500, 60000) <= WARM_MS + 8500, 'two pictures a second: told within nine seconds after the start');
});

test('one heavy moment is no slow phone: the first step down always takes two runs', () => {
    const pace = createPace();
    feed(pace, 16, WARM_MS);
    assert.equal(feed(pace, 200, spell(200)), null);
    assert.equal(feed(pace, 16, 30000), null);
});

test('once it was told, one far too slow run is enough for the next step, and a merely slow one still takes two', () => {
    for (const gap of [120, 500]) {
        const pace = createPace();
        assert.ok(feed(pace, gap, 60000));
        assert.equal(feed(pace, gap, 60000), spell(gap), `${gap} ms`);
    }
    const pace = createPace();
    assert.ok(feed(pace, 60, 60000));
    assert.equal(feed(pace, 60, 60000), 2 * spell(60));
});

test('a rest between two walks is no slow picture, and a second and a half of nothing does not make a spell slow', () => {
    const pace = createPace();
    feed(pace, 16, WARM_MS);
    for (let walk = 0; walk < 40; walk++) { assert.equal(pace.add(1500), false); for (let n = 0; n < 12; n++) assert.equal(pace.add(16), false); }
    assert.equal(createPace().add(2000), false);
});

test('a slow start says nothing: a scene that then keeps up is never called slow', () => {
    const pace = createPace();
    assert.equal(feed(pace, 90, WARM_MS), null);
    assert.equal(feed(pace, 16.7, 60000), null);
});

test('one slow run between good ones does not count, and a tab that was away is no slow picture', () => {
    const pace = createPace();
    feed(pace, 16, WARM_MS);
    assert.equal(feed(pace, 60, RUN_MS + 60), null);
    assert.equal(feed(pace, 16, RUN_MS + 16), null);
    assert.equal(feed(pace, 60, RUN_MS + 60), null);
    assert.equal(createPace().add(5000), false);
});

test('a scene that stays slow is told so again, so that it can step down more than once', () => {
    const pace = createPace();
    assert.ok(Array.from({ length: 1500 }, () => pace.add(90)).filter(Boolean).length >= 2);
});

test('a step that is hardly seen is taken sooner: under about 40 pictures a second', () => {
    const feedSoon = (gap) => { const pace = createPace(); for (let at = gap; at <= 60000; at += gap) if (pace.add(gap, true)) return at; return null; };
    assert.equal(feedSoon(16.7), null);
    assert.equal(feedSoon(24), null);
    assert.equal(feedSoon(1000 / 72 * 2), null, 'every other picture of a screen with 72 a second is the pace of the dragon itself');
    assert.ok(feedSoon(SOON_MS + 3) - WARM_MS < 2 * RUN_MS + 100);
    assert.equal(feed(createPace(), SOON_MS + 3, 60000), null, 'a step that shows waits for a really slow phone');
});

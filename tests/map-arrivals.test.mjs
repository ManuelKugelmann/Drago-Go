import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BAITED, FIRST, STAYS_MS, USUAL, arrivalsAt, isDue, rarest } from '../src/map/arrivals.js';
import { distanceMeters } from '../src/map/geo.js';

const { company: COMPANY, metres: COMPANY_M, every: EVERY_MS } = USUAL;
const HERE = { lat: 10, lon: 20 }, NOW = 1_000_000 * EVERY_MS;

test('one is due when few are near and the last one came a while ago', () => {
    assert.equal(isDue([], NOW, NOW - EVERY_MS), true);
    assert.equal(isDue([], NOW, NOW - EVERY_MS + 1), false);
    assert.equal(isDue(Array(COMPANY).fill(50), NOW, 0), false);
    assert.equal(isDue([...Array(COMPANY - 1).fill(50), COMPANY_M + 1], NOW, 0), true);
});

test('with a berry on the ground they come sooner, and more of them', () => {
    assert.equal(isDue(Array(COMPANY).fill(50), NOW, NOW - BAITED.every, BAITED), true);
    assert.equal(isDue([], NOW, NOW - BAITED.every), false);
    assert.equal(isDue(Array(BAITED.company).fill(50), NOW, 0, BAITED), false);
    assert.equal(arrivalsAt(HERE, NOW).some(({ id }) => arrivalsAt(HERE, NOW + BAITED.every).some((one) => one.id === id)), false);
});

test('those that could come are the same for the same time and place, come from all sides, are in sight and not within reach at once', () => {
    const all = arrivalsAt(HERE, NOW);
    assert.deepEqual(all, arrivalsAt(HERE, NOW));
    assert.notDeepEqual(all.map((one) => one.seed), arrivalsAt(HERE, NOW + EVERY_MS).map((one) => one.seed));
    assert.equal(new Set(all.map((one) => one.id)).size, all.length);
    for (const one of all) {
        const away = distanceMeters(HERE, one);
        assert.ok(away > 65 && away < COMPANY_M - 20, String(away));
        assert.ok(one.roll >= 0 && one.roll < 1 && one.until === NOW + STAYS_MS && Number.isInteger(one.seed));
    }
    assert.ok(all.some((one) => one.lat > HERE.lat) && all.some((one) => one.lat < HERE.lat) && all.some((one) => one.lon > HERE.lon) && all.some((one) => one.lon < HERE.lon));
});

test('a child without a dragon has one close by from the start, near enough to be found at once', () => {
    assert.equal(isDue([120, 150, 150, 170], NOW, 0, FIRST), true, 'those that are there are far away');
    assert.equal(isDue([FIRST.metres], NOW, 0, FIRST), false);
    for (let slot = 0; slot < 50; slot++) for (const one of arrivalsAt(HERE, NOW + slot * 10_000, FIRST.from)) {
        const away = distanceMeters(HERE, one);
        assert.ok(away > FIRST.from[0] - 1 && away < FIRST.from[1] + 1 && away < FIRST.metres, String(away));
    }
});

test('the kind the child knows least comes', () => {
    const homes = ['a', 'b', 'c'].map((id) => ({ species: { id } }));
    assert.equal(rarest(homes, ['a', 'a', 'b', 'c']).species.id, 'b');
    assert.equal(rarest(homes, []).species.id, 'a');
    assert.equal(rarest([], ['a']), null);
});

test('who meets every dragon there is meets a new one at least every minute', () => {
    let last = 0, here = [], came = 0;
    for (let now = NOW; now < NOW + 20 * 60_000; now += 15_000) {
        if (isDue(here, now, last)) { here.push(100); last = now; came += 1; }
        if (here.length === COMPANY) here = here.slice(1);
    }
    assert.ok(came >= 20, String(came));
});

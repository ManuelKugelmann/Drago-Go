import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ADVENTURE_LIGHTS, LIGHTS } from '../src/data/light.js';
import { lightOf } from '../src/encounter/light.js';
import { PLACES } from '../src/data/meetings.js';
import { PLAIN, blend, darkAt, mix, nameOf } from '../src/map/three/sunlit.js';

const MINUTE = 60_000, NAMES = ['day', 'dusk', 'night'];
const dayOf = (month, day = 21) => Array.from({ length: 1440 }, (_, minute) => darkAt(Date.UTC(2026, month, day, 0, minute)));

test('noon is day and midnight is night in every month, and the way there always leads through the dusk', () => {
    for (let month = 0; month < 12; month++) {
        const dark = dayOf(month);
        assert.equal(dark[11 * 60 + 14], 0, `noon of month ${month}`);
        assert.equal(dark[23 * 60 + 14], 2, `midnight of month ${month}`);
        for (let i = 1; i < dark.length; i++) assert.ok(Math.abs(dark[i] - dark[i - 1]) <= 0.076, `month ${month}, minute ${i}: from ${dark[i - 1]} to ${dark[i]}`);
        assert.deepEqual([...new Set(dark.map(nameOf))], ['night', 'dusk', 'day']);
    }
});

test('the dusk is long, and it comes with the season', () => {
    for (const [month, from, to] of [[5, 90, 150], [11, 75, 130], [2, 75, 110]]) {
        const evening = dayOf(month).slice(12 * 60), begins = evening.findIndex((dark) => dark > 0), ends = evening.findIndex((dark) => dark === 2);
        assert.ok(ends - begins >= from && ends - begins <= to, `month ${month}: ${ends - begins} minutes`);
    }
    const setsAt = (month) => 12 + dayOf(month).slice(12 * 60).findIndex((dark) => dark >= 1) / 60; // hours, world time
    assert.ok(setsAt(11) < 15.6 && setsAt(5) > 19, `${setsAt(11)} ${setsAt(5)}`);
});

test('a morning is an evening that goes back', () => {
    const noon = Date.UTC(2026, 2, 20, 11, 22); // of the sun there
    for (let minutes = 0; minutes < 700; minutes += 20) assert.ok(Math.abs(darkAt(noon - minutes * MINUTE) - darkAt(noon + minutes * MINUTE)) < 0.08, `${minutes}`);
});

test('at day, dusk and night there is just what is written for them; between them numbers glide', () => {
    NAMES.forEach((name, dark) => {
        assert.equal(nameOf(dark), name);
        assert.equal(nameOf(name), name);
        assert.equal(blend(name, (one) => LIGHTS[one]), LIGHTS[name], 'a name is as good as its number');
        assert.equal(blend(dark, (one) => LIGHTS[one]), LIGHTS[name]);
        for (const id of Object.keys(PLACES)) assert.deepEqual(blend(dark, (one) => lightOf(id, one)), lightOf(id, name));
    });
    assert.deepEqual(blend(1.5, (one) => LIGHTS[one]).dragon, [0, 1, 2].map((i) => (LIGHTS.dusk.dragon[i] + LIGHTS.night.dragon[i]) / 2));
    assert.deepEqual(blend(0.5, (one) => LIGHTS[one]).things.slice(3), [0.04], 'a list that is shorter has a 0 there');
    for (let dark = 0; dark <= 2; dark += 0.025) for (const id of Object.keys(PLACES)) {
        const { place, dragon, things, mates } = blend(dark, (one) => lightOf(id, one));
        for (const list of [place, dragon, things, mates]) assert.ok(list.length >= 3 && list.every((part) => part >= 0 && part < 1.2), `${id} ${dark}: ${list}`);
    }
});

test('no light is mixed as a light that changes nothing, and what cannot glide changes at one half', () => {
    assert.deepEqual(mix(null, [0.5, 0.6, 0.7, 0.4], 0.5), [0.75, 0.8, 0.85, 0.2]);
    assert.deepEqual(PLAIN, [1, 1, 1, 0]);
    assert.equal(mix(null, '#ffe28c', 0.49), null);
    assert.equal(mix(null, '#ffe28c', 0.5), '#ffe28c');
    assert.deepEqual(mix({ lamps: 'a', on: false, glow: 0 }, { lamps: 'b', on: true, glow: 1 }, 0.75), { lamps: 'b', on: true, glow: 0.75 });
    assert.deepEqual(mix(['moss'], ['moss', 'crystal'], 0.6), ['moss', 'crystal'], 'a list of names is one of the two');
    assert.deepEqual(mix(ADVENTURE_LIGHTS.dusk, ADVENTURE_LIGHTS.night, 0.5).pool.reach, 3.2);
});

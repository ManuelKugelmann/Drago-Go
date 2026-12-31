import assert from 'node:assert/strict';
import { test } from 'node:test';
import { airBeside, fireIn, lampsNear, lanternAt, seenInside } from '../src/base/hollow/lamps.js';
import { hourIn } from '../src/base/world/hours.js';
import { ROOMS } from '../src/data/base.js';
import { HOLLOW } from '../src/data/hollow.js';
import { LIGHTS } from '../src/data/light.js';
import { WORLDS } from '../src/data/worlds.js';

const windowAt = (x, y, half = 300) => ({ left: x - half, right: x + half, bottom: y - half, top: y + half });
const row = [-900, -500, -100, 300, 700].map((x) => ({ at: [x, 0, 0], color: [1, 1, 1], strength: 1, reach: 200 }));

test('lamps of the cavern: never more than a stage has, those in sight burn', () => {
    const lit = lampsNear(row, windowAt(-100, 0));
    assert.equal(lit.length, 3);
    assert.equal(lit[0].at[0], -100);
    assert.equal(lit[0].strength, 1);
    assert.deepEqual(lampsNear([], windowAt(0, 0)), []);
});

test('lamps of the cavern: none goes on or out at once while one pans', () => {
    const strengths = (x) => { const lit = lampsNear(row, windowAt(x, 0)); return row.map(({ at }) => lit.find((one) => one.at[0] === at[0])?.strength ?? 0); };
    for (let x = -1200; x < 1000; x += 4) {
        const [now, next] = [strengths(x), strengths(x + 4)];
        for (const [i, much] of now.entries()) assert.ok(Math.abs(much - next[i]) < 0.12, `lamp ${i} jumps at ${x}: ${much} -> ${next[i]}`);
    }
});

test('lamps of the cavern: they stand before their wall and are strongest at night', () => {
    const [lantern] = HOLLOW.lanterns, night = lanternAt(lantern, 'night'), fire = fireIn(HOLLOW.doors['cave-fire'], '#ff8a3e', 'night');
    assert.ok(night.at[2] > lantern[2]);
    assert.ok(night.strength > lanternAt(lantern, 'dusk').strength && lanternAt(lantern, 'dusk').strength > lanternAt(lantern, 'day').strength);
    assert.ok(fire.color[0] > fire.color[1] && fire.color[1] > fire.color[2]);
    assert.ok(fire.at[1] > HOLLOW.doors['cave-fire'].at[1]);
});

test('what is seen through an opening: warm by night where a fire burns, else in the light of the main cavern', () => {
    const through = (view, hour) => seenInside(LIGHTS[hour].place, hourIn(WORLDS[view], hour).place), warmth = ([red, , blue]) => red / blue;
    for (const view of ['pantry', 'nook', 'cave-fire']) assert.ok(warmth(through(view, 'night')) > 0.9 && through(view, 'night')[0] > 0.75 && warmth(LIGHTS.night.place) < 0.6, view);
    for (const view of ['nests', 'garden', 'world', 'cave-forest', 'cave-water']) assert.deepEqual(through(view, 'night').slice(0, 3), LIGHTS.night.place.slice(0, 3), view);
    for (const view of Object.keys(WORLDS)) for (const hour of ['day', 'dusk', 'night']) assert.ok(through(view, hour).slice(0, 3).every((part, i) => part >= LIGHTS[hour].place[i]), `${view} ${hour}`);
});

test('the openings of the nests are told apart by the air behind them, and none is brighter for it', () => {
    const inside = ROOMS.filter((room) => room.inside).map((room) => airBeside(WORLDS[room.inside], WORLDS[room.view])), bright = ([r, g, b]) => r * 0.3 + g * 0.59 + b * 0.11;
    assert.ok(inside.length >= 4);
    for (const air of inside) assert.ok(Math.abs(bright(air) - 1) < 1e-9 && air.every((part) => part > 0.8 && part < 1.3), String(air));
    for (const [i, air] of inside.entries()) for (const other of inside.slice(i + 1)) assert.ok(Math.max(...air.map((part, k) => Math.abs(part - other[k]))) > 0.07, `${air} and ${other}`);
});

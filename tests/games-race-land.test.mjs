// The painted lands of the "Drachenflug": every picture is there, and what grows beside the way stays beside it.
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { RACE_GROUPS } from '../src/data/raceGroups.js';
import { RACE_LANDS } from '../src/data/raceLands.js';
import { seeded } from '../src/dragons/random.js';
import { createTrack, HALF } from '../src/games/race/track.js';

const there = (art) => existsSync(new URL(`../public/art/${art}.webp`, import.meta.url));
const lists = Object.entries(RACE_LANDS).flatMap(([land, { plants, far, rim = [], row }]) => [...plants, ...far, ...rim, row].map(([name, wide]) => [land, name, wide]));

test('every picture of a land is there, also those that grow together', () => {
    for (const [land, name] of lists) assert.ok(RACE_GROUPS[name] || there(name), `${land}: ${name}`);
    for (const [group, { parts }] of Object.entries(RACE_GROUPS)) for (const [name, middle, wide] of parts) {
        assert.ok(there(name), `${group}: ${name}`);
        assert.ok(middle - wide / 2 > -0.03 && middle + wide / 2 < 1.03, `${group}: ${name} is not cut off`);
    }
    for (const { sheets, wood = [] } of Object.values(RACE_LANDS)) {
        if (sheets) assert.ok(there(sheets.way) && there(sheets.ground) && [sheets.tone, sheets.light, sheets.shade].every((one) => /^#[0-9a-f]{6}$/.test(one)));
        for (const { kinds } of wood) for (const [name] of kinds) assert.ok(there(name), name);
    }
});

test('groves and thickets keep off the way, and a bank grows along all of it but at the gates', () => {
    const track = createTrack({ gates: Array.from({ length: 4 }, () => ({ question: '3 · 7', choices: ['21', '28'], right: 0 })), grade: 3, random: seeded(3) });
    for (const land of Object.values(RACE_LANDS).filter(({ sheets }) => sheets)) for (const thing of track.things.filter(({ rim, row }) => !rim && !row)) {
        const widest = Math.max(...(thing.near ? land.plants : land.far).map(([, wide]) => wide));
        assert.ok(Math.abs(thing.x) - (widest * thing.size) / 2 > HALF - 0.05, `${thing.x} ${widest * thing.size}`);
    }
    for (const side of [-1, 1]) {
        const bank = track.things.filter(({ rim, x }) => rim && Math.sign(x) === side);
        bank.slice(1).forEach(({ z }, i) => assert.ok(z - bank[i].z < 12 && z >= bank[i].z));
        assert.ok(bank.every(({ z }) => track.stops.every((stop) => Math.abs(stop - z) > 2)));
    }
});

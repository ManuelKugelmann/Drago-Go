// What stands in water or in blown sand has that at its foot, in snow as in summer (src/data/meetings.js, drift).
import test from 'node:test';
import assert from 'node:assert/strict';
import { IN_SNOW, PLACES } from '../src/data/meetings.js';

const drifted = Object.entries(PLACES).filter(([, place]) => place.drift);

test('what is wet has the line of the water round its foot', () => {
    for (const [id, place] of Object.entries(PLACES)) for (const { art, wet } of [...place.hides, ...place.cards ?? []]) if (wet) assert.ok(place.drift?.at.includes(art), `${id}: ${art} hangs over the water`);
});

test('a thing keeps what lies at its foot when snow lies on it', () => {
    assert.ok(drifted.length > 2);
    for (const [id, { drift }] of drifted) for (const art of drift.at) if (IN_SNOW[art]) assert.ok(drift.at.includes(IN_SNOW[art].art), `${id}: ${IN_SNOW[art].art} stands there without it`);
});

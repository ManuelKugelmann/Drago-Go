// What there is to discover in the painted places of the adventure: it lies in sight, beside the way, and is said in few words.
import test from 'node:test';
import assert from 'node:assert/strict';
import { inPainting, placeOn } from '../src/adventure/painted/place.js';
import { sightAt } from '../src/adventure/sights.js';
import { LANDSCAPES } from '../src/data/landscapes.js';
import { SIGHTS, STIRS } from '../src/data/sights.js';

const all = Object.entries(SIGHTS), LONGEST = 95;

test('every painted place has something to discover, said in few words', () => {
    assert.deepEqual(Object.keys(SIGHTS).sort(), Object.keys(LANDSCAPES).sort());
    const said = new Set();
    for (const [id, sights] of all) {
        assert.ok(sights.length >= 5, id);
        assert.equal(new Set(sights.map((one) => one.id)).size, sights.length, id);
        for (const { id: name, stirs, say, at } of sights) {
            assert.ok(STIRS.includes(stirs) && at.length, `${id} ${name}`);
            assert.ok(say.length <= LONGEST && /[.!?]$/.test(say) && !said.has(say), `${id} ${name}: ${say}`);
            said.add(say);
        }
    }
    for (const stirs of STIRS) assert.ok(all.some(([, sights]) => sights.some((one) => one.stirs === stirs)), stirs);
});

test('what is to be discovered lies in sight and beside the way, and no two things share a spot', () => {
    for (const [id, sights] of all) {
        const place = LANDSCAPES[id], [wide, high] = place.unit, tall = high / wide, { above, below, sides } = placeOn(place, 390, 780);
        const spots = place.spots.flat().filter(Boolean).map((spot) => [...inPainting(place, spot), (place.cell * place.away) / (place.away - spot[2]) / wide]);
        const discs = sights.flatMap(({ id: name, at }) => at.map(([u, v, reach]) => ({ name, u, v: v * tall, reach })));
        for (const { name, u, v, reach } of discs) {
            const label = `${id} ${name} at ${u}, ${(v / tall).toFixed(3)}`;
            assert.ok(u + reach > sides / wide + 0.03 && u - reach < 1 - sides / wide - 0.03 && v + reach > above / wide + 0.02 && v - reach < tall - below / wide - 0.02, `${label} is never in sight`);
            for (const [su, sv, cell] of spots) assert.ok(Math.hypot(u - su, v - sv * tall) > 0.75 * cell, `${label}: one walks there`);
            for (const other of discs) if (other.name !== name) assert.ok(Math.hypot(u - other.u, v - other.v) > 0.7 * (reach + other.reach), `${label} lies on ${other.name}`);
        }
    }
});

test('a tap means the nearest one within its reach', () => {
    const sights = [{ id: 'a', stirs: 'drop', say: 'A.', at: [[0.2, 0.5, 0.1], [0.8, 0.5, 0.1]] }, { id: 'b', stirs: 'drop', say: 'B.', at: [[0.35, 0.5, 0.1]] }];
    assert.equal(sightAt(sights, 0.22, 0.5, 1).id, 'a');
    assert.deepEqual(sightAt(sights, 0.79, 0.52, 1).at, [0.8, 0.5, 0.1]);
    assert.equal(sightAt(sights, 0.29, 0.5, 1).id, 'b');
    assert.equal(sightAt(sights, 0.2, 0.58, 2), null); // twice as tall: the same share lies farther off
    assert.equal(sightAt(sights, 0.5, 0.5, 1), null);
    assert.equal(sightAt(undefined, 0.5, 0.5, 1), null);
});

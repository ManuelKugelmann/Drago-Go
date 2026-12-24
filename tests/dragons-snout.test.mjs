// Other muzzles: the painting drawn longer, flatter or blunter, while the eyes stay as they are.
import test from 'node:test';
import assert from 'node:assert/strict';
import { FRONT_EYES } from '../src/data/dragonEyes.js';
import { FRONT_HEADS } from '../src/data/dragonFrontHeads.js';
import { POINTS } from '../src/data/dragonPoints.js';
import { QUARTER_HEADS } from '../src/data/dragonQuarterHeads.js';
import { SNOUTS } from '../src/data/dragonSnouts.js';
import { swell } from '../src/dragons/painted/body.js';
import { placesOf } from '../src/dragons/painted/shape.js';
import { muzzleInView, muzzleOf, placesOnMuzzle, snoutSpots } from '../src/dragons/painted/snout.js';

const names = Object.keys(SNOUTS), heads = Object.keys(POINTS).flatMap((species) => [{ species, ...FRONT_HEADS[species], eyes: FRONT_EYES[species] }, ...(QUARTER_HEADS[species] ? [{ species, ...QUARTER_HEADS[species] }] : [])]);
const moved = (at, places) => { const [x, y] = swell(at, places); return Math.hypot(x - at[0], y - at[1]); };

test('the muzzle lies between the eyes and the chin', () => {
    for (const head of heads) {
        const [x, y, unit] = muzzleOf(head), [[x1, y1], [x2, y2]] = head.eyes;
        assert.ok(unit > 0.05 && y > Math.min(y1, y2) && y < head.skull[2] && x > x1 && x < x2 + 0.6 * unit, `${head.species} ${[x, y, unit]}`);
    }
});

test('the height of the lips is read in the middle of the mouth, wherever the mouth lies in its piece', () => {
    const eyes = [[0.4, 0], [0.6, 0]], line = [0.5, 0.2, 0, 0, 0.1]; // y = 0.5 + 0.2 t
    for (const ends of [[0.1, 0.3], [0.4, 0.6], [0.6, 1]]) {
        const [x, y] = muzzleOf({ piece: [0, 0, 1], mouth: [...ends, ...line], eyes });
        assert.ok(Math.abs(x - (ends[0] + ends[1]) / 2) < 1e-9 && Math.abs(y - 0.4) < 1e-9, `${ends}: ${[x, y]}`);
    }
});

test('a face that looks at the child changes at the muzzle and keeps its eyes', () => {
    for (const snout of names) for (const head of heads) {
        const places = placesOnMuzzle({ snout }, head), [x, y, unit] = muzzleOf(head);
        for (const [ex, ey] of head.eyes) assert.ok(moved([ex, ey], places) < 0.02 * unit, `${snout} on ${head.species}: ${(moved([ex, ey], places) / unit).toFixed(3)}`);
        assert.ok(Math.max(...[[0, 0], [0.2, 0.1], [0, 0.5], [0.32, 0.26]].map(([u, v]) => moved([x + u * unit, y + v * unit], places))) > 0.03 * unit, `${snout} on ${head.species}`);
    }
});

test('from the side the tip of the snout changes and the eye hardly', () => {
    for (const snout of names) for (const [species, { stand }] of Object.entries(POINTS)) {
        const places = placesOf(snoutSpots({ snout }), (spot) => stand[spot]);
        assert.ok(moved(stand.eye, places) < 0.023, `${snout} on ${species}: ${moved(stand.eye, places)}`);
        assert.ok(moved([stand.snout[0] + 0.02, stand.snout[1]], places) > 0.004, `${snout} on ${species}`);
    }
});

test('no muzzle, or one nobody knows: all is as painted', () => {
    for (const look of [undefined, null, {}, { snout: 'toString' }]) {
        assert.deepEqual(snoutSpots(look), []);
        assert.deepEqual(muzzleInView({ species: 'frostling', look }), []);
    }
});

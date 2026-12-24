// The small things that move in the levels of the adventure: few, inside the level, over the ground, and nothing flashes.
import test from 'node:test';
import assert from 'node:assert/strict';
import { AMBIENT_LEVELS } from '../src/data/ambientLevels.js';
import { THEMES } from '../src/adventure/look.js';
import { CELLS, momentOf } from '../src/ambient/timing.js';

test('every theme of the levels has its own, three at most, each with a place', () => {
    assert.deepEqual(Object.keys(AMBIENT_LEVELS).sort(), Object.keys(THEMES).sort());
    for (const [theme, lines] of Object.entries(AMBIENT_LEVELS)) {
        assert.ok(lines.length && lines.length <= 3, theme);
        for (const { kind, at, on, count, high, way = [0, 0], every, takes, size } of lines) {
            const where = `${theme} ${kind}`;
            assert.ok(kind in CELLS && takes > 0 && takes <= every && size > 0 && size < 2, where);
            assert.ok(on ? on === 'water' && count > 0 && !at : at.length && at.flat().every((share) => share >= 0 && share <= 1), where);
            assert.ok(high >= 0 && high + way[1] >= 0, `${where} stays over the ground`);
        }
    }
});

test('nothing in a level comes or goes with a flash', () => {
    for (const [theme, lines] of Object.entries(AMBIENT_LEVELS)) for (const line of lines) {
        let before = null;
        for (let i = 0; i < 1200; i++) {
            const show = momentOf({ ...line, at: line.at ?? [[0, 0]] }, i * 0.15)?.show ?? 0;
            assert.ok(before === null || Math.abs(show - before) < 0.36, `${theme} ${line.kind}`);
            before = show;
        }
    }
});

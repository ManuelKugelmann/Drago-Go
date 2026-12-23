// The page of all dragons for the people who build the game (src/dev/dragons.js): what it lays side by side.
import test from 'node:test';
import assert from 'node:assert/strict';
import { MOODS } from '../src/data/dragonMoods.js';
import { AGES, AXES, LIVE, seedOf } from '../src/dev/dragon-axes.js';

test('dragon page: every choice of columns has names of its own and options that exist', () => {
    assert.equal(new Set(AXES.map((axis) => axis.id)).size, AXES.length);
    for (const { id, columns } of AXES) {
        assert.ok(columns.length >= 4, id);
        assert.equal(new Set(columns.map((one) => one.name)).size, columns.length, `${id}: no two columns alike`);
        for (const { options } of columns) {
            for (const share of ['growth', 'fed']) if (share in options) assert.ok(options[share] >= 0 && options[share] <= 1);
            if (options.mood) assert.ok(options.mood in MOODS);
        }
    }
    assert.deepEqual(AXES.find((axis) => axis.id === 'mood').columns.map((one) => one.options.mood), Object.keys(MOODS), 'a new mood is there by itself');
    assert.ok(AGES.every(({ growth }) => growth >= 0 && growth <= 1) && LIVE.every(({ set = [], action = [] }) => set.length + action.length > 0));
    assert.equal(new Set(Array.from({ length: 8 }, (_, i) => seedOf(i))).size, 8);
});

// The page of all dragons for the people who build the game (src/dev/dragons.js): what it lays side by side.
import test from 'node:test';
import assert from 'node:assert/strict';
import { MOODS } from '../src/data/dragonMoods.js';
import { AGES, AXES, LIVE, PARTS, seedOf } from '../src/dev/dragon-axes.js';
import { anyLook, noteOf, without } from '../src/dev/kit-look.js';
import { KIND_TEETH, TEETH } from '../src/data/dragonTeeth.js';
import { KIND_FORMS } from '../src/data/dragonForms.js';
import { formFor } from '../src/dragons/form/which.js';

test('dragon page: every choice of columns has names of its own and options that exist', () => {
    assert.equal(new Set(AXES.map((axis) => axis.id)).size, AXES.length);
    for (const { id, columns } of AXES) {
        assert.ok(columns.length >= 4, id);
        assert.equal(new Set(columns.map((one) => one.name)).size, columns.length, `${id}: no two columns alike`);
        for (const { options } of columns) {
            for (const share of ['growth', 'fed']) if (share in options) assert.ok(options[share] >= 0 && options[share] <= (share === 'growth' ? 2 : 1));
            if (options.mood) assert.ok(options.mood in MOODS);
        }
    }
    assert.deepEqual(AXES.find((axis) => axis.id === 'mood').columns.map((one) => one.options.mood), Object.keys(MOODS), 'a new mood is there by itself');
    assert.ok(AGES.every(({ growth }) => growth >= 0 && growth <= 2) && LIVE.every(({ set = [], action = [], speed = [] }) => set.length + action.length + speed.length > 0));
    assert.equal(new Set(Array.from({ length: 8 }, (_, i) => seedOf(i))).size, 8);
});

test('dragon kit: every part has German names for all its choices, and a form can show every one of them', () => {
    assert.equal(new Set(PARTS.map(({ key }) => key)).size, PARTS.length);
    for (const { key, name, choices } of PARTS) {
        assert.ok(name && choices.length > 0, key);
        for (const [text, value] of choices) {
            assert.notEqual(text, value, `${key} ${value} has no name`);
            assert.ok(formFor({ species: 'frostling', look: { [key]: value } }), `${key} ${value}`);
        }
    }
});

test('dragon kit: a look is put together and taken apart again', () => {
    assert.deepEqual(without({ teeth: 'flat', tail: 'fan' }, 'teeth'), { tail: 'fan' });
    assert.deepEqual(anyLook(PARTS, () => 0.99), {});
    const all = anyLook(PARTS, () => 0);
    assert.deepEqual(Object.keys(all), PARTS.map(({ key }) => key));
    assert.match(noteOf({ look: { teeth: 'flat' } }, 4400.4), /teeth: flat\n4400 Dreiecke/);
    assert.match(noteOf({ look: {} }, 1), /^wie gemalt/);
});

test('teeth: every kind with a form has some that exist, and no two of them are drawn alike', () => {
    for (const kind of Object.keys(KIND_FORMS)) assert.ok(KIND_TEETH[kind] in TEETH, kind);
    assert.equal(new Set(Object.values(TEETH).map((one) => JSON.stringify(one))).size, Object.keys(TEETH).length);
    for (const [name, { wide, blunt, low }] of Object.entries(TEETH)) assert.ok(wide > 0 && blunt >= 1 && low > 0, name);
});

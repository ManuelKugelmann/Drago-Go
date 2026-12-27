import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { BOXES } from '../src/data/dragonArt.js';
import { ELEMENTS, STYLES } from '../src/data/dragonElements.js';
import { MANE_COLOURS } from '../src/data/dragonManes.js';
import { RELIEF } from '../src/data/dragonRelief.js';
import { hasRelief } from '../src/dragons/painted/rig/relief.js';

test('every element says what it does with the forms of the skin, in numbers the shader can use', () => {
    assert.deepEqual(Object.keys(RELIEF).sort(), Object.keys(ELEMENTS).filter((name) => !Object.hasOwn(MANE_COLOURS, name)).sort(), 'the colours of a mane are only colours');
    for (const [element, { light = 0, dark = 0, bands = 0, rainbow = 0, fold, proud, sheen, ...rest }] of Object.entries(RELIEF)) {
        assert.deepEqual(rest, {}, element);
        for (const much of [light, dark, bands, rainbow, fold?.[1] ?? 0, proud?.[1] ?? 0, sheen?.[1] ?? 0]) assert.ok(much >= 0 && much <= 1.2, element);
        for (const one of [fold, proud, sheen]) if (one) assert.match(one[0], /^#[0-9a-f]{6}$/, element);
        if (sheen) assert.ok(sheen[2] >= 4 && sheen[2] <= 40, element);
    }
});

test('only elements shape the skin: dragons as painted and in a style of their kind stay as they are', () => {
    assert.ok(hasRelief({ element: 'metal' }));
    for (const look of [undefined, null, {}, ...Object.keys(STYLES).map((style) => ({ style }))]) assert.equal(hasRelief(look), false);
});

test('every painted dragon has heights for its poses, its parts and its other views', () => {
    for (const species of Object.keys(BOXES)) for (const kind of ['cells', 'rig', 'turns']) assert.ok(existsSync(new URL(`../public/art/dragons/relief/${kind}/${species}.webp`, import.meta.url)), `${kind} ${species}`);
});

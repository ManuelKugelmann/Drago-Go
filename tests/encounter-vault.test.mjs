// Meetings in the hollow world: the ground alone says where, and where the painting shows the sky there is a vault of rock instead.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { AMBIENT } from '../src/data/ambient.js';
import { PLACES } from '../src/data/meetings.js';
import { SCENES } from '../src/data/scenes.js';
import { VAULT, VAULT_SKY } from '../src/data/vault.js';
import { movesIn } from '../src/encounter/backdrop.js';
import { meadowAt, placeOf, sceneAt } from '../src/encounter/place.js';
import { packedSize } from '../src/packed-size.js';

const on = (layer, name) => ({ under: () => [{ layer, class: name }] });
const AT = [9.998, 20.0001]; // a spot on our old meadow
const met = (view, below) => placeOf(sceneAt(view, ...AT, below));

test('in the hollow world ice and sand are lands of their own, everything else is met where it would be outside', () => {
    assert.deepEqual(met(on('landcover', 'ice'), true), { id: 'ice', vaulted: false }); // the ice cave shows no sky
    assert.deepEqual(met(on('landcover', 'ember'), true), { id: 'fire', vaulted: true });
    assert.deepEqual(met(on('landcover', 'sand'), true), { id: 'desert', vaulted: true });
    assert.deepEqual(met(on('landcover', 'ice'), false), { id: 'mountain', vaulted: false });
    assert.deepEqual(met(on('landcover', 'sand'), false), { id: 'meadow', vaulted: false });
    const grounds = { meadow: ['landcover', 'grass'], field: ['landcover', 'farmland'], river: ['landcover', 'wetland'], town: ['building'], mountain: ['landcover', 'rock'], forest: ['landcover', 'wood'], water: ['water', 'lake'] };
    for (const [id, ground] of Object.entries(grounds)) {
        assert.deepEqual(met(on(...ground), false), { id, vaulted: false }, 'outside there is a sky');
        assert.deepEqual(met(on(...ground), true), { id, vaulted: id in VAULT });
        assert.ok(SCENES[id]);
    }
    assert.deepEqual(met(on('transportation', 'path'), true), { id: 'meadow', vaulted: true }, 'nothing known');
    assert.equal(placeOf(undefined).id, undefined);
});

test('every meadow is found, each beside another one, and a spot always has the same', () => {
    const patches = Array.from({ length: 8 }, (_, north) => Array.from({ length: 8 }, (_, east) => meadowAt(-0.01 + 0.0031 * north, -0.01 + 0.0046 * east)));
    assert.deepEqual([...new Set(patches.flat())].sort(), Object.keys(SCENES).filter((id) => id.startsWith('meadow')).sort());
    for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) assert.ok(patches[i][j] !== patches[i + 1][j] && patches[i][j] !== patches[i][j + 1], `${i}, ${j}`);
    assert.equal(meadowAt(...AT), 'meadow');
    for (const id of new Set(patches.flat())) assert.ok(PLACES[id] && VAULT[id], id);
});

test('the rock under the whole hollow world makes no mountain of a meadow that lies on it', () => {
    const cover = (...names) => ({ under: () => names.map((name) => ({ layer: 'landcover', class: name })) });
    for (const [covers, id] of [[['grass', 'rock'], 'meadow'], [['farmland', 'grass', 'rock'], 'field'], [['wood', 'grass', 'rock'], 'forest'], [['rock', 'grass', 'rock'], 'mountain'], [['rock'], 'mountain']]) assert.equal(met(cover(...covers), true).id, id, covers.join(' on '));
    assert.equal(met(cover('grass', 'rock'), false).id, 'mountain', 'outside a meadow on rock lies in the mountains');
    assert.equal(met({ under: () => [{ layer: 'transportation', class: 'path' }, { layer: 'landcover', class: 'rock' }] }, true).id, 'mountain', 'a way through the rock');
    assert.equal(met({ under: () => null }, true).id, 'meadow', 'nothing known yet');
});

test('no bird flies and no star shines under the vault, everything else moves on', () => {
    for (const id of Object.keys(VAULT)) for (const name of [`encounter-${id}`, `encounter-${id}-wide`]) {
        const all = AMBIENT[name] ?? [], below = movesIn(name, true);
        assert.deepEqual(movesIn(name, false), all);
        assert.deepEqual(below, all.filter(({ kind }) => kind !== 'bird' && kind !== 'star'), name);
    }
});

test('petals fall while roses bloom, and nothing of summer flies over snow', () => {
    const kinds = (light, season) => movesIn('encounter-town-wide', false, { light, season }).map(({ kind }) => kind);
    assert.deepEqual(kinds({ white: 0 }, [1, 0, 0, 0]), ['petal', 'petal', 'glint']);
    assert.deepEqual(kinds({ white: 0 }, [0, 1, 0, 0]), ['glint']);
    assert.ok(movesIn('encounter-mountain', false, { light: { white: 1 }, season: [0, 0, 1, 0] }).every(({ kind }) => !['leaf', 'petal', 'dust'].includes(kind)));
});

test('every sky that gives way to the vault is known for the upright and for the wide painting', () => {
    const sizeOf = (name) => { const url = new URL(`../public/art/${name}.webp`, import.meta.url); assert.ok(existsSync(url), name); return packedSize(readFileSync(url).subarray(0, 32)); };
    sizeOf('encounter/vault');
    for (const [id, { sky, down, upright, wide }] of Object.entries(VAULT)) {
        const { alone } = SCENES[id].wide, name = alone ? '-wide' : ''; // one painting for every window
        const [across, high] = sizeOf(`deep/${id}${name}-behind`), [masked, low] = sizeOf(`encounter/sky-${sky}${name}`);
        assert.ok(masked === across && Math.abs(low / high - down) < 1e-9, id);
        assert.ok(PLACES[id].wide, id);
        assert.equal(sizeOf(`encounter/sky-${sky}-wide`)[0], sizeOf(`deep/${id}-wide-behind`)[0], id);
        if (!alone) sizeOf(`deep/${id}-near`); // it lies before the vault in the flat picture
        for (const [from, to] of alone ? [wide] : [upright, wide]) assert.ok(from >= 0 && to <= 1 && to > from, id);
    }
    assert.ok(VAULT_SKY.every((tone) => /^#[0-9a-f]{6}$/.test(tone)) && VAULT_SKY.length === 2);
});

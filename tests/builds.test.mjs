import assert from 'node:assert/strict';
import { test } from 'node:test';
import { build, buildsShown, extraOf, lacks, validBuilt } from '../src/care/builds.js';
import { harvested, validFarm, yieldOf } from '../src/care/crops.js';
import { MATERIALS, spend, validMaterials } from '../src/care/materials.js';
import { CROPS, FALLOW } from '../src/data/crops.js';
import { BUILDS, SOURCES } from '../src/data/farmBuilds.js';
import { NATURE } from '../src/data/nature.js';
import { counted, lackLine, priceLabel } from '../src/farm/prices.js';
import { HEAPS_IN, RUBBLE } from '../src/data/rubble.js';

const EMPTY = validFarm(null, 0), RICH = { stone: 9, wood: 9, crystal: 9, fibre: 9 };

test('everything built costs what there is, helps a crop and has questions of its own', () => {
    for (const [id, { name, price, helps, asks, line, high }] of Object.entries(BUILDS)) {
        assert.ok(name.length <= 12 && line.length <= 74 && /[.!]$/.test(line) && high <= 2, id);
        assert.ok(Object.entries(price).length <= 3 && Object.entries(price).every(([kind, many]) => MATERIALS.includes(kind) && many > 0 && many < 10), id);
        assert.ok(helps.length && helps.every((crop) => CROPS[crop]) && NATURE[asks], id);
    }
    for (const crop of Object.keys(CROPS)) assert.equal(extraOf(crop, Object.keys(BUILDS)), 1, `${crop}: every crop has one helper`);
    assert.deepEqual(Object.keys(SOURCES).sort(), [...MATERIALS].sort());
});

test('what lies about before the caverns and on the beds is enough to build everything', () => {
    const found = validMaterials(null), costs = validMaterials(null);
    for (const { kind } of [...Object.values(HEAPS_IN), ...Object.values(FALLOW)].flat()) for (const [what, many] of Object.entries(RUBBLE[kind].gives)) found[what] += many;
    for (const { price } of Object.values(BUILDS)) for (const [what, many] of Object.entries(price)) costs[what] += many;
    for (const kind of MATERIALS) assert.ok(costs[kind] > 0 && costs[kind] <= found[kind], `${kind}: ${costs[kind]} of ${found[kind]}`);
});

test('it is built once, and only with everything it takes', () => {
    assert.deepEqual(lacks('hive', { wood: 1, fibre: 3 }), { wood: 1 });
    assert.equal(build(EMPTY, 'hive', { wood: 1, fibre: 3 }), EMPTY);
    assert.deepEqual(lacks('hive', RICH), {});
    const farm = build(EMPTY, 'hive', RICH);
    assert.deepEqual(farm.built, ['hive']);
    assert.equal(build(farm, 'hive', RICH), farm);
    assert.equal(build(farm, 'castle', RICH), farm);
    assert.deepEqual(spend(RICH, BUILDS.hive.price), { stone: 9, wood: 7, crystal: 9, fibre: 6 });
    assert.deepEqual(validFarm(JSON.parse(JSON.stringify(farm)), 0).built, ['hive']);
    for (const broken of [null, 'hive', { hive: true }, ['castle', 7]]) assert.deepEqual(validBuilt(broken), []);
});

test('who lacks something hears what and where it comes from, in few words', () => {
    assert.equal(lackLine('hive', { wood: 1, fibre: 3 }), 'Für den Bienenkorb fehlt noch 1 Stück Holz. Holz gibt es, wo Baumstämme liegen.');
    for (const id of Object.keys(BUILDS)) for (const kind of Object.keys(BUILDS[id].price)) assert.ok(lackLine(id, { ...RICH, [kind]: 0 }).length <= 84, id);
    assert.equal(counted('crystal', 2), '2 Kristalle');
    assert.equal(priceLabel('compost'), 'Kompost bauen: 3 Steine, 2 Stück Holz');
});

test('it is offered as soon as there is something to build with, and what stands stays', () => {
    assert.ok(!buildsShown(EMPTY, null) && !buildsShown(EMPTY, { stone: 0 }) && buildsShown(EMPTY, { stone: 1 }));
    assert.ok(buildsShown(build(EMPTY, 'glass', RICH), null));
});

test('the harvest is larger by what helps the crop', () => {
    const none = { food: 0, treats: {}, materials: null };
    assert.deepEqual(yieldOf('currants', []), CROPS.currants.gives);
    assert.equal(harvested('currants', none, ['hive']).food, CROPS.currants.gives.berries + 1);
    assert.deepEqual(harvested('flax', none, ['compost']).materials.fibre, CROPS.flax.gives.many + 1);
    assert.deepEqual(harvested('chili', none, ['hive', 'compost']).treats, { chili: CROPS.chili.gives.many });
});

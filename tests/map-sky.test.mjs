import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CATEGORIES, SPECIES } from '../src/data/dragons.js';
import { SKY_LIKES, SKY_SHARE } from '../src/data/skyDragons.js';
import { placesAround, spawnsAtLure, towerKind } from '../src/map/places.js';
import { skyDragon, skyMoods } from '../src/map/sky.js';
import { distanceMeters } from '../src/map/geo.js';
import { FAIR, WEATHERS } from '../src/map/weather.js';

const MANY = 6000, SHOWER = { ...WEATHERS.rain, clouds: 0.85 };
/** How many of each kind come, out of MANY. */
function met({ tower, ...when }) {
    const found = {};
    for (let seed = 1; seed <= MANY; seed++) { const id = skyDragon({ seed: seed * 7919, tower }, { time: 'day', weather: FAIR, free: true, rise: 0, ...when }); if (id) found[id] = (found[id] ?? 0) + 1; }
    return found;
}
const total = (found) => Object.values(found).reduce((sum, many) => sum + many, 0);
const near = (value, wanted) => Math.abs(value - wanted) < 2.5;

test('sky: the kinds are the ones of the category, and nobody else has rules of its own', () => {
    assert.deepEqual(Object.keys(SKY_LIKES).sort(), SPECIES.filter(({ category }) => CATEGORIES[category].apart).map(({ id }) => id).sort());
});

test('sky: by day they come to towers and hills only, in the evening and at night anywhere', () => {
    assert.equal(total(met({})), 0);
    assert.equal(total(met({ tower: true })), MANY);
    assert.ok(near((total(met({ rise: 30 })) / MANY) * 100, SKY_SHARE.hill));
    assert.equal(total(met({ rise: 5 })), 0);
    for (const time of ['dusk', 'night']) assert.ok(near((total(met({ time })) / MANY) * 100, SKY_SHARE[time]), time);
    // who follows the ground stays there, unless it is on a hill
    assert.equal(total(met({ time: 'night', free: false })), 0);
    assert.ok(total(met({ time: 'night', free: false, rise: 30 })) > 0);
});

test('sky: every kind can come at any time, and most of all in what it likes', () => {
    const fair = met({ tower: true });
    for (const id of Object.keys(SKY_LIKES)) assert.ok(near((fair[id] / total(fair)) * 100, 25), id);
    const often = (when) => { const found = met({ tower: true, ...when }); assert.equal(Object.keys(found).length, 4); return Object.entries(found).sort((a, b) => b[1] - a[1]).map(([id]) => id); };
    assert.equal(often({ weather: WEATHERS.rain })[0], 'skystorm');
    assert.deepEqual(often({ weather: SHOWER }).slice(0, 2).sort(), ['skyrainbow', 'skystorm']);
    assert.deepEqual(often({ time: 'night' }).slice(0, 2).sort(), ['skymoon', 'skystars']);
});

test('sky: a rainbow needs rain and sun', () => {
    assert.deepEqual(skyMoods('day', FAIR), []);
    assert.deepEqual(skyMoods('day', WEATHERS.rain), ['rain']);
    assert.deepEqual(skyMoods('day', SHOWER), ['rain', 'rainbow']);
    assert.deepEqual(skyMoods('night', SHOWER), ['rain', 'night']);
});

test('sky: a church, a castle or a viewpoint brings one now and then, close by and never two', () => {
    const at = (north, what) => ({ lat: 48 + north, lon: 11, ...what }), church = { class: 'place_of_worship', subclass: 'christian' };
    const towers = placesAround([at(0, church), at(0, church), at(0.0025, { class: 'attraction', subclass: 'viewpoint' }), at(0.001, { class: 'shop', subclass: 'bakery' })], { lat: 48, lon: 11 }, 350, towerKind);
    assert.deepEqual(towers.map(({ kind }) => kind), ['tower', 'tower']);
    let came = 0;
    for (let hour = 0; hour < 1000; hour++) {
        const spawns = spawnsAtLure(towers[0], hour * 36e5);
        assert.ok(spawns.length <= 1);
        came += spawns.length;
        for (const spawn of spawns) { assert.ok(spawn.tower && spawn.id.startsWith('T-')); assert.ok(distanceMeters(spawn, towers[0]) < 50); }
    }
    assert.ok(came > 500 && came < 700, String(came));
});

test('sky: the same dragon for the same number, hour and weather', () => {
    assert.deepEqual(met({ time: 'dusk' }), met({ time: 'dusk' }));
});

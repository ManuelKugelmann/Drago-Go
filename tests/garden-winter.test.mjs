import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { STEPS } from '../src/data/garden.js';
import { LIGHTS } from '../src/data/light.js';
import { BEHIND, WINTER_PLANTS, drawnLayers } from '../src/garden/landscape.js';
import { WILD_PLANTS, sceneSvg } from '../src/garden/scene.js';
import { GROWN, WITHERED, isWinter, winterArt, winterLight, withSnow } from '../src/garden/winter.js';
import { FAIR, WEATHERS } from '../src/map/weather.js';

const there = (art) => existsSync(new URL(`../public/art/${art}.webp`, import.meta.url));

test('snow that lies makes a winter, and every painted layer has a picture of it', () => {
    assert.equal(isWinter(FAIR), false);
    assert.ok(isWinter(WEATHERS.white) && isWinter(WEATHERS.snow));
    for (const art of ['garden/lawn', ...BEHIND.map((layer) => layer.art)]) assert.ok(there(winterArt(art)), art);
    for (const { art } of WINTER_PLANTS) assert.ok(there(art), art);
    for (const id of GROWN) assert.ok(STEPS.some((step) => step.id === id), id);
});

test('without pictures the winter is drawn as well', () => {
    const summer = drawnLayers(), winter = drawnLayers(true);
    for (const id of ['far', 'trees', 'lawn']) assert.ok(winter[id] !== summer[id] && !/NaN|undefined|null/.test(winter[id]), id);
});

test('snow lies on what faces up and on every upper edge, not on the side of a thing', () => {
    const green = [0.2, 0.4, 0.1];
    assert.deepEqual(withSnow(green, 0), green);
    for (const white of [withSnow(green, 1), withSnow(green, 0, 1)]) assert.ok(white.every((part) => part > 0.7 && part <= 1));
    const pale = withSnow(green, 0, 0, 0.45);
    assert.ok(Math.max(...pale) - Math.min(...pale) < 0.2, 'frost takes colour away');
});

test('a plant that has withered is not there', () => {
    const scene = sceneSvg({ done: {} }, (name) => (WITHERED.includes(name) ? null : `art/${name}.webp`));
    assert.ok(WITHERED.every((name) => WILD_PLANTS.includes(name)));
    assert.ok(!/null/.test(scene) && !scene.includes('flowers') && scene.includes('bush'));
});

test('the day keeps its light, evening and night have their own', () => {
    assert.equal(winterLight('day'), LIGHTS.day);
    for (const time of ['dusk', 'night']) assert.ok(winterLight(time).place.length === 4 && winterLight(time).dragon && winterLight(time).place !== LIGHTS[time].place);
});

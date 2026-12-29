import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { STEPS } from '../src/data/garden.js';
import { LIGHTS } from '../src/data/light.js';
import { BEHIND, WINTER_PLANTS, drawnLayers } from '../src/garden/landscape.js';
import { WILD_PLANTS, sceneSvg } from '../src/garden/scene.js';
import { GROWN, WITHERED, winterArt } from '../src/garden/winter.js';
import { footSnow, isWinter, roofSnow, snowPoint, strawPoint, whitenPoint, winterLight } from '../src/kit/winter.js';
import { FAIR, WEATHERS } from '../src/map/weather.js';

const there = (art) => existsSync(new URL(`../public/art/${art}.webp`, import.meta.url));

test('snow that lies makes a winter, and every painted layer has a picture of it', () => {
    assert.equal(isWinter(FAIR), false);
    assert.ok(isWinter(WEATHERS.white) && isWinter(WEATHERS.snow));
    for (const art of ['garden/lawn', ...BEHIND.flatMap((layer) => layer.art ?? layer.ends)]) assert.ok(there(winterArt(art)), art);
    for (const { art } of WINTER_PLANTS) assert.ok(there(art), art);
    for (const id of GROWN) assert.ok(STEPS.some((step) => step.id === id), id);
});

test('without pictures the winter is drawn as well', () => {
    const summer = drawnLayers(), winter = drawnLayers(true);
    for (const id of ['trees', 'lawn']) assert.ok(winter[id] !== summer[id] && !/NaN|undefined|null/.test(winter[id]), id);
});

test('snow lies on what faces up and on every upper edge, not on the side of a thing', () => {
    const green = [51, 102, 26, 255], laid = (...how) => { const points = [...green]; snowPoint(points, 0, ...how); return points; };
    assert.deepEqual(laid(0), green);
    for (const white of [laid(1), laid(0, 1)]) assert.ok(white.every((part) => part > 178 && part <= 255));
    const [r, g, b, a] = laid(0, 0, 0.45);
    assert.ok(Math.max(r, g, b) - Math.min(r, g, b) < 51 && a === 255, 'frost takes colour away');
});

test('grass and reeds are straw in winter, their cobs stay brown, and snow lies at their foot only', () => {
    const dried = (...points) => { strawPoint(points, 0); return points; };
    for (const [r, g, b, a] of [dried(120, 170, 80, 255), dried(30, 80, 50, 255)]) assert.ok(r > g && g > b && a === 255, `${r} ${g} ${b}`);
    assert.deepEqual(dried(120, 74, 46, 255), [120, 74, 46, 255]);
    for (let x = 0; x <= 1; x += 0.02) assert.ok(footSnow(x, 0.8) === 0 && footSnow(x, 1) === 1, `${x}`);
});

test('far meadows turn white and keep their light and shade; sky, clouds and trunks stay', () => {
    const seen = (...points) => { whitenPoint(points, 0); return points; };
    const [light, dark] = [seen(214, 224, 130, 255), seen(74, 104, 48, 255)];
    assert.ok(light[0] > 215 && light[2] > light[0] && dark[2] > dark[0] && light[1] - dark[1] > 50);
    for (const stays of [[120, 190, 230, 255], [250, 248, 250, 255], [120, 74, 46, 255]]) assert.deepEqual(seen(...stays), stays);
});

test('no red or pink blossom looks out of the snow, a wooden fence keeps its colour', () => {
    const seen = (...points) => { whitenPoint(points, 0); return points; };
    for (const blossom of [[203, 120, 127, 255], [144, 56, 68, 255], [210, 90, 80, 255]]) { const [red, green] = seen(...blossom); assert.ok(red - green < (blossom[0] - blossom[1]) * 0.4, blossom.join()); }
    for (const wood of [[192, 146, 104, 255], [163, 118, 82, 255]]) assert.deepEqual(seen(...wood), wood);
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

test('on a roof snow lies along the upper edge, now thicker, now thinner, and ends well above the eaves', () => {
    const ends = Array.from({ length: 100 }, (_, i) => Array.from({ length: 200 }, (_, k) => k / 1000).find((under) => roofSnow(i / 100, under) === 0));
    for (let i = 0; i < 100; i++) assert.equal(roofSnow(i / 100, 0), 1);
    assert.ok(Math.min(...ends) > 0.02 && Math.max(...ends) < 0.12 && Math.max(...ends) - Math.min(...ends) > 0.03, `${Math.min(...ends)} ${Math.max(...ends)}`);
});

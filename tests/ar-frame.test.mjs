import assert from 'node:assert/strict';
import { test } from 'node:test';
import { coverCrop, dragonBox, MAX_SIZE, MIN_SIZE, moved, photoSize, pinched, PHOTO_LONG_SIDE, START_PLACE, startPlace, turnedOver } from '../src/ar/frame.js';
import { PHOTO_LOOKS, PHOTO_TEXT } from '../src/data/photo.js';
import { MOODS } from '../src/data/dragonMoods.js';

const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} is not ${b}`);

test('a drag moves the dragon and keeps its middle on the stage', () => {
    const place = moved(START_PLACE, 0.1, -0.2);
    near(place.x, 0.6);
    near(place.y, 0.42);
    assert.deepEqual(moved(START_PLACE, 5, 5), { ...START_PLACE, x: 1, y: 1 });
    assert.deepEqual(moved(START_PLACE, -5, -5), { ...START_PLACE, x: 0, y: 0 });
    assert.equal(START_PLACE.x, 0.5, 'the start place itself is not changed');
});

test('a pinch changes the size within its limits and ignores a broken ratio', () => {
    near(pinched(START_PLACE, 1.5).size, START_PLACE.size * 1.5);
    assert.equal(pinched(START_PLACE, 100).size, MAX_SIZE);
    assert.equal(pinched(START_PLACE, 0.001).size, MIN_SIZE);
    for (const ratio of [0, -1, NaN, Infinity / Infinity]) assert.equal(pinched(START_PLACE, ratio), START_PLACE);
});

test('the crop fills the target without distortion and stays inside the source', () => {
    // a landscape camera picture on a portrait stage: full height, the middle part of the width
    const crop = coverCrop(1920, 1080, 360, 480);
    near(crop.height, 1080);
    near(crop.width, 810);
    near(crop.x, 555);
    near(crop.y, 0);
    near(crop.width / crop.height, 360 / 480);
    // a portrait picture on a wider target: full width
    const tall = coverCrop(600, 1200, 400, 400);
    near(tall.width, 600);
    near(tall.height, 600);
    near(tall.y, 300);
    assert.deepEqual(coverCrop(0, 0, 100, 100), { x: 0, y: 0, width: 0, height: 0 });
});

test('the photo has the shape of the stage and the wanted long side', () => {
    const size = photoSize(336, 420);
    assert.equal(size.height, PHOTO_LONG_SIDE);
    assert.equal(size.width, Math.round(336 * PHOTO_LONG_SIDE / 420));
    assert.equal(photoSize(500, 250).width, PHOTO_LONG_SIDE);
    assert.deepEqual(photoSize(0, 100), { width: 0, height: 0, scale: 0 });
});

test('the dragon box is the same share of the stage on screen and in the photo', () => {
    const place = { x: 0.25, y: 0.5, size: 0.5 };
    const small = dragonBox(place, 300, 400, 1.5), size = photoSize(300, 400);
    const large = dragonBox(place, size.width, size.height, 1.5);
    assert.deepEqual(small, { x: 0, y: 150, width: 150, height: 100 });
    for (const key of ['x', 'y', 'width', 'height']) near(large[key], small[key] * size.scale);
});

test('every look is a pose and a mood a dragon knows, each its own, with a short label; the texts are there', () => {
    assert.equal(new Set(PHOTO_LOOKS.map(({ pose, mood }) => `${pose} ${mood}`)).size, PHOTO_LOOKS.length);
    for (const { pose, mood, label } of PHOTO_LOOKS) {
        assert.ok(MOODS[mood] && ['stand', 'sit', 'lie'].includes(pose), label);
        assert.ok(label.length > 0 && label.length <= 9, label); // it stands on the edge of a shelf
    }
    for (const [key, text] of Object.entries(PHOTO_TEXT)) assert.ok(text.length > 0 && text.length <= 140, key);
});

test('at the start all of the dragon is on the stage, whatever its shape', () => {
    for (const [width, height] of [[336, 336], [222, 115], [1256, 520], [336, 700]]) {
        const box = dragonBox(startPlace(width, height), width, height, 1.5);
        assert.ok(box.y >= 0 && box.y + box.height <= height * 1.02 && box.x >= 0, `${width} x ${height}`);
    }
    assert.deepEqual(startPlace(0, 0), { ...START_PLACE });
});

test('a phone turned over keeps the dragon as large as the child has made it', () => {
    const upright = { width: 360, height: 640 }, lying = { width: 640, height: 360 }, place = { x: 0.3, y: 0.7, size: 0.9 }, turned = turnedOver(place, upright, lying);
    near(turned.size * lying.width, place.size * upright.width);
    assert.deepEqual([turned.x, turned.y], [0.3, 0.7]);
    near(turnedOver(turned, lying, upright).size, place.size);
    near(turnedOver(place, upright, { width: 720, height: 1280 }).size, place.size); // twice as large a window, twice as large a dragon
    assert.equal(turnedOver({ ...place, size: MIN_SIZE }, upright, lying).size, MIN_SIZE);
    assert.equal(turnedOver(place, { width: 0, height: 0 }, lying), place);
});

test('at the start the dragon stands where no sign and no button lies on it', () => {
    const inside = (width, height, taken) => {
        const place = startPlace(width, height, taken), box = dragonBox(place, width, height, 1.5);
        assert.ok(box.x >= -1 && box.x + box.width <= width - (taken.right ?? 0) + 1, `${width}x${height}: ${box.x} to ${box.x + box.width}`);
        assert.ok(box.y + box.height <= height - (taken.bottom ?? 0) + 0.12 * box.height, `${width}x${height}: down to ${box.y + box.height}`);
        assert.ok(box.y >= (taken.top ?? 0) - 0.12 * box.height, `${width}x${height}: up to ${box.y}`);
    };
    inside(390, 780, { top: 125, bottom: 170 });
    inside(246, 437, { top: 120, bottom: 140 });
    inside(844, 390, { right: 350 });
    inside(1100, 800, { top: 100, bottom: 170 });
});

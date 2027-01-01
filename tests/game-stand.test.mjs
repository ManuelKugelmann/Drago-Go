import assert from 'node:assert/strict';
import { test } from 'node:test';
import { behindOf } from '../src/dragons/extents.js';
import { LEAST, paintedBox, standOf } from '../src/games/stand.js';

const room = { left: 0, top: 0, right: 412, bottom: 800 }, words = { left: 74, top: 12, right: 396, bottom: 96 };
const box = (left, top, width, height) => ({ left, top, width, height, right: left + width, bottom: top + height });
const feetOf = ({ top, width }) => top + (width / 1.5) * 0.91, tallOf = ({ width }, grown = 1) => (width / 1.5) * 0.85 * grown;

test('the dragon stands with its feet on the thing it is given, as tall as it may be', () => {
    const spot = standOf(box(16, 388, 380, 264), { x: 0.3, y: 0, high: 150 }, words, room);
    assert.ok(Math.abs(feetOf(spot) - 388) < 0.01);
    assert.ok(Math.abs(tallOf(spot) - 150) < 0.01);
    assert.ok(Math.abs(spot.left + spot.width / 2 - (16 + 0.3 * 380)) < 0.01);
});

test('where the room is low it is smaller, but never tiny: then there is none', () => {
    const low = standOf(box(0, 230, 412, 100), { x: 0.5, high: 200 }, words, room);
    assert.ok(tallOf(low) < 200 && tallOf(low) >= LEAST && feetOf(low) - tallOf(low) > words.bottom);
    assert.equal(standOf(box(0, 180, 412, 100), { x: 0.5, high: 200 }, words, room), null);
});

test('in a taller picture it is taller by as much, if a share of it is given', () => {
    const at = { x: 0.4, y: 0.55, high: 150, part: 0.2 }, phone = standOf(box(0, 100, 412, 600), at, words, room), tablet = standOf(box(0, 100, 412, 1000), at, words, { ...room, bottom: 1200 });
    assert.ok(Math.abs(tallOf(phone) - 150) < 0.01 && Math.abs(tallOf(tablet) - 200) < 0.01);
});

test('on the floor of a painting it keeps its place in a window of any shape', () => {
    const size = [2048, 1344], at = { x: 0.386, y: 0.8, high: 105, part: 0.24 }, bubble = { left: 0, top: 0, right: 10, bottom: 10 };
    for (const [wide, high] of [[780, 360], [1024, 768], [1920, 1080]]) {
        const window = box(0, 0, wide, high), painting = paintedBox(window, size), scale = painting.width / size[0], spot = standOf(painting, at, bubble, window);
        assert.ok(painting.left <= 0 && painting.top <= 0 && painting.width >= wide && painting.height >= high && Math.abs(painting.height / size[1] - scale) < 1e-9);
        assert.ok(Math.abs((spot.left + spot.width / 2 - painting.left) / scale - 0.386 * 2048) < 0.01 && Math.abs((feetOf(spot) - painting.top) / scale - 0.8 * 1344) < 0.01);
    }
});

test('a hatchling is not shown tiny, and an old one no taller than its room', () => {
    const wall = box(0, 240, 412, 100), small = standOf(wall, { x: 0.5, high: 120 }, words, room, 0.4), large = standOf(wall, { x: 0.5, high: 150 }, words, room, 1.2);
    assert.ok(Math.abs(tallOf(small, 0.4) - LEAST) < 0.01 && Math.abs(feetOf(small) - 240) < 0.01);
    assert.ok(feetOf(large) - tallOf(large, 1.2) >= words.bottom);
    assert.equal(standOf(wall, { x: 0.5, high: 150 }, words, room, 1, box(20, 150, 380, 20)), null); // lamps hang where its head would be
    assert.equal(standOf(wall, { x: 0.25, high: 120 }, words, room, 1, box(200, 150, 200, 20)).between, false); // beside it they take nothing
    assert.equal(standOf(box(0, 400, 412, 100), { x: 0.5, high: 120 }, words, room, 1, box(20, 150, 380, 20)).between, true); // no tail through them
});

test('it never stands before what the child picks up: there it stays away', () => {
    const floor = box(0, 0, 1280, 800), at = { x: 0.4, y: 0.7, high: 200 }, clearOf = (crates) => standOf(floor, at, words, { ...room, right: 1280 }, 1, null, 0.68, crates);
    assert.ok(clearOf(box(30, 570, 530, 90)) && clearOf(box(30, 400, 300, 200)) && clearOf(box(700, 100, 500, 600))); // below its feet, behind it, before it
    assert.equal(clearOf(box(30, 500, 530, 200)), null);
});

test('it stays within the window with its wings, and none stands below its lower edge', () => {
    const spotAt = (x, behind) => standOf(box(0, 400, 412, 100), { x, high: 200 }, words, room, 1, null, behind), middleOf = (x, behind) => { const spot = spotAt(x, behind); return spot.left + spot.width / 2; };
    for (const [species, look] of [['frostling'], ['farnfluegel'], ['skystorm', { wings: 'large' }]]) assert.ok(middleOf(0.02, behindOf(species, look)) - tallOf(spotAt(0.02, behindOf(species, look))) * behindOf(species, look) >= 0);
    assert.ok(behindOf('farnfluegel') > behindOf('frostling') && behindOf('skystorm', { wings: 'large' }) > behindOf('skystorm', { wings: 'small' }));
    assert.ok(middleOf(0.98) + 200 * 0.45 <= 412);
    assert.equal(standOf(box(0, 700, 412, 100), { x: 0.5, y: 1.2, high: 150 }, words, room), null);
});

test('near the left edge it is a little smaller rather than farther in, where its words and lamps hang', () => {
    const at = (x, behind) => { const spot = standOf(box(0, 400, 412, 100), { x, high: 150 }, words, room, 1, null, behind); return [Math.round(tallOf(spot)), Math.round(spot.left + spot.width / 2)]; };
    assert.deepEqual(at(0.3, 0.68), [150, 124]);
    assert.deepEqual(at(0.235, 0.68), [136, 97]);
    assert.deepEqual(at(0.1, 0.68), [128, 91]);
});

test('it says where its head is while it stands still: at its top, over its feet, half as large as it is tall, also when it is young', () => {
    const on = box(16, 388, 380, 264), grown = standOf(on, { x: 0.3, y: 0, high: 150 }, words, room), young = standOf(on, { x: 0.3, y: 0, high: 150 }, words, room, 0.6);
    assert.deepEqual(grown.head, { x: 16 + 0.3 * 380, top: 388 - 150, size: 75 });
    assert.ok(Math.abs(young.head.top - (388 - 90)) < 0.01 && Math.abs(young.head.size - 45) < 0.01, 'a young one is lower in a picture of the same size');
    assert.equal(young.width, grown.width);
});

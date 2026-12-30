// Soft outlines of the adventure ground, and the table of painted pictures.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { cornersOf, addTile, MAX_ROUND, MAX_SWING } from '../src/adventure/edges.js';
import { standingOf } from '../src/adventure/standing.js';
import { HELD, thingPicture } from '../src/adventure/thingsArt.js';
import { readIsland } from '../src/adventure/rules.js';
import { ISLANDS, FINALE } from '../src/data/islands.js';
import { GROUND_ART, STANDING_ART, THING_ART } from '../src/data/adventureArt.js';

// a layer from rows of signs: '#' is inside
const layer = (...rows) => (x, y) => rows[y]?.[x] === '#';

// records what a path is asked to draw
function recorder() {
    const calls = [];
    const note = (name) => (...args) => calls.push([name, ...args]);
    return { calls, moveTo: note('moveTo'), lineTo: note('lineTo'), arcTo: note('arcTo'), quadraticCurveTo: note('quadraticCurveTo'), closePath: note('closePath') };
}

test('a lone tile is rounded at all four corners, a tile inside a field at none', () => {
    const lone = cornersOf(layer('...', '.#.', '...'), 1, 1);
    assert.ok(lone.inside && lone.corners.every((share) => share > 0));
    assert.deepEqual(lone.open, [true, true, true, true]);
    const field = layer('###', '###', '###');
    assert.deepEqual(cornersOf(field, 1, 1).corners, [0, 0, 0, 0]);
    assert.deepEqual(cornersOf(field, 1, 1).open, [false, false, false, false]);
});

test('only the free corners of an edge tile are rounded', () => {
    // top right tile of a 2 x 2 block: its top right corner is free
    const { corners, open } = cornersOf(layer('....', '.##.', '.##.', '....'), 2, 1);
    assert.ok(corners[1] > 0);
    assert.deepEqual([corners[0], corners[2], corners[3]], [0, 0, 0]);
    assert.deepEqual(open, [true, true, false, false]);
});

test('a notch between two tiles of the layer is filled in', () => {
    // the tile at (1, 1) is outside; inside tiles above it and to its left meet at its top left corner
    const notch = cornersOf(layer('##.', '#..', '...'), 1, 1);
    assert.equal(notch.inside, false);
    assert.ok(notch.corners[0] > 0);
    assert.deepEqual(notch.corners.slice(1), [0, 0, 0]);
});

test('the fill of a notch covers the rounding of the tile that sits in it', () => {
    // floor in the bend of a wall: the floor tile's corner is rounded, the wall fills the same corner
    const wall = layer('###', '#..', '#..');
    const floor = (x, y) => !wall(x, y);
    const filled = cornersOf(wall, 1, 1).corners[0], rounded = cornersOf(floor, 1, 1).corners[0];
    assert.ok(filled > rounded && rounded > 0);
});

test('rounding and swing leave the middle of every tile alone', () => {
    assert.ok(MAX_ROUND < 0.5 && MAX_SWING < 0.1);
    for (let x = 0; x < 6; x++) {
        for (let y = 0; y < 6; y++) {
            for (const share of cornersOf((a, b) => (a * 7 + b * 3) % 4 === 0, x, y).corners) assert.ok(share >= 0 && share <= MAX_ROUND);
        }
    }
});

test('a level looks the same every time', () => {
    const shape = layer('.#.', '###', '.#.');
    for (const [x, y] of [[1, 0], [0, 1], [1, 1], [0, 0]]) assert.deepEqual(cornersOf(shape, x, y), cornersOf(shape, x, y));
});

test('an inside tile is one closed outline, an outside tile only its filled corners', () => {
    const lone = recorder();
    addTile(lone, layer('...', '.#.', '...'), 1, 1, 10);
    assert.deepEqual(lone.calls.map(([name]) => name), ['moveTo', 'quadraticCurveTo', 'arcTo', 'quadraticCurveTo', 'arcTo', 'quadraticCurveTo', 'arcTo', 'quadraticCurveTo', 'arcTo', 'closePath']);
    const far = recorder();
    addTile(far, layer('...', '.#.', '...'), 0, 0, 10);
    assert.deepEqual(far.calls, []);
    const notch = recorder();
    addTile(notch, layer('##.', '#..', '...'), 1, 1, 10);
    assert.deepEqual(notch.calls.map(([name]) => name), ['moveTo', 'lineTo', 'arcTo', 'closePath']);
});

test('upright sides stay straight', () => {
    const swung = recorder(), upright = recorder();
    const lone = layer('...', '.#.', '...');
    addTile(swung, lone, 1, 1, 100);
    addTile(upright, lone, 1, 1, 100, { upright: true });
    const curves = (path) => path.calls.filter(([name]) => name === 'quadraticCurveTo');
    // right and left side: the control point lies on the side itself
    assert.equal(curves(upright)[1][1], 200.5);
    assert.equal(curves(upright)[3][1], 99.5);
    assert.notEqual(curves(swung)[1][1], 200.5);
});

test('every level lists what stands on it, row by row', () => {
    for (const data of [...ISLANDS, FINALE]) {
        const island = readIsland(data);
        const list = standingOf(island);
        const signs = data.rows.join('').match(/[TR]/g)?.length ?? 0;
        assert.equal(list.length, signs, data.id);
        assert.ok(list.every((tile, n) => n === 0 || tile.y >= list[n - 1].y), data.id);
        assert.ok(list.every(({ kind }) => kind === 'tree' || kind === (island.rocks === 'crystal' ? 'crystal' : 'rock')), data.id);
    }
});

test('every listed picture is a file in public/art', () => {
    const strings = (entry) => (typeof entry === 'string' ? [entry] : typeof entry === 'object' ? Object.values(entry).flatMap(strings) : []);
    const names = [...strings(GROUND_ART), ...strings(STANDING_ART), ...strings(THING_ART)];
    assert.ok(names.length > 40);
    for (const name of names) assert.ok(existsSync(new URL(`../public/art/${name}.webp`, import.meta.url)), `${name}.webp is missing`);
});

test('a thing has a picture only when it has loaded; a power spot has one for the state that is painted', () => {
    const { bush } = THING_ART.themes.cave, art = new Map([...Object.values(THING_ART.chest).flat(), THING_ART.boulder.closed, THING_ART.power.ice.open, THING_ART.power.fire.closed, ...Object.values(bush).flat(), ...Object.values(THING_ART.themes.cave.exit)].map((name) => [name, name]));
    assert.equal(thingPicture('chest', { done: false }, new Map()), null);
    assert.equal(thingPicture('chest', { done: false }, art).image, THING_ART.chest.closed[0]);
    assert.equal(thingPicture('chest', { done: false, build: 1 }, art).image, THING_ART.chest.closed[1]);
    assert.equal(thingPicture('chest', { done: true }, art).image, THING_ART.chest.open[0]);
    assert.equal(thingPicture('gate', { done: false }, art), null); // not loaded
    assert.equal(thingPicture('bush', { done: false, theme: 'island' }, art), null); // the bush above ground has its own pair, not loaded here
    assert.equal(thingPicture('bush', { done: true, theme: 'cave', build: 2 }, art).image, bush.open[2]);
    assert.equal(thingPicture('power', { needs: 'mountain', done: false, theme: 'snow' }, art), null); // in the snow the pile has its own picture, not loaded here
    assert.equal(thingPicture('exit', { theme: 'cave', placed: 2, wanted: 3 }, art).image, THING_ART.themes.cave.exit.closed);
    assert.equal(thingPicture('exit', { theme: 'cave', placed: 3, wanted: 3 }, art).image, THING_ART.themes.cave.exit.open);
    assert.equal(thingPicture('power', { needs: 'ice', done: false }, art), null); // the glint on the water is drawn
    assert.equal(thingPicture('power', { needs: 'ice', done: true }, art).image, THING_ART.power.ice.open);
    assert.equal(thingPicture('power', { needs: 'fire', done: false }, art).image, THING_ART.power.fire.closed);
    const melted = thingPicture('power', { needs: 'fire', done: true }, art);
    assert.ok(melted.image === THING_ART.power.fire.closed && melted.leftovers.every(({ size }) => size < 0.5)); // a last small piece of it, in its puddle
    assert.equal(thingPicture('power', { needs: 'forest', done: false }, art), null); // not loaded
    assert.equal(thingPicture('power', { needs: 'mountain', done: false }, art).size, 1);
    assert.ok(thingPicture('power', { needs: 'mountain', done: true }, art).size < 1);
    for (const name of [THING_ART.power.sky.closed, THING_ART.power.sky.open]) art.set(name, name);
    for (const done of [false, true]) assert.ok(thingPicture('power', { needs: 'sky', done }, art).lies > 1); // the gap and its cloud are part of the ground
    assert.equal(thingPicture('power', { needs: 'sky', done: true }, art).under, THING_ART.power.sky.closed);
    assert.equal(thingPicture('void', { done: false }, art), null); // the void is drawn, it has no picture
});

test('the dragon the void holds is seen asleep, and glad once it is free; without its pictures only the void is drawn', () => {
    const art = new Map(Object.values(HELD).map((name) => [name, name])), of = (view, pictures = art) => thingPicture('captive', view, pictures);
    assert.equal(of({ done: false, steps: 1 }).image, HELD.asleep);
    assert.equal(of({ done: true, steps: 3 }).image, HELD.free);
    assert.equal(of({ done: false }, new Map([['adventure/shrine', 'x']])), null);
    assert.ok(!THING_ART.guardian && !THING_ART.creature, 'stone guardians and creatures have left the adventure');
});

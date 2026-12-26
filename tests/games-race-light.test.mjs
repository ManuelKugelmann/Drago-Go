// The light over a painting's horizon, which far ground fades into.
import test from 'node:test';
import assert from 'node:assert/strict';
import { lightOf } from '../src/games/race/light.js';
import { SHADE, shadeAt, NEAREST } from '../src/games/race/course.js';
import { lightOf as placeLight } from '../src/encounter/light.js';
import { RACE_LANDS, LANE_COLORS } from '../src/data/raceLands.js';
import { MOST } from '../src/games/how-many.js';

const band = (colours) => Uint8ClampedArray.from(colours.flatMap(([r, g, b]) => [r, g, b, 255]));

test('the light is the bright sky over the horizon, not the hills that stand before it', () => {
    const glow = [250, 229, 165], hill = [60, 90, 70];
    assert.equal(lightOf(band([...Array(70).fill(hill), ...Array(30).fill(glow)])), '#fae5a5');
    assert.equal(lightOf(band(Array(40).fill(hill))), '#3c5a46', 'only hills: their colour');
    assert.equal(lightOf(band([[255, 0, 0], [0, 0, 255], ...Array(8).fill([10, 10, 10])])), '#ff0000', 'a colour that is in the painting, not one mixed from the strongest of each channel');
    assert.equal(lightOf(band([])), null);
    assert.equal(lightOf(null), null);
});

test('every land has a haze of its own for where no painting can be read', () => {
    for (const [name, land] of Object.entries(RACE_LANDS)) assert.match(land.haze, /^#[0-9a-f]{6}$/, name);
    assert.ok(RACE_LANDS.ice.painting.own && RACE_LANDS.ice.painting.wide.own, 'snow keeps its cool white');
});

test('every arch a gate can have has colours of its own, and the way has no strips that fit three arches only', () => {
    assert.ok(LANE_COLORS.length >= MOST);
    assert.equal(new Set(LANE_COLORS.map(([color]) => color)).size, LANE_COLORS.length);
    for (const colors of LANE_COLORS) for (const color of colors) assert.match(color, /^#[0-9a-f]{6}$/);
    for (const [name, land] of Object.entries(RACE_LANDS)) assert.equal(land.strip, undefined, name);
});

test('towards the child the ground grows deeper and cooler, and only there', () => {
    assert.equal(shadeAt(NEAREST), 1);
    assert.equal(shadeAt(SHADE.within), 0);
    assert.equal(shadeAt(SHADE.within + 50), 0);
    assert.ok(shadeAt(10) > shadeAt(20) && shadeAt(20) > 0);
    const [red, green, blue] = SHADE.tone;
    assert.ok(red < green && green < blue && blue < 1 && red > 0.6, 'deeper, cooler, never near black');
});

test('at dusk a blue dragon over the snow stays blue: what is there takes no more of the blue than of the green', () => {
    const { dragon, things, mates } = placeLight('ice', 'dusk');
    for (const light of [dragon, things, mates]) assert.ok(light[2] >= light[1], light.join(' '));
    assert.notDeepEqual(placeLight('forest', 'dusk').things, things);
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { COLOURS } from '../src/data/dragonColours.js';
import { ELEMENTS, STYLES } from '../src/data/dragonElements.js';
import { TINTS } from '../src/data/dragonGrowths.js';
import { PALETTES } from '../src/data/dragonPalettes.js';
import { SPECIES } from '../src/data/dragons.js';
import { coloursOf, labOf, recolour, recolours, rgbOf, TABLE, tableOf } from '../src/dragons/painted/colours.js';

const pixel = (rgb) => Uint8ClampedArray.from([...rgb.map((v) => Math.round(v * 255)), 255]);
const worn = (species, look, lab) => { const one = pixel(rgbOf(lab)); recolour(one, tableOf(species, look)); return labOf([...one].slice(0, 3).map((v) => v / 255)); };
const hue = ([, a, b]) => (Math.atan2(b, a) * 180) / Math.PI;
const between = (one, other) => Math.abs(((one - other + 540) % 360) - 180);

test('there and back a colour stays the same', () => {
    for (const rgb of [[0, 0, 0], [1, 1, 1], [0.9, 0.2, 0.1], [0.1, 0.4, 0.8]]) rgbOf(labOf(rgb)).forEach((v, k) => assert.ok(Math.abs(v - rgb[k]) < 0.005));
});

test('every painted species has its main colours', () => {
    for (const { id } of SPECIES.filter((kind) => !kind.painted && !kind.maned)) for (const part of ['body', 'shade', 'belly', 'horns', 'wing']) assert.equal(COLOURS[id]?.[part]?.length, 3, `${id} ${part}`);
});

test('without a look, or with one nobody knows, it has the colours its kind has by nature', () => {
    for (const look of [undefined, null, {}, { element: 'cheese' }, { element: 'toString' }]) {
        assert.equal(recolours(look), false);
        assert.equal(coloursOf({ species: 'frostling', look }).table, coloursOf({ species: 'frostling' }).table, 'one table for a kind');
    }
});

test('the body takes on the hue of the element, on every species', () => {
    for (const { id } of SPECIES.filter((kind) => !kind.painted && !kind.maned)) for (const element of ['fire', 'lightning', 'plasma']) {
        const wanted = labOf([1, 3, 5].map((at) => parseInt(ELEMENTS[element].body.slice(at, at + 2), 16) / 255));
        for (const part of ['body', 'shade']) { const [, a, b] = worn(id, { element }, COLOURS[id][part]); assert.ok(between(hue([0, a, b]), hue(wanted)) < 25 || Math.hypot(a - wanted[1], b - wanted[2]) < 0.055, `${id} ${element} ${part}`); }
    }
});

test('the shade stays darker than the body, the outline dark, white white', () => {
    for (const { id } of SPECIES.filter((kind) => !kind.painted && !kind.maned)) for (const element of Object.keys(ELEMENTS)) {
        const { body, shade } = COLOURS[id];
        if (shade[0] < body[0] - 0.03) assert.ok(worn(id, { element }, shade)[0] < worn(id, { element }, body)[0], `${id} ${element}`);
        assert.ok(worn(id, { element }, [0.12, 0, 0])[0] < 0.3, `outline of ${id} ${element}`);
        assert.ok(worn(id, { element }, [0.995, 0, 0])[0] > 0.93, `white of ${id} ${element}`);
    }
});

const strength = ([, a, b]) => Math.hypot(a, b), labOfHex = (hex) => labOf([1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255));

test('no kind, no element, no leaf and no crystal is in a plain red, green, blue or yellow', () => {
    for (const { id } of SPECIES.filter((kind) => !kind.painted && !kind.maned)) for (const part of ['body', 'belly', 'horns', 'wing']) assert.ok(PALETTES[id]?.[part], `${id} ${part}`);
    for (const [name, palette] of [...Object.entries(PALETTES), ...Object.entries(ELEMENTS)]) {
        const tones = ['body', 'belly', 'horns', 'wing'].map((part) => labOfHex(palette[part]));
        for (const tone of tones) assert.ok(strength(tone) < 0.125, `${name} ${strength(tone).toFixed(3)}`);
        assert.ok(tones[1][0] > tones[0][0], `the belly of ${name} is paler than its back`);
    }
    for (const [name, tone] of Object.entries(TINTS)) assert.ok(strength(labOf(tone)) < 0.105, `${name} ${strength(labOf(tone)).toFixed(3)}`);
    for (const { id } of SPECIES.filter((kind) => !kind.painted && !kind.maned)) for (const part of ['body', 'shade', 'horns', 'wing']) assert.ok(strength(worn(id, null, COLOURS[id][part])) < 0.13, `${id} ${part}`);
});

test('a style alone changes the own colours a little', () => {
    const body = worn('frostling', null, COLOURS.frostling.body), soft = worn('frostling', { style: 'soft' }, COLOURS.frostling.body);
    assert.ok(Math.hypot(soft[1], soft[2]) < Math.hypot(body[1], body[2]));
    assert.ok(between(hue(soft), hue(body)) < 12);
    assert.ok(Object.keys(STYLES).length > 1);
});

test('a table that changes nothing changes nothing', () => {
    const plain = new Uint8Array(TABLE ** 3 * 4).map((_, i) => (i % 4 === 3 ? 255 : Math.round((Math.floor(Math.floor(i / 4) / TABLE ** (i % 4)) % TABLE) * 255 / (TABLE - 1))));
    const pixels = Uint8ClampedArray.from([12, 200, 99, 255, 255, 255, 255, 128, 7, 8, 9, 0]), before = [...pixels];
    recolour(pixels, plain);
    pixels.forEach((v, i) => assert.ok(Math.abs(v - before[i]) <= 1));
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { COLOURS } from '../src/data/dragonColours.js';
import { ELEMENTS, STYLES } from '../src/data/dragonElements.js';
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
    for (const { id } of SPECIES.filter((kind) => !kind.painted)) for (const part of ['body', 'shade', 'belly', 'horns', 'wing']) assert.equal(COLOURS[id]?.[part]?.length, 3, `${id} ${part}`);
});

test('without a look, or with one nobody knows, nothing changes', () => {
    for (const look of [undefined, null, {}, { element: 'cheese' }, { element: 'toString' }]) {
        assert.equal(recolours(look), false);
        assert.equal(coloursOf({ species: 'frostling', look }), null);
    }
});

test('the body takes on the hue of the element, on every species', () => {
    for (const { id } of SPECIES.filter((kind) => !kind.painted)) for (const element of ['fire', 'lightning', 'plasma']) {
        const wanted = labOf([1, 3, 5].map((at) => parseInt(ELEMENTS[element].body.slice(at, at + 2), 16) / 255));
        for (const part of ['body', 'shade']) assert.ok(between(hue(worn(id, { element }, COLOURS[id][part])), hue(wanted)) < 25, `${id} ${element} ${part}`);
    }
});

test('the shade stays darker than the body, the outline dark, white white', () => {
    for (const { id } of SPECIES.filter((kind) => !kind.painted)) for (const element of Object.keys(ELEMENTS)) {
        const { body, shade } = COLOURS[id];
        if (shade[0] < body[0] - 0.03) assert.ok(worn(id, { element }, shade)[0] < worn(id, { element }, body)[0], `${id} ${element}`);
        assert.ok(worn(id, { element }, [0.12, 0, 0])[0] < 0.3, `outline of ${id} ${element}`);
        assert.ok(worn(id, { element }, [0.995, 0, 0])[0] > 0.93, `white of ${id} ${element}`);
    }
});

test('a dark painted line is no horn, though its colour is near: it does not turn yellow', () => {
    for (const [id, line] of [['schneeflitz', [0.17, 0.005, -0.036]], ['seerosenschweif', [0.12, -0.007, -0.005]], ['echohorn', [0.16, 0.029, 0.021]]]) {
        const [light, , b] = worn(id, { element: 'lightning' }, line);
        assert.ok(light < 0.3 && b < 0.045, `${id}: ${light} ${b}`);
    }
    assert.ok(worn('schneeflitz', { element: 'lightning' }, COLOURS.schneeflitz.horns)[2] > 0.08); // the horns themselves do
});

test('a style alone changes the own colours a little', () => {
    const { body } = COLOURS.frostling, soft = worn('frostling', { style: 'soft' }, body);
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

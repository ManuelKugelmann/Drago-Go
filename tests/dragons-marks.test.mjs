import assert from 'node:assert/strict';
import { test } from 'node:test';
import { coatOf, MARKS, marksFor } from '../src/data/dragonMarks.js';
import { ELEMENTS, STYLES } from '../src/data/dragonElements.js';
import { POINTS } from '../src/data/dragonPoints.js';
import { COLOURS } from '../src/data/dragonColours.js';
import { coloursOf, labOf, markColour, rgbOf, TABLE } from '../src/dragons/painted/colours.js';
import { coatOn, marksOn } from '../src/dragons/form/tint.js';
import { isUnpainted } from '../src/dragons/form/which.js';
import { hasMarks, marksOf, placeInView, turnOf, unitOf } from '../src/dragons/painted/rig/marks.js';

test('every marking has a form the shader knows and no more places than it takes', () => {
    for (const [name, { side, back }] of Object.entries(MARKS)) {
        const made = marksOf({ marks: name }, [1, 1, 1], 0.5);
        assert.ok(made.form >= 0, name);
        for (const [places, sent] of [[side, made.side], [back, made.back]]) {
            assert.ok(places.length >= 1 && places.length <= 8, name);
            assert.equal(sent.count, places.length);
            for (const [x, y, size, turn = 0] of places) assert.ok(Math.hypot(x, y) < 1 && size > 0.05 && size < 0.4 && Math.abs(turn) <= 90, name);
        }
    }
    for (const look of [undefined, null, {}, { marks: 'toString' }, { element: 'fire' }]) assert.equal(hasMarks(look), false);
});

test('a marking finds its place in every pose of every species, and is not seen from the front', () => {
    for (const [species, points] of Object.entries(POINTS)) {
        assert.ok(unitOf(points) > 0.15 && unitOf(points) < 0.35, species);
        assert.equal(turnOf(points, 'stand'), 0);
        for (const cell of Object.keys(points)) assert.ok(Math.abs(turnOf(points, cell)) < 1.4, `${species} ${cell}`);
    }
    assert.equal(placeInView('front'), null);
    assert.ok(placeInView('back') && placeInView('halfBack'));
});

test('the table of a marked dragon keeps its colours and knows its skin from its belly, and the marking can be seen on it', () => {
    for (const species of Object.keys(COLOURS)) {
        const colours = coloursOf({ species, look: { marks: 'star' } }), at = ({ table }, lab) => { const [r, g, b] = rgbOf(lab).map((v) => Math.round(v * (TABLE - 1))), i = (r + g * TABLE + b * TABLE ** 2) * 4; return [...table.slice(i, i + 4)]; };
        const [red, green, blue, skin] = at(colours, COLOURS[species].body), without = at(coloursOf({ species }), COLOURS[species].body);
        assert.deepEqual([red, green, blue], without.slice(0, 3), species);
        assert.ok(skin > 120, `${species}: ${skin}`);
        const { colour } = markColour(species, colours), body = labOf([red, green, blue].map((v) => v / 255));
        assert.ok(Math.hypot(...labOf(colour).map((v, k) => v - body[k])) > 0.1, `${species}: its marking cannot be seen`);
    }
});

test('a coat is worn all over the form and can be seen on every skin, in every colour', () => {
    const looks = [{}, ...Object.keys(STYLES).map((style) => ({ style })), ...Object.keys(ELEMENTS).map((element) => ({ element }))];
    for (const species of Object.keys(COLOURS)) for (const marks of marksFor(species).filter((name) => MARKS[name].coat)) for (const look of looks) {
        const { kind, tone } = coatOn({ species, look: { ...look, marks } }), light = (rgb) => 0.3 * rgb[0] + 0.59 * rgb[1] + 0.11 * rgb[2];
        assert.ok(kind > 0 && tone.every((value) => value >= 0 && value <= 1) && Math.abs(Math.cbrt(light(tone)) - Math.cbrt(tone[3])) > 0.09, `${marks} on ${species} ${JSON.stringify(look)}`);
        assert.equal(marksOn({ species, look: { marks } }), null, 'nothing hangs on its thigh');
        assert.ok(isUnpainted({ species, look: { marks } }), 'no painting shows that');
    }
    assert.deepEqual([coatOn({ species: 'frostling', look: { marks: 'star' } }).kind, coatOn({ species: 'frostling' }).kind], [0, 0]);
    assert.ok(Object.keys(COLOURS).every((species) => !marksFor(species).some((name) => ['dapples', 'stripes', 'rosettes'].includes(name))) && coatOf({ marks: 'stripes' }) === undefined);
});

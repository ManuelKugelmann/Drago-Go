import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MARKS } from '../src/data/dragonMarks.js';
import { POINTS } from '../src/data/dragonPoints.js';
import { COLOURS } from '../src/data/dragonColours.js';
import { coloursOf, labOf, markColour, rgbOf, TABLE } from '../src/dragons/painted/colours.js';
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

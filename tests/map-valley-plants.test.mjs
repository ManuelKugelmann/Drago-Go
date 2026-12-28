import test from 'node:test';
import assert from 'node:assert/strict';
import { VALLEY_HIGH, VALLEY_PLANTS } from '../src/data/valleyPlants.js';
import { HOLLOW } from '../src/data/hollowWorld.js';
import { offset } from '../src/map/geo.js';
import { strewnTrees, valleyPlants } from '../src/map/three/plants.js';
import { CELLS, FILES, SHEET_SIDE } from '../src/map/three/sheet-cells.js';
import { createFrame } from '../src/map/tiles/frame.js';
import { TEST_START } from '../src/map/location.js';

const middleOf = (lives) => { const { x, y } = HOLLOW.valleys.find((one) => one.lives === lives); return offset(offset(HOLLOW.middle, y, 0), x, 90); };
const on = (kind) => () => [{ layer: 'landcover', class: kind }];
const planted = (place, kind, how = valleyPlants) => how(place, 300, createFrame(place), on(kind));
const nameOf = (cell) => Object.keys(CELLS).find((name) => CELLS[name] === cell);

test('every plant has a cell of its own on the sheet, a file and a height', () => {
    assert.equal(new Set(Object.values(CELLS)).size, Object.keys(CELLS).length);
    assert.ok(Math.max(...Object.values(CELLS)) < SHEET_SIDE ** 2);
    for (const [lives, { trees, grounds }] of Object.entries(VALLEY_PLANTS)) {
        assert.ok(HOLLOW.valleys.some((one) => one.lives === lives), lives);
        for (const name of trees) assert.ok(CELLS[name] <= CELLS.apple, name);
        for (const row of Object.values(grounds)) for (const [name, share] of Object.entries(row)) assert.ok(CELLS[name] && FILES[name] && VALLEY_HIGH[name] && share > 0 && share < 1, `${lives} ${name}`);
    }
});

test('in each valley other plants stand, the same ones every time, and none of them outside', () => {
    for (const [lives, { grounds }] of Object.entries(VALLEY_PLANTS)) for (const [kind, row] of Object.entries(grounds)) {
        const plants = planted(middleOf(lives), kind), names = new Set(plants.map((one) => nameOf(one[3])));
        for (const name of names) assert.ok(name in row, `${lives} ${kind}: ${name}`);
        assert.ok(plants.length > 2 && plants.length < 900, `${lives} ${kind}: ${plants.length}`);
        assert.deepEqual(planted(middleOf(lives), kind), plants);
        for (const [, , high, cell] of plants) { const [low, most] = VALLEY_HIGH[nameOf(cell)]; assert.ok(high >= low && high <= most); }
    }
    assert.deepEqual(planted(TEST_START, 'wood'), []);
    assert.deepEqual(planted(middleOf('ice'), 'sand'), []);
});

test('a wood is made of the trees of its valley, and in the desert of palms', () => {
    const kindsIn = (lives) => new Set(planted(middleOf(lives), 'wood', strewnTrees).map((one) => nameOf(one[3])));
    assert.deepEqual([...kindsIn('ice')].sort(), ['fir', 'spruce']);
    assert.equal(kindsIn('desert').size, 0);
    assert.ok(planted(middleOf('desert'), 'wood').some((one) => one[3] === CELLS.palm));
    assert.ok(planted(TEST_START, 'wood', strewnTrees).length > 50);
});

test('what is found in a valley lies in a clearing, and one looks over the trees around it', () => {
    const place = middleOf('forest'), frame = createFrame(place);
    for (const how of [strewnTrees, valleyPlants]) {
        const wild = how(place, 300, frame, on('wood')), [x, y] = wild[Math.floor(wild.length / 2)], find = { layer: 'poi', class: 'find', parts: [[x, y]] };
        const left = how(place, 300, frame, on('wood'), (layer) => (layer === 'poi' ? [find, { layer: 'poi', class: 'park', parts: [[0, 0]] }] : []));
        assert.ok(left.length < wild.length && left.length > wild.length * 0.9);
        for (const [u, v, high] of left) { const far = Math.hypot(u - x, v - y); assert.ok(far > 10 && high < far / 2, `${high} m high, ${far} m away`); }
    }
});

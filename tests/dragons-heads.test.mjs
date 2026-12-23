import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { BARE } from '../src/data/dragonBare.js';
import { GROWN, MISSING, SOCKETS } from '../src/data/dragonHeads.js';
import { QUARTER_HEADS } from '../src/data/dragonQuarterHeads.js';
import { SKULLS } from '../src/data/dragonSkulls.js';
import { HORNS } from '../src/data/dragonWears.js';
import { baseFor, grownFor, headOf, lineThrough } from '../src/dragons/painted/heads/place.js';
import { spineOf } from '../src/dragons/painted/heads/horn.js';

const STONES = ['kieselkopf', 'kaktuskralle'];
const PICTURES = ['stand', 'sit', 'sleep', 'hungry', 'front', 'halfBack', 'back'];

test('the line of a skull goes through its ends in even steps', () => {
    const line = lineThrough([[10, 0], [6, -5], [0, -6], [-9, 0]]), steps = line.slice(1).map(([x, y], i) => Math.hypot(x - line[i][0], y - line[i][1]));
    line[0].forEach((v, k) => assert.ok(Math.abs(v - [10, 0][k]) < 1e-9));
    line.at(-1).forEach((v, k) => assert.ok(Math.abs(v - [-9, 0][k]) < 1e-6));
    assert.ok(Math.max(...steps) < 1.15 * Math.min(...steps));
});

test('out of the crown is up, and deeper is further inside', () => {
    for (const species of Object.keys(SKULLS)) for (const picture of PICTURES) {
        const head = headOf(species, picture), { at, out } = head.spot(0.5), inside = head.spot(0.5, 0.2).at;
        assert.ok(Math.abs(out - 90) < 45, `${species} ${picture}: ${out}`);
        assert.ok(inside[1] > at[1], `${species} ${picture}`);
    }
});

test('a head with a mane has fewer sockets, but horns fit everywhere, except where stones or a flower are', () => {
    for (const species of Object.keys(MISSING)) assert.ok(SKULLS[species], species);
    for (const species of Object.keys(SKULLS)) for (const name of ['big', 'slate', 'antlers']) assert.equal(grownFor(species).includes(name), !STONES.includes(species), `${species} ${name}`);
    for (const species of STONES) assert.deepEqual([grownFor(species), headOf(species, 'stand').sockets, baseFor(species)], [[], {}, 'buds'], species);
    assert.equal(headOf('funkenfloh', 'back').sockets.cap, undefined);
    assert.ok(SOCKETS.back.cap && headOf('blattwedel', 'back').sockets.cap);
    assert.deepEqual(grownFor('nobody'), []);
});

test('a head without a line has no sockets', () => {
    assert.equal(headOf('nobody', 'stand'), null);
    assert.equal(headOf(Object.keys(SKULLS)[0], 'nothing'), null);
});

test('every head with a line has it in all pictures, and can take its painted horns off in every painting', () => {
    assert.deepEqual(Object.keys(BARE).sort(), Object.keys(SKULLS).sort());
    for (const [species, lines] of Object.entries(SKULLS)) {
        assert.deepEqual(Object.keys(lines).sort(), [...PICTURES].sort(), species);
        assert.deepEqual(BARE[species].map(([into]) => into).sort(), ['cells', 'cells', 'cells', 'cells', 'cells', 'rig', 'turns', 'turns', 'turns', 'turns'], species);
        assert.ok(existsSync(new URL(`../public/art/dragons/bare/${species}.webp`, import.meta.url)), species);
    }
});

test('all that grows finds its socket in every view', () => {
    const needs = { pair: ['near', 'far'], one: ['brow'], shield: ['shield'], cap: ['cap'], fringe: ['fringe'] };
    for (const [name, grown] of Object.entries(GROWN)) for (const part of Object.keys(needs)) if (grown[part]) for (const [view, sockets] of Object.entries(SOCKETS)) for (const socket of needs[part]) assert.ok(sockets[socket], `${name} ${view} ${socket}`);
    for (const name of Object.keys(HORNS)) assert.ok(GROWN[name], `${name} is kept with dragons, it has to grow too`);
});

test('a horn gets thinner to its tip and is as long as it says', () => {
    const spine = spineOf({ at: [0, 0], turn: 90, long: 10, wide: 4 });
    assert.ok(Math.abs(spine.at(-1).y + 10) < 0.5 && Math.abs(spine.at(-1).x) < 1e-9);
    assert.ok(spine.at(-1).half < 0.01 && spine[0].half === 2);
});

test('where horns can grow they also grow on the head that looks at the child half from the side', () => {
    for (const [species, { line }] of Object.entries(QUARTER_HEADS)) {
        assert.equal(Boolean(line), Boolean(SKULLS[species]), species);
        if (!line) continue;
        const { wide, spot, sockets } = headOf(species, 'quarter');
        assert.ok(wide > 100 && wide < 330, species);
        assert.deepEqual(Object.keys(sockets).sort(), Object.keys(headOf(species, 'stand').sockets).sort(), species);
        for (const { along, deep } of Object.values(sockets).filter((one) => 'along' in one)) assert.ok(spot(along, deep).at.every((at) => at > 0 && at < 448), species);
    }
});

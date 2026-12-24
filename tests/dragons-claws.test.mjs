// Other claws than the painted ones: longer, webbed feet, hooves.
import test from 'node:test';
import assert from 'node:assert/strict';
import { CLAW_COLOURS, CLAW_PLACES } from '../src/data/dragonClawPlaces.js';
import { CLAWS } from '../src/data/dragonClaws.js';
import { clawsFor, clawsOf, netOnFeet, TILES } from '../src/dragons/painted/claws/place.js';

const PICTURES = ['stand', 'sit', 'sleep', 'hungry', 'front'];
const every = Object.entries(CLAW_PLACES).flatMap(([species, pictures]) => Object.entries(pictures).map(([picture, feet]) => ({ species, picture, feet })));

test('every claw lies low in its picture, points down or to a side and has the size of a claw', () => {
    for (const { species, picture, feet } of every) {
        assert.ok(PICTURES.includes(picture) && feet.length <= 2 && feet.every((foot) => foot.length && foot.length <= TILES.across), `${species} ${picture}`);
        for (const [rootX, rootY, tipX, tipY, wide] of feet.flat()) {
            const long = Math.hypot(tipX - rootX, tipY - rootY);
            assert.ok(rootY > 0.7 && tipY < 1 && tipY - rootY > -0.2 * long && long > 0.018 && long < 0.065 && wide > 0.01 && wide < 0.05, `${species} ${picture} ${rootX}`);
        }
    }
});

test('both feet of a standing dragon have them, from the side and from the front, and their colour is known', () => {
    for (const [species, { stand, front }] of Object.entries(CLAW_PLACES)) assert.ok(stand.length === 2 && front.length === 2 && CLAW_COLOURS[species].length === 3, species);
});

test('only the kinds whose claws are known can have others', () => {
    assert.deepEqual(clawsFor('wellenwusel'), Object.keys(CLAWS));
    assert.deepEqual(clawsFor('kieselkopf'), []);
    assert.equal(clawsOf({ species: 'wellenwusel', look: { claws: 'webbed' } }), 'webbed');
    for (const look of [undefined, {}, { claws: 'none' }]) assert.equal(clawsOf({ species: 'wellenwusel', look }), null);
});

test('their nets stay near the feet, hold on to the claws and use only their own drawings', () => {
    for (const { species, picture, feet } of every) for (const name of Object.keys(CLAWS)) {
        const { points, uv, triangles, roots } = netOnFeet(species, name, picture), claws = feet.flat();
        assert.ok(points.length === roots.length && points.length * 2 === uv.length && Math.max(...triangles) === points.length - 1, species);
        for (const [i, [x, y]] of points.entries()) {
            assert.ok(Math.min(...claws.map(([rootX, rootY]) => Math.hypot(x - rootX, y - rootY))) < 0.1, `${name} ${species} ${picture}`);
            assert.ok(claws.some(([rootX, rootY]) => rootX === roots[i][0] && rootY === roots[i][1]));
        }
        assert.ok(uv.every((v) => v >= 0 && v <= 1));
    }
    assert.equal(netOnFeet('wellenwusel', 'webbed', 'back'), null);
});

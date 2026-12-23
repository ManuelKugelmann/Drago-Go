import test from 'node:test';
import assert from 'node:assert/strict';
import { FINS, NO_CHEEKS } from '../src/data/dragonFins.js';
import { SKULLS } from '../src/data/dragonSkulls.js';
import { headOf } from '../src/dragons/painted/heads/place.js';
import { cheeksAt, finsFor, finsOf } from '../src/dragons/painted/fins/place.js';

const SIDE = ['stand'], TURNED = ['front', 'halfBack', 'back'], kinds = Object.keys(SKULLS).filter((species) => !NO_CHEEKS.includes(species));

test('kinds painted with large ears, rays or spikes at the cheeks have no fins there', () => {
    for (const species of Object.keys(SKULLS)) assert.deepEqual(finsFor(species), NO_CHEEKS.includes(species) ? [] : Object.keys(FINS), species);
    assert.equal(finsOf({ species: 'frostling', look: { fins: 'cheek' } }), 'cheek');
    for (const dragon of [{ species: 'frostling', look: null }, { species: 'frostling', look: { fins: 'none' } }, { species: 'plitschling', look: { fins: 'cheek' } }, { species: 'unknown', look: { fins: 'cheek' } }]) assert.equal(finsOf(dragon), null);
});

test('from the side there is one fin and it points away from the face, seen from the front or from behind one on each side', () => {
    for (const species of kinds) {
        for (const picture of SIDE) {
            const { behind, fins } = cheeksAt(headOf(species, picture), picture);
            assert.equal(behind, false);
            assert.equal(fins.length, 1);
            assert.ok(fins[0].rays.every(({ root, tip }) => tip[0] < root[0]), `${species}: dragons are painted looking to the right`);
        }
        for (const picture of TURNED) {
            const head = headOf(species, picture), { behind, fins } = cheeksAt(head, picture), middle = (head.line[0][0] + head.line.at(-1)[0]) / 2;
            assert.equal(behind, true);
            assert.equal(fins.length, 2);
            for (const { rays } of fins) for (const { root, tip } of rays) assert.ok(Math.abs(tip[0] - middle) > Math.abs(root[0] - middle), `${species} ${picture}`);
        }
    }
});

test('the rays of a fin go down in turn, on both sides', () => {
    for (const species of kinds) for (const picture of [...SIDE, ...TURNED]) for (const { rays } of cheeksAt(headOf(species, picture), picture).fins) {
        for (let k = 1; k < rays.length; k++) assert.ok(rays[k].root[1] > rays[k - 1].root[1] && rays[k].tip[1] > rays[k - 1].tip[1], `${species} ${picture}`);
    }
});

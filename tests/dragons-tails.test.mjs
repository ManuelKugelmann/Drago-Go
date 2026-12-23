import test from 'node:test';
import assert from 'node:assert/strict';
import { TAIL_ENDS } from '../src/data/dragonTailEnds.js';
import { TAIL_TIPS } from '../src/data/dragonTailTips.js';
import { BOXES } from '../src/data/dragonArt.js';
import { netOnTail, tipOf, tipsFor } from '../src/dragons/painted/tails/place.js';

const PICTURES = ['stand', 'sit', 'sleep', 'hungry', 'halfBack', 'back'];
const KEEP = ['blattwedel', 'farnfluegel', 'flackerschweif', 'moosruecken', 'schneeflitz', 'seerosenschweif'];

test('every kind can have another end of its tail, but those that were painted with one of their own', () => {
    for (const species of Object.keys(BOXES)) assert.deepEqual(tipsFor(species), KEEP.includes(species) ? [] : Object.keys(TAIL_TIPS), species);
    assert.equal(tipOf({ species: 'frostling', look: { tail: 'fan' } }), 'fan');
    for (const dragon of [{ species: 'frostling' }, { species: 'frostling', look: null }, { species: 'frostling', look: { tail: 'nothing' } }, { species: 'blattwedel', look: { tail: 'fan' } }]) assert.equal(tipOf(dragon), null);
});

test('a tip is there in every pose, so a child knows its dragon asleep, too', () => {
    for (const species of Object.keys(TAIL_ENDS)) for (const picture of PICTURES) for (const name of Object.keys(TAIL_TIPS)) {
        const { points, uv, triangles } = netOnTail(species, name, picture);
        assert.equal(uv.length, points.length * 2);
        assert.ok(triangles.every((i) => i < points.length));
        assert.ok(points.flat().every((at) => at > -0.16 && at < 1.12), `${species} ${name} ${picture}`);
    }
    assert.equal(netOnTail('frostling', 'fan', 'front'), null);
    assert.equal(netOnTail('blattwedel', 'fan', 'stand'), null);
});

test('it covers the painted end, whatever the pose', () => {
    for (const [species, ends] of Object.entries(TAIL_ENDS)) for (const picture of PICTURES) for (const name of Object.keys(TAIL_TIPS)) {
        const { points } = netOnTail(species, name, picture), [, , x, y] = ends[picture], [a, b, , d] = [points[0], points[4], points[24], points[20]];
        const inside = (from, to) => { const side = [to[0] - from[0], to[1] - from[1]], share = ((x - from[0]) * side[0] + (y - from[1]) * side[1]) / (side[0] ** 2 + side[1] ** 2); return share > 0 && share < 1; };
        assert.ok(inside(a, b) && inside(a, d), `${species} ${name} ${picture}`);
    }
});

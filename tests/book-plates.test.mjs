// The dragons in the "Drachenbuch" are still pictures, each in the middle of something (src/data/bookPlates.js, src/book/plates.js, src/dragons/painted/plate.js).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { plateFor } from '../src/book/plates.js';
import { BOOK_LANDS } from '../src/data/bookLands.js';
import { DRAWN_AS, PLATES } from '../src/data/bookPlates.js';
import { IDLES } from '../src/data/dragonIdles.js';
import { FOUR_POSTURES, POSTURES, SITTING_POSTURES } from '../src/data/dragonPostures.js';
import { plateFrame } from '../src/dragons/painted/plate.js';

const LIVES = Object.values(BOOK_LANDS).flatMap(({ lives }) => lives), FOUR = { gait: 'four' };

test('every dragon of the book has something to do on both of its pages, and not the same', () => {
    assert.deepEqual(Object.keys(DRAWN_AS).sort(), LIVES.map(({ id }) => id).sort());
    for (const [species, [land, own, side]] of Object.entries(DRAWN_AS)) assert.ok(PLATES[land] && PLATES[own] && land !== own && [undefined, 'left'].includes(side), species);
});

test('what it does can be done by who stands, sits or goes on four legs', () => {
    for (const { id, does } of LIVES) for (const look of [undefined, FOUR]) for (const [page, at] of [[does, 0], [null, 0]]) {
        const { posture, small, flies } = plateFor({ species: id, look }, page, at), rows = page === 'sit' ? SITTING_POSTURES : look ? FOUR_POSTURES : POSTURES;
        if (posture) assert.ok(rows[posture], `${id} ${posture}`);
        if (small) assert.ok(IDLES[small] && (page !== 'sit' || IDLES[small].sits), `${id} ${small}`);
        assert.equal(Boolean(flies), page === 'fly');
        if (page === 'lie') assert.ok(!posture && !small, id);
    }
});

test('on one page no two do the same', () => {
    for (const [land, { lives }] of Object.entries(BOOK_LANDS)) {
        const plates = lives.map(({ id, does }, at) => plateFor({ species: id }, does, at)), busy = plates.filter((plate) => plate !== PLATES.lies);
        assert.ok(new Set(busy).size === busy.length || lives.filter(({ does }) => does === 'fly').length > 2, land);
    }
});

test('the picture shows that moment, to the side it is to look, with open eyes unless it sleeps', () => {
    for (const plate of Object.values(PLATES)) for (const facing of ['right', 'left']) {
        const frame = plateFrame({ mood: 'happy', facing, plate }, false), { heading, flip } = frame;
        assert.equal(flip, facing === 'left' ? -1 : 1);
        if (heading !== undefined) assert.ok(Math.cos(heading) * flip > 0.2, `${JSON.stringify(plate)} ${facing}`);
        assert.ok(frame.lid < 0.5);
        if (plate.posture) assert.equal(frame.posture.name, plate.posture);
        if (plate.small) assert.deepEqual([frame.small.name, frame.small.at], [plate.small, plate.at]);
    }
    assert.equal(plateFrame({ mood: 'sleepy', pose: 'lie', plate: PLATES.lies }, false).cell, 'sleep');
});

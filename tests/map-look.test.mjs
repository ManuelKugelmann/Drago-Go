// Where the map looks by itself: behind the child that walks, and wherever the phone points.
import test from 'node:test';
import assert from 'node:assert/strict';
import { FINGER_SECONDS, between, createLook, ease, phoneLook } from '../src/map/look.js';

const near = (a, b, by = 0.5) => assert.ok(Math.abs(between(b, a)) <= by, `${a} is not ${b}`);

test('phone: flat on the hand its upper edge points, upright its back does, slantwise both', () => {
    for (const beta of [0, 45, 90]) {
        near(phoneLook({ alpha: 0, beta, gamma: 0 }).bearing, 0);
        near(phoneLook({ alpha: 90, beta, gamma: 0 }).bearing, 270); // alpha counts against the clock
        near(phoneLook({ alpha: 200, beta, gamma: 0 }).bearing, 160);
        near(phoneLook({ alpha: 200, beta, gamma: 0 }).pitch, beta);
    }
    // turned on its side (to the left) the page is turned, too: flat on the hand its right edge points ahead
    near(phoneLook({ alpha: 0, beta: 0, gamma: 0 }, 90).bearing, 90);
    near(phoneLook({ alpha: 0, beta: 0, gamma: 0 }, 270).bearing, 270);
});

test('look: the eye turns to where the child walks, not where a fix trembles or jumps', () => {
    const look = createLook(87);
    look.at(0, 0);
    look.at(3, 3); look.at(-2, 1);
    assert.equal(look.wants(0).bearing, null);
    look.at(12, 0);
    near(look.wants(0).bearing, 90);
    look.at(900, 900, true);
    near(look.wants(0).bearing, 90);
    look.at(900, 880);
    near(look.wants(0).bearing, 180);
    look.toward(800, 880);
    near(look.wants(0).bearing, 270); // something is to be seen in the west
    look.at(900, 860);
    near(look.wants(0).bearing, 180);
    assert.equal(look.wants(0).pitch, null, 'the slant stays as the child set it');
});

test('look: a finger goes first for a while; then the phone, held flat or upright', () => {
    const look = createLook(87);
    look.phone({ bearing: 40, pitch: 45 });
    look.finger(100);
    assert.deepEqual(look.wants(100 + FINGER_SECONDS - 1), { bearing: null, pitch: null });
    assert.deepEqual(look.wants(100 + FINGER_SECONDS), { bearing: 40, pitch: 67 });
    look.phone({ bearing: 40, pitch: 0 });
    assert.ok(look.wants(200).pitch >= 35, 'never straight down on a phone that lies on a table');
    look.phone({ bearing: 40, pitch: 100 });
    assert.equal(look.wants(200).pitch, 87);
});

test('look: it turns softly by the short way and rests when the hand only trembles', () => {
    assert.equal(ease(0.3, 1), 0);
    let bearing = 350;
    for (let i = 0; i < 60; i++) bearing += ease(between(bearing, 20), 1 / 30);
    near(bearing, 20, 1);
    assert.ok(bearing > 370, 'by the short way');
});

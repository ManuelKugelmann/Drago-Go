// The place of the child and the way the map looks keep still although the sensors tremble, and follow at once when it goes on.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { distanceMeters, offset } from '../src/map/geo.js';
import { between, ease } from '../src/map/look.js';
import { createCalm, createRest, createSteadyPlace, follow } from '../src/map/steady.js';
import { seeded } from '../src/dragons/random.js';

const HOME = { lat: 10, lon: 20 };
/** The errors of fixes hang together: each one is a good part of the one before. */
function trembling(random, metres) {
    let x = 0, y = 0;
    const normal = () => Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random());
    return (place) => { x = 0.8 * x + 0.6 * metres * normal(); y = 0.8 * y + 0.6 * metres * normal(); return offset(offset(place, x, 90), y, 0); };
}

test('who stands stays where it is, however the fixes tremble, whether the device tells a speed or not', () => {
    for (const speed of [0, null]) for (let run = 1; run < 12; run++) {
        const steady = createSteadyPlace(), shake = trembling(seeded(run), 5);
        let shown = steady({ ...HOME, accuracy: 10 }, 0), way = 0, raw = 0, before = HOME;
        for (let s = 1; s < 300; s++) {
            const fix = shake(HOME), next = steady({ ...fix, accuracy: 10, speed }, s * 1000);
            raw += distanceMeters(before, fix);
            before = fix;
            if (next) { way += distanceMeters(shown, next); shown = next; }
        }
        assert.ok(way < raw * (speed === 0 ? 0.03 : 0.12), `run ${run}, speed ${speed}: ${Math.round(way)} of ${Math.round(raw)} m`);
        assert.ok(distanceMeters(HOME, shown) < 9);
    }
});

test('who walks is followed closely and without jerks', () => {
    for (const told of [true, false]) {
        const steady = createSteadyPlace(), shake = trembling(seeded(5), 4), paces = [];
        let shown = steady({ ...HOME, accuracy: 8 }, 0), true_ = HOME, worst = 0, last = null;
        for (let s = 1; s < 200; s++) {
            true_ = offset(true_, 1.3, 60);
            const next = steady({ ...shake(true_), accuracy: 8, ...(told && { speed: 1.3, heading: 60 }) }, s * 1000);
            if (next) { if (last) paces.push(distanceMeters(last, next)); last = shown = next; }
            if (s > 20) worst = Math.max(worst, distanceMeters(true_, shown));
        }
        assert.ok(worst < (told ? 7 : 16), `${told}: ${worst}`);
        if (told) assert.ok(Math.max(...paces) < 4, String(Math.max(...paces)));
    }
});

test('who walks although the device says it stands is followed all the same', () => {
    const steady = createSteadyPlace(), shake = trembling(seeded(9), 4);
    let shown = steady({ ...HOME, accuracy: 8 }, 0), really = HOME, worst = 0;
    for (let s = 1; s < 120; s++) { really = offset(really, 1.3, 200); shown = steady({ ...shake(really), accuracy: 8, speed: 0 }, s * 1000) ?? shown; worst = Math.max(worst, distanceMeters(really, shown)); }
    assert.ok(worst < 26, String(worst));
});

test('one wild fix is not believed, three of them are', () => {
    const steady = createSteadyPlace(), wild = offset(HOME, 400, 10);
    steady({ ...HOME, accuracy: 8 }, 0);
    assert.equal(steady({ ...wild, accuracy: 8, speed: 0 }, 1000), null);
    assert.equal(steady({ ...HOME, accuracy: 8, speed: 0 }, 2000), null);
    assert.equal(steady({ ...wild, accuracy: 8, speed: 0 }, 3000), null);
    assert.equal(steady({ ...wild, accuracy: 8, speed: 0 }, 4000), null);
    assert.ok(distanceMeters(steady({ ...wild, accuracy: 8, speed: 0 }, 5000), wild) < 1);
});

test('the view rests while the compass trembles, and turns along when the phone is turned', () => {
    const random = seeded(3), calm = createCalm({ calm: 0.25, quick: 0.015, apart: between }), rest = createRest(ease, 5);
    let view = 0, turned = 0, wants = 0;
    for (let i = 1; i < 1200; i++) { wants = calm(355 + 14 * (random() - 0.5), i * 50); const step = rest(between(view, wants), 0.05); view += step; if (i > 100) turned += Math.abs(step); }
    assert.ok(turned < 3, `turned ${turned}`);
    for (let i = 1200; i < 1240; i++) { wants = calm(355 + 90 * Math.min(1, (i - 1199) / 20) + 14 * (random() - 0.5), i * 50); view += rest(between(view, wants), 0.05); }
    assert.ok(Math.abs(between(view, 85)) < 15, String(view));
});

test('the child glides after its place: no jerk, never beyond it, there after a moment', () => {
    let at = { x: 0, y: 0, vx: 0, vy: 0 }, fastest = 0, jerk = 0;
    for (let i = 0; i < 800; i++) {
        const target = [Math.min(8, Math.floor(i / 60)) * 1.4, 0], next = follow(at, target, 0.9, 1 / 60);
        jerk = Math.max(jerk, Math.abs(next.vx - at.vx));
        fastest = Math.max(fastest, next.vx);
        assert.ok(next.x <= target[0] + 0.15 && next.x >= at.x - 0.02);
        at = next;
    }
    assert.ok(Math.abs(at.x - 11.2) < 0.01 && fastest < 2.2 && jerk < 0.2, `${at.x} ${fastest} ${jerk}`);
});

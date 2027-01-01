// Nothing floats: what stands in a scene stands on the ground that is painted there.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { PLACES, STAGE } from '../src/data/meetings.js';
import { SCENES, paintingsNamed } from '../src/data/scenes.js';
import { wayRound } from '../src/encounter/room.js';
import { hangRelief, reliefMesh, unpackLayer } from '../src/scene3d/relief.js';
import { groundUnder, reachOn } from '../src/scene3d/under.js';
import { GROWN, WINDOWS, stand } from './meeting-rooms.mjs';

const flat = (y, [left, right, far, near]) => [left, y, far, right, y, far, left, y, near, right, y, far, right, y, near, left, y, near];
const AREA = { left: -4, right: 4, near: 2, far: -6 };

test('the ground under a point: level, sloping, and none where a wall or a pit is', () => {
    const level = groundUnder(flat(0.3, [-4, 4, -6, 2]), AREA);
    for (const [x, z] of [[0, 0], [-3.9, -5.9], [2.13, 1.07]]) assert.ok(Math.abs(level.heightAt(x, z) - 0.3) < 1e-6);
    // a slope that rises towards the back: 0 at z = 2, 0.8 at z = -6
    const slope = groundUnder([-4, 0.8, -6, 4, 0.8, -6, -4, 0, 2, 4, 0.8, -6, 4, 0, 2, -4, 0, 2], AREA);
    for (const z of [1.5, 0, -2.2, -5.5]) assert.ok(Math.abs(slope.heightAt(0.4, z) - (2 - z) * 0.1) < 1e-3, `at ${z}: ${slope.heightAt(0.4, z)}`);
    // a wall across the place at z = -3 (upright: nothing stands on it), level ground before it, none behind
    const walled = groundUnder([...flat(0, [-4, 4, -3, 2]), -4, 0, -3, 4, 0, -3, -4, 5, -3.01, 4, 0, -3, 4, 5, -3.01, -4, 5, -3.01], AREA);
    assert.ok(Math.abs(walled.heightAt(0, -1)) < 1e-6);
    assert.equal(walled.heightAt(0, -4.5), null);
    assert.deepEqual(reachOn(walled, [0, 0, 0], [0, 0, -6]).map((value) => Math.round(value * 4) / 4), [0, 0, -3], 'it goes as far as the wall');
    assert.deepEqual(reachOn(level, [0, 0, 0], [1, 0, -5]), [1, 0, -5], 'all the way where the ground goes on');
    // a pit too deep to stand in is no ground; the higher of two grounds counts
    assert.equal(groundUnder(flat(-3, [-4, 4, -6, 2]), AREA).heightAt(0, 0), null);
    assert.ok(Math.abs(groundUnder([...flat(0, [-4, 4, -6, 2]), ...flat(0.5, [-1, 1, -1, 1])], AREA).heightAt(0, 0) - 0.5) < 1e-6);
});

// The paintings of the meeting places as the stage hangs them (TALLEST, BELOW of encounter/backdrop.js; GROUND, LEVEL of
// encounter/stage.js), at their least size and at their largest.
const TALLEST = 6.6, BELOW = 0.2, GROUND = { left: -8, right: 8, near: 4, far: -13 }, LEVEL = 0.15;
// largest: as large as it ever hangs to cover a wide window (encounter/cover.js), instead of its least size
function groundOf(name, largest = false) {
    const raw = JSON.parse(readFileSync(new URL(`../public/art/deep/${name}.json`, import.meta.url), 'utf8')), numbers = { ...raw, aspect: raw.columns / raw.rows };
    const hang = (least) => hangRelief(numbers, { eye: STAGE.eye, top: STAGE.tallest, bottom: STAGE.lowest, aspect: numbers.aspect, least }), least = hang(TALLEST);
    const hung = largest ? hang(least.high * least.low) : least;
    return groundUnder(reliefMesh(numbers, unpackLayer(numbers.behind), hung, STAGE.eye, { sides: 0, below: BELOW }).positions, GROUND);
}

// These are hung level: their painted ground does not lie in the plane where the dragon meets the child, so there it still floats.
// A painting that is cut anew (scripts/cut-places.py) may leave this list; none may join it.
const TILTED = [];
// the paintings of a place and the windows they are seen in: one that is alone in every window
const seenIn = (id) => (SCENES[id].wide?.alone ? Object.values(WINDOWS).map((window) => [`${id}-wide`, window]) : paintingsNamed(id).map((name) => [name, name === id ? WINDOWS.phone : WINDOWS.wide]));
const STEP = 0.1, RISE = 0.2; // how fine a way is walked, and how much the ground may rise or fall in one such step: more is a ledge

test('in every meeting place the dragon has ground under its feet on all its ways, and no ledge in them', () => {
    let walked = 0;
    for (const id of Object.keys(PLACES)) for (const [name, window] of seenIn(id)) for (const largest of [false, true]) {
        if (!existsSync(new URL(`../public/art/deep/${name}.json`, import.meta.url))) continue; // no painting with depth: its floor is level
        const ground = groundOf(name, largest);
        if (Math.abs(ground.heightAt(0, 0) ?? 1) > LEVEL) { assert.ok(TILTED.includes(name), `${name}: its painted ground lies ${ground.heightAt(0, 0)?.toFixed(2)} from where the dragon meets the child`); continue; }
        const front = [0, 0, 0], far = reachOn(ground, front, STAGE.far);
        assert.ok(far[2] < -4, `${name}: it can run off only to ${far[2].toFixed(1)}`);
        const { around, hiding, things, spots } = stand(id, window, true);
        // every thing that stands there stands on ground
        things.forEach((thing, n) => { if (spots[n] && thing.role !== 'edge') assert.ok(ground.heightAt(spots[n].x, spots[n].z) !== null, `${name}: ${thing.art} at ${spots[n].x.toFixed(1)}, ${spots[n].z.toFixed(1)} has no ground under it`); });
        // the ways it goes (encounter/roam.js): out of the back and out of a hide to the child, off to the back and into a hide, between the hides
        const ways = [[far, front], [front, far], ...hiding.flatMap((spot) => [[front, spot], [spot, front], [far, spot]]), [hiding[0], hiding[1]], [hiding[1], hiding[0]]];
        for (const [from, to] of ways) {
            const way = wayRound(from, to, around, GROWN), steps = Math.max(2, Math.ceil(way.slice(1).reduce((sum, spot, n) => sum + Math.hypot(spot[0] - way[n][0], spot[2] - way[n][2]), 0) / STEP));
            let before = ground.heightAt(from[0], from[2]);
            for (let n = 0; n <= steps; n++) {
                const piece = Math.min(way.length - 2, Math.floor((n / steps) * (way.length - 1))), share = (n / steps) * (way.length - 1) - piece;
                const x = way[piece][0] + (way[piece + 1][0] - way[piece][0]) * share, z = way[piece][2] + (way[piece + 1][2] - way[piece][2]) * share, here = ground.heightAt(x, z);
                assert.ok(here !== null, `${name}: no ground at ${x.toFixed(2)}, ${z.toFixed(2)}`);
                assert.ok(Math.abs(here - before) < RISE, `${name}: a ledge of ${(here - before).toFixed(2)} at ${x.toFixed(2)}, ${z.toFixed(2)}`);
                before = here;
            }
            walked++;
        }
    }
    assert.ok(walked > 160, `only ${walked} ways were walked`);
});

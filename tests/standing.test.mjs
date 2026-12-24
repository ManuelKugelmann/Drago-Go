// Nothing floats: what stands in a scene stands on the ground that is painted there.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PLACES, STAGE } from '../src/data/meetings.js';
import { hangRelief, reliefMesh, unpackLayer } from '../src/scene3d/relief.js';
import { groundUnder, reachOn } from '../src/scene3d/under.js';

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

// the paintings of the meeting places as the stage hangs them (encounter/backdrop.js, encounter/stage.js)
const TALLEST = 6.6, GROUND = { left: -8, right: 8, near: 4, far: -13 }, LEVEL = 0.15;
function groundOf(name) {
    const raw = JSON.parse(readFileSync(new URL(`../public/art/deep/${name}.json`, import.meta.url), 'utf8')), numbers = { ...raw, aspect: raw.columns / raw.rows };
    const hung = hangRelief(numbers, { eye: STAGE.eye, top: STAGE.tallest, bottom: STAGE.lowest, aspect: numbers.aspect, least: TALLEST });
    return groundUnder(reliefMesh(numbers, unpackLayer(numbers.behind), hung, STAGE.eye, { sides: 0.25, below: 0.2 }).positions, GROUND);
}

test('in every meeting place the dragon has ground under its feet wherever it goes, and the ground has no step in it', () => {
    const paintings = Object.entries(PLACES).flatMap(([id, place]) => (place.wide ? [id, `${id}-wide`] : [id])), tilted = [];
    for (const name of paintings) {
        let ground;
        try { ground = groundOf(name); } catch { continue; } // a place without a painting of its own depth: its floor is level
        if (Math.abs(ground.heightAt(0, 0) ?? 1) > LEVEL) { tilted.push(name); continue; }
        const place = PLACES[name.replace('-wide', '')], far = reachOn(ground, [0, 0, 0], STAGE.far);
        assert.ok(far[2] < -4, `${name}: it can run off only to ${far[2].toFixed(1)}`);
        // from the child to the back, and to behind each hide and back between them
        const behind = place.hides.map((hide) => [hide.x - Math.sign(hide.x) * 0.35, 0, hide.z - 1]), ways = [[[0, 0, 0], far], ...behind.flatMap((spot) => [[[0, 0, 0], [0, 0, spot[2]]], [[0, 0, spot[2]], spot]])];
        for (const [from, to] of ways) {
            let before = ground.heightAt(from[0], from[2]);
            for (let n = 1; n <= 60; n++) {
                const x = from[0] + ((to[0] - from[0]) * n) / 60, z = from[2] + ((to[2] - from[2]) * n) / 60, here = ground.heightAt(x, z);
                assert.ok(here !== null, `${name}: no ground at ${x.toFixed(2)}, ${z.toFixed(2)}`);
                assert.ok(Math.abs(here - before) < 0.2, `${name}: a step of ${(here - before).toFixed(2)} at ${x.toFixed(2)}, ${z.toFixed(2)}`);
                before = here;
            }
        }
    }
    // These two are hung level: their painted ground does not lie in the plane where the dragon meets the child. When they are cut anew
    // (scripts/cut-places.py) they leave this list.
    assert.deepEqual(tilted, ['forest-wide', 'town-wide']);
});
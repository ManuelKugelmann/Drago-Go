// Which pictures a level waits for: those of the things it has, and its ground only where that is seen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { artNames } from '../src/adventure/art.js';
import { buildsOf } from '../src/adventure/builds.js';
import { readIsland } from '../src/adventure/rules.js';
import { HELD, thingPicture } from '../src/adventure/thingsArt.js';
import { GROUND_ART, STANDING_ART, THING_ART } from '../src/data/adventureArt.js';
import { FINALE, ISLANDS } from '../src/data/islands.js';
import { LANDSCAPES } from '../src/data/landscapes.js';

const LEVELS = [...ISLANDS, FINALE].map(readIsland);

test('whatever a thing of a level looks like, its picture is among those the level loads', () => {
    for (const island of LEVELS) {
        const names = new Set(artNames(island, true)), wanted = island.gems;
        assert.ok(names.has(THING_ART.funkel.closed), island.id);
        for (const { id, kind, needs } of island.things) for (const done of [false, true]) for (const steps of [0, 1]) for (const placed of [0, wanted]) {
            const view = { done, steps, placed, wanted, needs, theme: island.theme, build: buildsOf(island).get(id)?.build };
            // every name that is asked for, as if it had loaded
            const asked = [], art = { size: 1, get: (name) => { if (name) asked.push(name); return name; } };
            thingPicture(kind, view, art);
            for (const name of asked) assert.ok(names.has(name) || Object.values(HELD).includes(name), `${island.id}: ${name} for ${kind}`); // the held dragon's pictures are made, not loaded
        }
    }
});

test('a painted level loads nothing of the ground it does not show', () => {
    for (const island of LEVELS.filter(({ id }) => LANDSCAPES[id])) {
        const painted = artNames(island, true), bare = artNames(island, false), ground = [...Object.values(GROUND_ART[island.theme]), ...Object.values(STANDING_ART[island.theme]).flatMap(({ names }) => names)];
        assert.ok(ground.every((name) => bare.includes(name) && !painted.includes(name)), island.id);
        assert.ok(painted.every((name) => bare.includes(name)), island.id);
        assert.equal(new Set(painted).size, painted.length);
    }
});

test("a spot for a dragon's power leaves something painted when it is used, whatever it was", () => {
    for (const [needs, states] of Object.entries(THING_ART.power)) {
        const art = new Map(Object.values(states).flat().map((name) => [name, { name }]));
        assert.ok(thingPicture('power', { needs, done: true, theme: 'snow' }, art)?.image, needs);
    }
});

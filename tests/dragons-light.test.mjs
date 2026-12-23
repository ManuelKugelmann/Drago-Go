import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import test from 'node:test';
import { SIGNS } from '../src/data/dragonSigns.js';
import { FRONT_HEADS } from '../src/data/dragonFrontHeads.js';
import { tallIn } from '../src/dragons/painted/ahead.js';
import { gather, mirrored, PAINTED_SUN, together } from '../src/dragons/painted/rig/light.js';
import { glowOf, signsAt } from '../src/dragons/painted/signs.js';

const lamp = (strength, x = 1) => ({ at: [x, 0.5, 0.3], color: [1, 0.5, 0.2], strength });
const near = (a, b) => a.forEach((v, i) => assert.ok(Math.abs(v - b[i]) < 0.01, `${a} is not ${b}`));

test('without a sun and without lamps a dragon looks as painted', () => {
    assert.equal(gather({}), null);
    assert.equal(gather({ lights: [lamp(0)] }), null);
    near(gather({ lights: [lamp(1)] }).sun, PAINTED_SUN);
});

test('the strongest lamps count, none is stronger than 1', () => {
    const { lamp: lamps, glow } = gather({ lights: [lamp(0.2), lamp(3), lamp(0.5), ...Array(6).fill(lamp(0.1)), lamp(0.4)] });
    assert.equal(lamps.length, 20);
    near([3, 7, 11, 15, 19].map((i) => lamps[i]), [1, 0.5, 0.4, 0.2, 0.1]);
    near([...glow.slice(0, 3)], [1, 0.5, 0.2]);
});

test('a dragon that is shown mirrored is lit from the side where the lamp stands', () => {
    assert.equal(mirrored([lamp(1)], 1)[0].at[0], 1);
    assert.equal(mirrored([lamp(1)], -1)[0].at[0], -1);
    near(gather({ sun: [2, 0, 0], flip: -1 }).sun, [-1, 0, 0]);
    near(gather({ sun: [2, 0, 0], flip: 1 }).sun, [1, 0, 0]);
});

test('what glows on a dragon gives light, what does not gives none', () => {
    for (const [element, { glow }] of Object.entries(SIGNS)) {
        const given = glowOf(element, signsAt(element, 0.3));
        if (!glow) { assert.deepEqual(given, [], element); continue; }
        for (const { at, color, strength } of given) assert.ok(at.length === 3 && at.every(Number.isFinite) && color === glow && strength > 0 && strength <= 1, element);
    }
    assert.ok(glowOf('fire', signsAt('fire', 0.3)).length);
    assert.deepEqual(glowOf(undefined, []), []);
});

test('the light of what glows never jumps while it moves', () => {
    for (const [element, { glow }] of Object.entries(SIGNS)) {
        if (!glow) continue;
        const seen = (at) => [together(glowOf(element, signsAt(element, at)))[0] ?? null];
        for (let i = 0; i < 400; i++) seen((i + 1) / 400).forEach((now, k) => {
            const before = seen(i / 400)[k];
            assert.ok(Math.abs((now?.strength ?? 0) - (before?.strength ?? 0)) < 0.06, `${element} strength at ${i}`);
            if (now && before && now.strength > 0.05) now.at.forEach((v, a) => assert.ok(Math.abs(v - before.at[a]) < 0.05, `${element} place at ${i}`));
        });
    }
});

test('every head that looks at the child has its heights', () => {
    for (const species of Object.keys(FRONT_HEADS)) {
        assert.ok(existsSync(new URL(`../public/art/dragons/relief/heads/${species}.webp`, import.meta.url)), species);
        assert.ok(tallIn(species) > 0.8 && tallIn(species) < 4, `${species} ${tallIn(species)}`);
    }
});

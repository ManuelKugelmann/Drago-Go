import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { KIND_FORMS } from '../src/data/dragonForms.js';
import { KIND_TONGUES, TONGUES, tongueFor } from '../src/data/dragonTongues.js';
import { netOf } from '../src/dragons/form/net.js';
import { surfaceOf } from '../src/dragons/form/rig.js';
import { tintOf } from '../src/dragons/form/tint.js';
import { isTongue, tongueIn, tongueMoves } from '../src/dragons/form/tongue.js';
import { act, createMotion, frameOf, letPuff, step } from '../src/dragons/painted/motion.js';

function formOf(name) {
    const at = `public/art/dragons/form/${name}-coarse`, rig = JSON.parse(readFileSync(`${at}.json`)), raw = readFileSync(`${at}.bin`);
    return { rig, surface: surfaceOf(rig, raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength)), fins: Infinity, lines: null };
}

test('tongues: every kind with a form has one that exists, and each of them is used', () => {
    for (const kind of Object.keys(KIND_FORMS)) assert.ok(KIND_TONGUES[kind] in TONGUES, kind);
    assert.deepEqual(new Set(Object.values(KIND_TONGUES)), new Set(Object.keys(TONGUES)));
    assert.equal(tongueFor({ species: 'frostling', look: { tongue: 'forked' } }), TONGUES.forked, 'a dragon may have another one than its kind');
    assert.equal(tongueFor(), TONGUES.round);
});

test('its tongue lies in its mouth, held by its jaw, and the one of the workshop is gone', () => {
    for (const [species, name] of Object.entries(KIND_FORMS)) {
        const form = formOf(name), dragon = { species, look: {} }, net = netOf(form, dragon, { growth: 0.6, colours: tintOf(dragon) }), [position, rough, uv, held, weights] = ['position', 'rough', 'uv', 'skinIndex', 'skinWeight'].map((key) => net.lists[key][0]), jaw = net.bones.findIndex(({ key }) => key === 'jaw');
        const drawn = new Set(net.index.filter((i) => isTongue(rough[i])));
        assert.equal(drawn.size, 45, species);
        for (const i of drawn) assert.ok(held[i * 4] === jaw && weights[i * 4] === 1, species);
        const { root, tip, half } = tongueIn({ position, rough, uv });
        assert.ok(tip[0] - root[0] > 0.04 && half > 0.003 && half < 0.06, `${species}: ${root} ${tip} ${half}`);
        for (const [values, size] of Object.values(net.lists)) assert.equal(values.length / size, rough.length, species);
    }
});

test('it licks from one side to the other and is back in, or flicks through lips that hardly open', () => {
    const at = (lick, tastes) => tongueMoves({ lick, tastes });
    for (const tastes of [false, true]) for (const lick of [0, 1]) assert.ok(at(lick, tastes).out < 0.01 && at(lick, tastes).mouth < 0.01);
    assert.ok(at(0.5).out > 0.8 && at(0.5).bend > 1.5 && at(0.25).aside > 0.3 && at(0.75).aside < -0.3);
    const flicks = Array.from({ length: 100 }, (_, i) => at(i / 100, true));
    assert.ok(flicks.filter(({ out }, i) => i && i < 99 && out > flicks[i - 1].out && out >= flicks[i + 1].out).length === 3 && flicks.every(({ mouth }) => mouth < 0.1));
    assert.equal(tongueMoves({ talk: 0.5 }).out, 0, 'words need none of it');
    assert.ok(tongueMoves({ talk: 0.5, pant: 1 }).out > 0.4 && tongueMoves({ talk: 1, yawns: true }).out > 0.2);
});

test('after a meal it licks its lips, and one that is painted does not', () => {
    for (const solid of [true, false]) {
        const motion = createMotion({ mood: 'happy' }, () => 0.5);
        if (solid) letPuff(motion);
        act(motion, 'eat');
        let licks = 0, before = 0;
        for (let i = 0; i < 60 * 9; i++) { step(motion, 1 / 60); const { lick, meal } = frameOf(motion); assert.ok(!(lick && meal)); if (lick && !before) licks++; before = lick; }
        assert.equal(licks, solid ? 1 : 0);
    }
});

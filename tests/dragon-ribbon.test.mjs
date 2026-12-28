import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { KIND_FORMS } from '../src/data/dragonForms.js';
import { SPECIES } from '../src/data/dragons.js';
import { RIBBONS } from '../src/data/ribbons.js';
import { asPainted } from '../src/dragons/kinds.js';
import { netOf } from '../src/dragons/form/net.js';
import { ribbonOf, ribbonTone } from '../src/dragons/form/ribbon.js';
import { surfaceOf } from '../src/dragons/form/rig.js';
import { tintOf } from '../src/dragons/form/tint.js';
import { showsForm } from '../src/dragons/form/which.js';

function formOf(name) {
    const at = `public/art/dragons/form/${name}-coarse`, rig = JSON.parse(readFileSync(`${at}.json`)), raw = readFileSync(`${at}.bin`);
    return { rig, surface: surfaceOf(rig, raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength)), fins: Infinity, lines: null };
}

test('the ribbon of every kind and age goes all round its neck, under its head, and moves with the skin', () => {
    for (const [species, name] of Object.entries(KIND_FORMS)) for (const growth of [0, 0.5, 1, 2]) {
        const dragon = { species, look: {} }, { lists, index, bones } = netOf(formOf(name), dragon, { growth, colours: tintOf(dragon) }), [positions, rough, held, weights] = ['position', 'rough', 'skinIndex', 'skinWeight'].map((key) => lists[key][0]), at = Object.fromEntries(bones.map(({ key, at }) => [key, at]));
        const made = ribbonOf({ positions, rough, held, weights, index }, at), who = `${species} ${growth}`, many = made.position.length / 3;
        assert.ok(made.index.length / 3 < 500 && Math.max(...made.index) < many, who);
        assert.deepEqual([made.normal.length / 3, made.cloth.length / 2, made.skinIndex.length / 4, made.skinWeight.length / 4], [many, many, many, many], who);
        assert.ok(made.position.every(Number.isFinite) && made.normal.every(Number.isFinite), who);
        for (let i = 0; i < many; i++) assert.ok(Math.abs(made.skinWeight.slice(i * 4, i * 4 + 4).reduce((sum, much) => sum + much, 0) - 1) < 1e-6, who);
        const place = (k) => made.position.slice(k * 3, k * 3 + 3), all = Array.from({ length: many }, (_, k) => place(k)), high = all.map(([, y]) => y), aside = all.map(([, , z]) => z);
        assert.ok(Math.min(...high) > 0.2 && Math.max(...high) < at.head[1] + 0.12, `${who}: ${Math.min(...high)} ${Math.max(...high)} ${at.head[1]}`);
        assert.ok(Math.min(...aside) < -0.03 && Math.max(...aside) > 0.03, who);
        assert.ok(Math.max(...all.map(([x]) => x)) - Math.min(...all.map(([x]) => x)) > 0.1, who);
    }
});

test('its colour is that of the land the dragon comes from, also for a kind that uses the painting of another', () => {
    const rgb = (hex) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255);
    for (const { id, category } of SPECIES) {
        assert.deepEqual(ribbonTone(asPainted({ species: id, seed: 1, ribbon: true })), rgb(RIBBONS[category]), id);
        assert.equal(ribbonTone(asPainted({ species: id, seed: 1 })), null, id);
    }
});

test('no painting has a ribbon: who wears one is shown as its form on a weak device, too', () => {
    assert.ok(showsForm({ look: {}, ribbon: true }, 3));
    assert.ok(!showsForm({ look: {} }, 3));
});

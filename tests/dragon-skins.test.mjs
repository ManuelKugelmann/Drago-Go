// Another skin on the 3D form of a dragon (src/data/dragonSkins.js, src/dragons/form/laid.js, evenly.js), and the teeth that lie over its lips.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { KIND_SKINS, SKINS, skinnedAs } from '../src/data/dragonSkins.js';
import { SPECIES } from '../src/data/dragons.js';
import { TEETH } from '../src/data/dragonTeeth.js';
import { linesOf, packed, unpacked } from '../src/dragons/form/laid-file.js';
import { PIECE, surfaceOf } from '../src/dragons/form/rig.js';
import { outOf } from '../src/dragons/form/tint.js';

const part = (name) => readFileSync(new URL(`../public/art/dragons/form/${name}`, import.meta.url));
const bytesOf = (name) => { const raw = part(name); return raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength); };
function formOf(kind) {
    const rig = JSON.parse(part(`${kind}-coarse.json`)), surface = surfaceOf(rig, bytesOf(`${kind}-coarse.bin`));
    return { surface, laid: linesOf(rig, surface) };
}

test('skins: every kind has one that exists or the painted one, a look of its own goes before that', () => {
    for (const [kind, name] of Object.entries(KIND_SKINS)) { assert.ok(SPECIES.some(({ id }) => id === kind), kind); assert.equal(skinnedAs({ species: kind }), SKINS[name]); }
    assert.equal(skinnedAs({ species: 'seerosenschweif', look: { skin: 'none' } }), null);
    assert.equal(skinnedAs({ species: 'frostling', look: { skin: 'beads' } }), SKINS.beads);
    assert.equal(skinnedAs({ species: 'frostling', look: { skin: 'toString' } }), null);
});

test('skins: rows run along every body without being stretched or crowded', () => {
    for (const { id, category } of SPECIES.filter(({ maned }) => !maned)) {
        if (category === 'sky') continue;
        const { surface: { positions, index, ends, pieces, rough }, laid: { laid, limb } } = formOf(id), half = positions.length / 6;
        assert.ok(laid.every(Number.isFinite) && limb.every((value) => value >= 0 && value <= 1), id);
        let all = 0, bad = 0;
        for (let i = 0; i < ends[0]; i += 3) {
            const three = [index[i], index[i + 1], index[i + 2]];
            if (three.some((k) => k >= half || pieces[k] !== PIECE.body || rough[k] < 0 || rough[k] > 1.5 || limb[k * 2 + 1] > 0.5)) continue;
            const from = three.every((k) => limb[k * 2] > 0.6) ? 2 : three.every((k) => limb[k * 2] < 0.4) ? 0 : -1;
            if (from < 0) continue;
            for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) {
                const [p, q] = [three[a], three[b]], long = Math.hypot(...[0, 1, 2].map((k) => positions[p * 3 + k] - positions[q * 3 + k])), there = Math.hypot(laid[p * 4 + from] - laid[q * 4 + from], laid[p * 4 + from + 1] - laid[q * 4 + from + 1]);
                all += long;
                if (there > long * 2 || there < long * 0.4) bad += long;
            }
        }
        assert.ok(bad / all < 0.08, `${id}: ${((100 * bad) / all).toFixed(1)} % of its skin`);
    }
});

test('skins: how the skin of a kind lies on it is kept in a file that fits its form (else: node scripts/lay-skins.mjs)', () => {
    for (const { id: kind } of SPECIES.filter(({ category, maned }) => category !== 'sky' && !maned)) {
        const { surface, laid } = formOf(kind), kept = unpacked(bytesOf(`${kind}-laid-coarse.bin`), surface.positions.length / 3);
        assert.ok(kept, `${kind}: of another net`);
        assert.ok(Math.abs(kept.head - laid.head) < 1e-3, kind);
        assert.ok(kept.laid.every((value, i) => Math.abs(value - laid.laid[i]) < 1e-3) && kept.limb.every((value, i) => Math.abs(value - laid.limb[i]) < 5e-3), `${kind}: of an older form`);
        assert.equal(unpacked(packed(laid), surface.positions.length / 3 + 2), null);
    }
});

test('teeth: only one pair lies over the lips, from above or from below, and it is short', () => {
    const shown = Object.keys(TEETH).filter((teeth) => outOf({ species: 'frostling', look: { teeth } })[0] > 0);
    assert.ok(shown.length > 0 && shown.length < Object.keys(TEETH).length / 2);
    for (const teeth of shown) { const [every, , long, low] = outOf({ species: 'frostling', look: { teeth } }); assert.ok(every > 20 && Math.min(long, low) === 0 && Math.max(long, low) <= 0.02, teeth); }
});

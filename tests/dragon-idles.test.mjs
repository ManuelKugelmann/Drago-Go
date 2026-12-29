// The small things a dragon does by itself (src/data/dragonIdles.js, src/dragons/form/idle.js).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { IDLES } from '../src/data/dragonIdles.js';
import { faceOf, idling } from '../src/dragons/form/idle.js';

const turnsAt = (name, at, to = 1) => { const all = {}; idling({ name, at, to }, (bone, ...by) => { const to = all[bone] ??= [0, 0, 0]; by.forEach((value, i) => { to[i] += value; }); }); return all; };

test('every small move begins and ends in how it stands, and never jumps', () => {
    for (const [name, { seconds }] of Object.entries(IDLES)) {
        for (const at of [0, 1]) for (const turn of Object.values(turnsAt(name, at)).flat()) assert.ok(Math.abs(turn) < 1e-9, `${name} at ${at}`);
        const steps = Math.round(seconds * 30);
        for (let i = 0; i < steps; i++) {
            const one = turnsAt(name, i / steps), next = turnsAt(name, (i + 1) / steps);
            for (const bone of new Set([...Object.keys(one), ...Object.keys(next)])) for (let k = 0; k < 3; k++) {
                const off = Math.abs((next[bone]?.[k] ?? 0) - (one[bone]?.[k] ?? 0));
                assert.ok(off * 30 < 7.5, `${name}: ${bone} turns ${(off * 30).toFixed(1)} radians a second`);
            }
        }
        const { lids, mouth } = faceOf({ name, at: 0.5 });
        assert.ok(lids >= 0 && lids <= 1 && mouth >= 0 && mouth <= 1);
        assert.deepEqual(Object.values(faceOf({ name, at: 0 })).map(Math.abs), [0, 0]);
    }
});

test('it does them to the side that is seen, its wings alike', () => {
    const left = turnsAt('preens', 0.5, 1), right = turnsAt('preens', 0.5, -1);
    assert.ok(Math.abs(left.neck1[1] + right.neck1[1]) < 1e-9 && left.neck1[1] !== 0 && left.neck1[2] === right.neck1[2]);
    const { wing1L, wing1R } = turnsAt('settles', 0.5);
    assert.deepEqual(wing1L, [-wing1R[0], -wing1R[1], wing1R[2]].map((value) => value + 0));
});

// A dragon that flies away stretched out (src/dragons/painted/level.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { SPECIES } from '../src/data/dragons.js';
import { HATS, TAILS } from '../src/data/dragonTails.js';
import { bodyOf } from '../src/dragons/painted/body.js';
import { levelled, levelNets, tuckOf } from '../src/dragons/painted/level.js';
import { loopFrame } from '../src/dragons/painted/motion.js';
import { bendView } from '../src/dragons/painted/views.js';

const at = (x, y, part) => { const [right, up] = levelled([x, y], 1, part); return [x + right, y + up]; };
const wide = (points) => Math.max(...points.map(([x]) => x)) - Math.min(...points.map(([x]) => x));

test('upright, everything stays as it is painted', () => {
    for (const part of [undefined, 'tail', 'head']) assert.deepEqual(levelled([0.2, 0.4], 0, part), [0, 0]);
    assert.equal(loopFrame(0.3, { action: 'fly' }).level, 0);
    assert.equal(loopFrame(0.3, { action: 'fly', level: 0.9 }).level, 0.9);
    assert.equal(loopFrame(0.3, { action: 'walk', level: 0.9 }).level, 0);
});

test('stretched out the trunk is short, the rump narrow, the wings reach wide and the tail hangs free', () => {
    assert.ok(at(0, 0.68)[1] - at(0, 0.12)[1] < 0.6 * (0.68 - 0.12));
    assert.ok(wide([at(-0.24, 0.2), at(0.24, 0.2)]) < 0.8 * 0.48);
    assert.ok(wide([at(-0.5, 0.65), at(0.5, 0.65)]) > 1);
    assert.ok(at(0, -0.1, 'tail')[1] < at(0.15, 0)[1] - 0.2, 'the tip of the tail is far below the feet');
    assert.ok(Math.abs(at(0, 0.35, 'tail')[1] - at(0, 0.35)[1]) < 0.01, 'its root stays on the rump');
});

test('the legs lie back along the tail, each dragon in its own way, and never hang to the side', () => {
    const ways = new Set();
    for (const chance of [0, 0.3, 0.6, 0.9]) {
        const tuck = tuckOf(chance), foot = (side) => { const [right, up] = levelled([side * 0.15, 0], 1, undefined, tuck); return [side * 0.15 + right, up]; };
        for (const side of [-1, 1]) assert.ok(Math.abs(foot(side)[0]) < 0.1 && foot(side)[0] * side > 0);
        assert.ok(Math.min(foot(-1)[1], foot(1)[1]) < at(0, 0.12)[1] - 0.15);
        ways.add(`${foot(-1)} ${foot(1)}`);
    }
    assert.equal(ways.size, 4);
    assert.equal(bodyOf({ seed: 9 }).tuck, bodyOf({ seed: 9 }, { growth: 1 }).tuck);
});

test('nothing is folded: what is higher stays higher, what is further out stays further out', () => {
    for (const chance of [0, 0.3, 0.6, 0.9]) {
        const body = { ...bodyOf({ seed: 3 }), wings: 1, tuck: tuckOf(chance) }; // beside the body, under the wings, nothing is painted
        for (const beat of [0, 0.25, 0.5, 0.75]) {
            const frame = loopFrame(beat, { action: 'fly', level: 1, view: 'back' }, body), go = (x, y, part) => bendView([x, y], 'back', frame, body, part);
            for (const x of [-0.4, -0.24, -0.15, 0, 0.1, 0.2, 0.3, 0.5]) for (let y = Math.abs(x) > 0.24 ? 0.42 : 0; y < 0.98; y += 0.02) assert.ok(go(x, y + 0.02)[1] > go(x, y)[1], `beat ${beat}, ${x}, ${y.toFixed(2)}`);
            for (const y of [0, 0.1, 0.2, 0.35, 0.5, 0.65, 0.8]) for (let x = 0; x < (y < 0.42 ? 0.24 : 0.5); x += 0.02) assert.ok(go(x + 0.02, y)[0] > go(x, y)[0], `beat ${beat}, ${x.toFixed(2)}, ${y}`);
        }
    }
});

test('every kind has its tail, and its nets show the whole picture', () => {
    for (const { id } of SPECIES.filter((kind) => !kind.painted && !kind.maned)) {
        const [left, right, lean] = TAILS[id];
        assert.ok(left < 0 && right > 0 && right - left < 0.16 && Math.abs(lean) <= 0.4, id);
        const nets = levelNets(TAILS[id], HATS[id]);
        assert.equal(nets.length, HATS[id] ? 3 : 2, id);
        for (const { places, triangles } of nets) assert.ok(triangles.every((i) => i >= 0 && i < places.length), id);
        const shown = new Map(); // every triangle once, though the tail lies over the rump
        for (const { places, triangles } of nets) for (let i = 0; i < triangles.length; i += 3) {
            const [a, b, c] = triangles.slice(i, i + 3).map((k) => places[k]);
            shown.set([a, b, c].join(), Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) / 2);
        }
        assert.ok(Math.abs([...shown.values()].reduce((sum, one) => sum + one, 0) - 1.3 * 1.314) < 1e-6, id);
    }
});

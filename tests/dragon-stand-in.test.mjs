// The still picture that stands where a dragon will be until its 3D form is ready (src/dragons/painted/stand-in.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { KIND_FORMS } from '../src/data/dragonForms.js';
import { packedSize } from '../src/packed-size.js';
import { tallOf } from '../src/dragons/painted/body.js';
import { DRAWN, createStandIn, isLikeItsKind, wayOf } from '../src/dragons/painted/stand-in.js';

test('every kind with a form has one for every way to rest, light and of the right size', () => {
    for (const species of Object.keys(KIND_FORMS)) for (const cell of ['stand', 'sit', 'sleep', 'blink', 'hungry']) {
        const bytes = new Uint8Array(readFileSync(new URL(`../public/art/dragons/${wayOf(cell).in}/${species}.webp`, import.meta.url)));
        assert.deepEqual([...packedSize(bytes)].slice(0, 2), [DRAWN.wide * wayOf(cell).share, DRAWN.high * wayOf(cell).share], species);
        assert.ok(bytes.length < 36_000, `${species}: ${bytes.length}`);
    }
});

test('they show a stranger itself, but nobody who has something of its own or is much older', () => {
    const stranger = { species: 'frostling', seed: 7 };
    assert.ok(isLikeItsKind(stranger, DRAWN.growth) && isLikeItsKind({ ...stranger, look: {} }, 0.4));
    for (const [other, growth] of [[{ ...stranger, look: { horns: 'ram' } }, 0.35], [{ ...stranger, ribbon: true }, 0.35], [stranger, 1], [stranger, undefined]]) assert.ok(!isLikeItsKind(other, growth));
});

test('in a picture it fills it is as large at every age, as the dragon itself is there', () => {
    const drawn = [], ctx = new Proxy({ drawImage: (...all) => drawn.push(all) }, { get: (own, key) => own[key] ?? (() => {}), set: () => true });
    const highAt = (growth, fills) => { createStandIn({ standing: 'stands' }, { height: 100, growth, fills })(ctx, {}, 50, 90, { shadowed: false }); return drawn.at(-1)[4]; };
    assert.deepEqual([highAt(0, true), highAt(1, true), highAt(2, true)], Array(3).fill(highAt(0.35, true)));
    assert.ok(highAt(0, false) < highAt(1, false));
});

test('it knows how high it reaches with its tail, so a grown one is not cut off either', () => {
    const picture = {}, before = globalThis.document, tip = 7; // the first line of 48 in which something is seen
    globalThis.document = { createElement: () => ({ getContext: () => ({ drawImage() {}, getImageData: (x, y, width, height) => ({ data: Uint8ClampedArray.from({ length: width * height * 4 }, (_, i) => (i % 4 === 3 && i >= tip * width * 4 + 80 ? 255 : 0)) }) }) }) };
    try {
        const [reach] = createStandIn({ standing: picture }, { height: 100, growth: 1 }).reaches, high = 100 / (DRAWN.height * tallOf(DRAWN.growth));
        assert.ok(Math.abs(reach() - high * (DRAWN.floor - tip / 48)) < 1e-9);
        assert.equal(createStandIn({ standing: picture }, { height: 100, growth: 1, fills: true }).reaches[0](), 0);
        assert.equal(createStandIn({ lying: picture }, { height: 100, growth: 1 }).reaches[0](), 0);
    } finally { globalThis.document = before; }
});

test('it stands on the floor, as tall as the dragon will be, and only breathes', () => {
    const drawn = [], scales = [], moved = [], ctx = new Proxy({ createRadialGradient: () => ({ addColorStop() {} }), drawImage: (...all) => drawn.push(all), scale: (...all) => scales.push(all), translate: (...all) => moved.push(all) }, { get: (own, key) => own[key] ?? (() => {}), set: () => true });
    for (const growth of [0, 0.35, 1]) {
        const draw = createStandIn({ standing: 'stands' }, { height: 100, growth }), [, , top, , high] = (draw(ctx, { breath: 0 }, 50, 90, { shadowed: false }), drawn.at(-1));
        assert.ok(Math.abs(high * DRAWN.height * tallOf(DRAWN.growth) - 100 * tallOf(growth)) < 1e-9);
        assert.ok(Math.abs(top + DRAWN.floor * high) < 1e-9);
    }
    const draw = createStandIn({ standing: 'stands', lying: 'lies' }, { height: 100, growth: 1 });
    draw(ctx, { breath: 1, flip: -1 }, 50, 90, { shadowed: false });
    assert.equal(scales.at(-1)[0], -1);
    assert.ok(scales.at(-1)[1] > 1 && scales.at(-1)[1] < 1.03);
    assert.ok(draw.head.x < 50 && draw.head.y < 90);
    draw(ctx, { hop: 0.08, squash: 0.1 }, 50, 90, { shadowed: false });
    assert.deepEqual(moved.at(-1), [50, 90], 'its feet stay down where the dragon hops');
    assert.ok(scales.at(-1)[1] < 0.95);
    for (const [cell, picture] of [['stand', 'stands'], ['blink', 'stands'], ['sleep', 'lies'], ['sit', 'stands']]) { draw(ctx, { cell }, 50, 90, { shadowed: false }); assert.equal(drawn.at(-1)[0], picture, cell); }
    const wideAt = (growth, cell, pictures = { standing: 'stands', lying: 'lies' }) => { createStandIn(pictures, { height: 100, growth })(ctx, { cell }, 50, 90, { shadowed: false }); return scales.at(-1)[0]; };
    assert.deepEqual([wideAt(0, 'sleep'), wideAt(0.35, 'sleep'), wideAt(1, 'stand'), wideAt(undefined, 'sleep')], [1, 1, 1, 1]);
    assert.ok(wideAt(1, 'sleep') > 0.85 && wideAt(1, 'sleep') < 0.92, 'a grown one lies flatter');
    assert.equal(wideAt(2, 'sleep'), wideAt(1, 'sleep'), 'an old one is as large as a grown one');
    assert.equal(wideAt(1, 'sleep', { standing: 'stands', lying: 'lies', growth: 1 }), 1, 'its own picture shows it at its age');
});

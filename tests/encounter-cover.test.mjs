// A painting ends at its edge: the meeting hangs the one that covers the window, larger where needed, and the eye leans only as far as it covers.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { PLACES, STAGE } from '../src/data/meetings.js';
import { SCENES, paintingsNamed } from '../src/data/scenes.js';
import { bestFor } from '../src/encounter/backdrop.js';
import { coverWith, shiftAtEdge } from '../src/encounter/cover.js';
import { frameFor, mostSeen, seenBy } from '../src/encounter/frame.js';
import { edgeShifts, hangRelief, reliefMesh, unpackLayer } from '../src/scene3d/relief.js';

const upright = { wide: 3.77, low: 1.38 }, wide = { wide: 10.06, low: 1.34 };

test('the painting that covers the window is hung, no larger than it must be', () => {
    // a phone held upright: the upright painting as it is, the eye has all its way
    assert.deepEqual(coverWith([upright, wide], 2.9, 0.32), { index: 0, grows: 1, covers: true, lean: 0.32 });
    // a little wider (a tablet held upright): the upright one a little larger rather than the middle of the wide one
    const tablet = coverWith([upright, wide], 3.5, 0.38);
    assert.equal(tablet.index, 0);
    assert.ok(tablet.grows > 1.1 && tablet.grows < 1.12 && tablet.lean === 0.38);
    // wider than the upright one can grow: the wide one
    assert.equal(coverWith([upright, wide], 5.4, 0.55).index, 1);
    assert.equal(coverWith([upright, wide], 8, 0.55).grows, 1);
    // wider than the wide one: it grows, as far as its floor was drawn longer
    const sideways = coverWith([upright, wide], 12, 0.55);
    assert.ok(sideways.index === 1 && sideways.covers && Math.abs(sideways.grows - 12.99 / 10.06) < 1e-9 && Math.abs(sideways.lean - 0.55) < 1e-9);
    const most = coverWith([upright, wide], 13.2, 0.55);
    assert.ok(most.covers && most.grows === 1.34 && most.lean < 0.2 && most.lean > 0.1, 'it covers, and the eye leans less');
    // wider than it can grow: nothing covers that; the widest is taken, as large as it gets
    assert.deepEqual(coverWith([upright, wide], 14, 0.55), { index: 1, grows: 1.34, covers: false, lean: 0 });
    // a painting whose floor is not drawn longer does not grow
    assert.equal(coverWith([{ wide: 10, low: 1 }], 11, 0.5).grows, 1);
});

test('the eye goes only as far as what is painted at the edges allows', () => {
    const eye = [0, 1.75, 8];
    // what is far goes along with the eye
    assert.equal(shiftAtEdge([], eye, -1, -2.2), 0.9);
    // where the window reaches far down, the floor in front goes against the eye, and more than that
    assert.ok(Math.abs(shiftAtEdge([], eye, -3, -2.2) - 2.2 / 1.75) < 1e-9);
    // a trunk painted near at the edge does too, as far as the window sees it
    const trunk = [{ y: 2.2, shift: 1.4 }, { y: -1.5, shift: 2 }];
    assert.equal(shiftAtEdge(trunk, eye, -1, -2.2), 1.4);
    assert.equal(shiftAtEdge(trunk, eye, -1.6, -2.2), 2);
    assert.ok(coverWith([{ ...upright, low: 1, shift: 1.4 }], 3.4, 0.3).lean < coverWith([{ ...upright, low: 1, shift: 0.9 }], 3.4, 0.3).lean);
    // a flat floor in a painting: its edges move as the floor does, the far wall as what is far
    const flat = { horizon: 0.5, slope: 2, columns: 2, rows: 4 }, near = [0, 0, 0, 0, 0, 0, 0, 0, 0, 128, 128, 128, 255, 255, 255];
    const edges = edgeShifts(flat, near, { high: 7, low: 1 }, eye);
    assert.equal(edges.length, 10);
    assert.ok(edges.slice(0, 6).every(({ shift, y }) => Math.abs(shift - (1 - 8 / 70)) < 1e-9 && y >= 1.75));
    for (const { y, shift } of edges.slice(6)) assert.ok(Math.abs(shift - -y / 1.75) < 0.02, `at ${y} it moves ${shift}`);
});

// as answers.css lays the answers beside the dragon: 46 % or 420 px in a low window, 40 % or 400 px in a roomy one, there nearer to the dragon the wider the window is
const beside = (width, height) => ({ width: height >= 560 ? Math.min(400, width * 0.4) + Math.max(24, width * 0.3 - 220) : Math.min(420, width * 0.46), height });

// and below it in an upright one: the stones with the numbers are 260 px high, less in a small window (measured)
const under = (width, height) => ({ width, height: Math.min(260, height * 0.4) });
const UPRIGHT = [[246, 437], [320, 568], [360, 780], [412, 915], [768, 1024]];

test('the most a window sees is known before the answers lie beside the dragon', () => {
    for (const [width, height] of [[568, 320], [844, 390], [1100, 600], [1920, 1080]]) {
        const most = mostSeen({ width, height });
        for (const frame of [frameFor({ width, height }), frameFor({ width, height, panel: beside(width, height), speech: 70 })]) {
            assert.ok(most.wide >= seenBy(frame) - 1e-9 && most.bottom <= frame.window.bottom + 1e-9 && most.across >= frame.window.right - frame.window.left - 1e-9, `${width}x${height}`);
        }
        // a longer question moves the dragon a little: so much the painting's spare room has to take
        assert.ok(most.wide >= seenBy(frameFor({ width, height, panel: beside(width, height), speech: 110 })) - 0.6);
    }
    // held upright the answers lie below, the dragon sinks behind them
    for (const [width, height] of UPRIGHT) {
        const most = mostSeen({ width, height }), plain = frameFor({ width, height }), asked = frameFor({ width, height, panel: under(width, height), speech: 94 });
        assert.equal(most.wide, seenBy(plain));
        for (const { window } of [plain, asked]) assert.ok(most.top >= window.top && most.bottom <= window.bottom, `${width}x${height}`);
    }
});

// the paintings as backdrop.js hangs them (TALLEST there; WIDEST and RISES.down of stage.js)
const TALLEST = 6.6, WIDEST = 5, DOWN = 0.2;
const painting = (name, sees) => {
    const raw = JSON.parse(readFileSync(new URL(`../public/art/deep/${name}.json`, import.meta.url), 'utf8')), numbers = { ...raw, aspect: raw.columns / raw.rows };
    const hang = (least) => hangRelief(numbers, { eye: STAGE.eye, top: Math.max(STAGE.tallest, sees.top), bottom: STAGE.lowest, reach: Math.min(STAGE.lowest, sees.bottom), aspect: numbers.aspect, least }), least = hang(TALLEST);
    const far = unpackLayer(numbers.behind), meshes = new Map();
    // its far layer as it hangs when it is so much larger, ended at the painting's edges
    const hungBy = (grows) => { if (!meshes.has(grows)) meshes.set(grows, reliefMesh(numbers, far, grows > 1 ? hang(least.high * grows) : least, STAGE.eye, { sides: 0 })); return meshes.get(grows); };
    return { name, ...least, edges: edgeShifts(numbers, far, least, STAGE.eye), hungBy };
};

// Where a point of the world is seen in the plane z = 0 by an eye that went `aside`.
const seenAt = ([x, y, z], aside) => { const [, up, back] = STAGE.eye, t = back / (back - z); return [aside + (x - aside) * t, up + (y - up) * t]; };

test('no window of a phone, tablet or desktop sees past a painting, wherever the eye leans', () => {
    const windows = [[246, 437], [320, 568], [360, 780], [412, 915], [768, 1024], [1024, 768], [1100, 600], [1366, 768], [1920, 1080], [568, 320], [844, 390], [2560, 1080]];
    let looked = 0;
    for (const [id, place] of Object.entries(PLACES)) {
        assert.equal(paintingsNamed(id).includes(`${id}-wide`), Boolean(place.wide), id);
        const names = paintingsNamed(id).filter((name) => existsSync(new URL(`../public/art/deep/${name}.json`, import.meta.url)));
        if (!names.length) continue;
        for (const [width, height] of windows) {
            const plain = frameFor({ width, height }), most = mostSeen({ width, height }), sees = { ...most, across: Math.min(WIDEST, most.across), top: most.top + DOWN, bottom: most.bottom - DOWN * 1.5 }, paintings = names.map((name) => painting(name, sees));
            const hung = coverWith(paintings.map((one) => ({ ...one, shift: shiftAtEdge(one.edges, STAGE.eye, sees.bottom, Math.min(STAGE.lowest, sees.bottom)) })), sees.wide, STAGE.lean.deep * sees.across);
            const one = paintings[hung.index], at = `${id} at ${width}x${height}`;
            assert.ok(hung.grows <= Math.max(1, one.low) + 1e-9, `${at}: its painted floor would come nearer`);
            assert.ok(hung.covers, `${at}: the window sees past the painting`);
            // the real net: its two side edges lie outside the window, from where the eye rests and from as far as it leans
            const { positions, uvs } = one.hungBy(hung.grows), frames = width > height ? [plain, frameFor({ width, height, panel: beside(width, height), speech: 70 })] : [plain];
            for (const { window } of frames) for (const aside of [-hung.lean, 0, hung.lean]) for (let n = 0; n < uvs.length / 2; n++) {
                const u = uvs[n * 2];
                if (u !== 0 && u !== 1) continue;
                const [x, y] = seenAt([positions[n * 3], positions[n * 3 + 1], positions[n * 3 + 2]], aside);
                if (y < window.bottom || y > window.top) continue;
                looked++;
                assert.ok(u ? x >= window.right - 1e-6 : x <= window.left + 1e-6, `${at}, eye ${aside.toFixed(2)} aside: the painting ends at ${x.toFixed(2)}, ${y.toFixed(2)} inside the window ${window.left.toFixed(2)} .. ${window.right.toFixed(2)}`);
            }
            // and its upper and lower edge lie outside it, with the answers below the dragon, too
            const rows = Array.from({ length: uvs.length / 2 }, (_, n) => ({ v: uvs[n * 2 + 1], y: seenAt([positions[n * 3], positions[n * 3 + 1], positions[n * 3 + 2]], 0)[1] }));
            const [upper, lower] = [0, 1].map((edge) => rows.filter(({ v }) => v === edge).map(({ y }) => y));
            for (const { window } of width < height ? [plain, frameFor({ width, height, panel: under(width, height), speech: 94 })] : frames) {
                assert.ok(Math.min(...upper) >= window.top, `${at}: the painting ends at ${Math.min(...upper).toFixed(2)}, the window at ${window.top.toFixed(2)}`);
                assert.ok(Math.max(...lower) <= window.bottom, `${at}: the painting ends at ${Math.max(...lower).toFixed(2)}, the window at ${window.bottom.toFixed(2)}`);
            }
        }
    }
    assert.ok(looked > 5000, `only ${looked} points of an edge were looked at`);
});

test('a phone that is turned gets the place\'s other painting, and keeps it when it is turned back', () => {
    const numbersOf = (name) => { const raw = JSON.parse(readFileSync(new URL(`../public/art/deep/${name}.json`, import.meta.url), 'utf8')); return { name, numbers: { ...raw, aspect: raw.columns / raw.rows } }; };
    const seesOf = ([width, height]) => { const most = mostSeen({ width, height }); return { ...most, across: Math.min(WIDEST, most.across), top: most.top + DOWN, bottom: most.bottom - DOWN * 1.5 }; };
    // the window only ever grows for the painting (hungFor of backdrop.js): after a turn it is as wide as the one and as high as the other
    const both = (a, b) => ({ wide: Math.max(a.wide, b.wide), across: Math.max(a.across, b.across), top: Math.max(a.top, b.top), bottom: Math.min(a.bottom, b.bottom) });
    let places = 0;
    for (const [id, place] of Object.entries(PLACES)) {
        if (!place.wide || SCENES[id].wide.alone || !existsSync(new URL(`../public/art/deep/${id}-wide.json`, import.meta.url))) continue;
        const known = [id, `${id}-wide`].map(numbersOf);
        places++;
        for (const [width, height] of [[320, 568], [360, 640], [390, 780], [412, 915], [768, 1024]]) {
            const upright = seesOf([width, height]), turned = seesOf([height, width]), at = `${id} at ${width}x${height}`;
            assert.equal(bestFor(known, upright).name, id, `${at}, upright`);
            assert.equal(bestFor(known, turned).name, `${id}-wide`, `${at}, turned`);
            assert.equal(bestFor(known, both(upright, turned)).name, `${id}-wide`, `${at}, turned and turned back`);
        }
    }
    assert.ok(places >= 8);
    assert.equal(bestFor([numbersOf('forest')], seesOf([780, 390])).name, 'forest'); // a place with one painting keeps it
});

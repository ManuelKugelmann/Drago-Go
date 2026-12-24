// A painting ends at its edge: the meeting hangs the one that covers the window, larger where needed, and the eye leans only as far as it covers.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { PLACES, STAGE } from '../src/data/meetings.js';
import { coverWith, shiftAtEdge } from '../src/encounter/cover.js';
import { frameFor, seenBy, widestSeen } from '../src/encounter/frame.js';
import { edgeShifts, hangRelief, unpackLayer } from '../src/scene3d/relief.js';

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

test('the widest a window sees is known before the answers lie beside the dragon', () => {
    for (const [width, height] of [[568, 320], [844, 390], [1100, 600], [1920, 1080]]) {
        const most = widestSeen({ width, height });
        assert.ok(most >= seenBy(frameFor({ width, height })));
        // as answers.css lays them: 46 % or 420 px in a low window, 40 % or 400 px and 24 px to the edge in a roomy one
        const panel = { width: height >= 560 ? Math.min(400, width * 0.4) + 24 : Math.min(420, width * 0.46), height };
        for (const speech of [70, 110]) assert.ok(most >= seenBy(frameFor({ width, height, panel, speech })) - 0.6, `${width}x${height}: ${most} against ${seenBy(frameFor({ width, height, panel, speech }))}`);
    }
    assert.equal(widestSeen({ width: 360, height: 780 }), seenBy(frameFor({ width: 360, height: 780 })));
});

// the paintings as backdrop.js hangs them at their least size
const TALLEST = 6.6, WIDEST = 5;
const hungOf = (name) => {
    const raw = JSON.parse(readFileSync(new URL(`../public/art/deep/${name}.json`, import.meta.url), 'utf8'));
    const least = hangRelief(raw, { eye: STAGE.eye, top: STAGE.tallest, bottom: STAGE.lowest, aspect: raw.columns / raw.rows, least: TALLEST });
    return { ...least, edges: edgeShifts(raw, unpackLayer(raw.behind), least, STAGE.eye) };
};

test('no window of a phone, tablet or desktop sees a painting mirrored beside its edge, but for the widest', () => {
    const windows = [[320, 568], [360, 780], [412, 915], [768, 1024], [1024, 768], [1100, 600], [1366, 768], [1920, 1080]], open = [], held = [];
    for (const [id, place] of Object.entries(PLACES)) {
        const names = (place.wide ? [id, `${id}-wide`] : [id]).filter((name) => existsSync(new URL(`../public/art/deep/${name}.json`, import.meta.url)));
        if (!names.length) continue;
        const paintings = names.map(hungOf);
        for (const [width, height] of [...windows, [568, 320], [844, 390], [2560, 1080]]) {
            const frame = frameFor({ width, height }), lean = STAGE.lean.deep * Math.min(WIDEST, frame.window.right - frame.window.left);
            const hung = coverWith(paintings.map((one) => ({ ...one, shift: shiftAtEdge(one.edges, STAGE.eye, frame.window.bottom, STAGE.lowest) })), widestSeen({ width, height }), lean);
            if (hung.covers && hung.lean < lean / 2) held.push(`${id} ${width}x${height}`);
            if (!hung.covers) open.push(`${id} ${width}x${height}`);
            if (windows.some((one) => one[0] === width && one[1] === height)) assert.ok(hung.covers, `${id} at ${width}x${height} is not covered`);
            assert.ok(hung.grows <= Math.max(1, paintings[hung.index].low) + 1e-9, `${id}: its painted floor would come nearer`);
        }
    }
    // What still needs a wider painting (about 2.2 times as wide as high instead of 1.5): there the window still sees the painting go on
    // mirrored beside its edge. One that gets its painting leaves this list; none may join it.
    console.log('  not covered:', open.join(', '), '| the eye leans less than half:', held.join(', '));
    for (const one of open) assert.ok(OPEN.includes(one), `${one}: the window sees past the painting`);
});
const OPEN = ['forest 844x390', 'meadow 568x320', 'meadow 844x390', 'meadow 2560x1080', 'water 568x320', 'water 844x390', 'water 2560x1080', 'ice 844x390', 'desert 568x320', 'desert 844x390', 'desert 2560x1080', 'town 844x390'];
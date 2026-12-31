// The light round a lamp: soft to its edge, a cone only under one that hangs, more of it in the dark and in thick air, and calm.
import test from 'node:test';
import assert from 'node:assert/strict';
import { AMBIENT } from '../src/data/ambient.js';
import { ROOM, atStep, brightAt, shineOf, shinePixels, thicknessOf, withShine } from '../src/ambient/shine.js';
import { momentOf, whereStill } from '../src/ambient/timing.js';

const LOOKS = [{}, { hangs: true }, { thick: 1 }, { hangs: true, thick: 1 }];

test('it fades out before its picture ends, without a step anywhere', () => {
    for (const look of LOOKS) for (let turn = 0; turn < 6.3; turn += 0.2) {
        assert.ok(brightAt(ROOM * Math.cos(turn), ROOM * Math.sin(turn), look) < 1e-9);
        let before = null;
        for (let far = 0; far <= ROOM; far += 0.02) {
            const now = brightAt(far * Math.cos(turn), far * Math.sin(turn), look);
            assert.ok(now >= 0 && now <= 1 && (before === null || Math.abs(now - before) < 0.09), `${JSON.stringify(look)} ${turn} ${far}`);
            before = now;
        }
    }
});

test('the cone goes down from a lamp that hangs, not up and not to the side', () => {
    const more = (x, y) => brightAt(x, y, { hangs: true }) - brightAt(x, y);
    assert.ok(more(0, 1) > 0.25 && more(0.3, 1) > 0.1);
    for (const [x, y] of [[0, -0.5], [1, 0], [-1, 0], [1.4, 1]]) assert.ok(more(x, y) < 0.01);
    assert.equal(more(0.4, 1.2), more(-0.4, 1.2));
});

test('small by day, clear at dusk, strongest at night; larger and softer in thick air; a fire knows no hour', () => {
    const [day, dusk, night] = ['day', 'dusk', 'night'].map((time) => shineOf(time).much);
    assert.ok(day < dusk * 0.6 && dusk < night && night <= 1);
    assert.ok(shineOf('dusk', 1).much > dusk && shineOf('dusk', 1).grows > 1.3 && shineOf('dusk').grows === 1);
    assert.equal(shineOf('day', 0, true).much, shineOf('night', 0, true).much);
    assert.ok(brightAt(1.2, 0, { thick: 1 }) > 1.5 * brightAt(1.2, 0));
    assert.equal(thicknessOf(), 0);
    assert.equal(thicknessOf({ fog: 1, rain: 1, snow: 0 }), 1);
    assert.ok(thicknessOf({ fog: 0.25, rain: 0.8 }) > 0.4);
});

test('every lamp gets its light under it, which stands still; nothing else changes', () => {
    for (const lines of Object.values(AMBIENT)) {
        const all = withShine(lines, () => shineOf('night')), lamps = lines.filter(({ kind }) => kind === 'lamp').flatMap(({ at }) => at);
        assert.equal(all.filter(({ kind }) => kind === 'shine').length, lamps.length);
        assert.deepEqual(all.filter(({ kind }) => kind !== 'shine' && kind !== 'lamp'), lines.filter(({ kind }) => kind !== 'lamp'));
        for (const [i, one] of all.entries()) if (one.kind === 'shine') {
            assert.deepEqual([all[i + 1].kind, all[i + 1].at], ['lamp', one.at]);
            assert.deepEqual(momentOf(one, 3), momentOf(one, 8.4));
        }
    }
});

test('a device that draws less keeps the light of its fires, at the last step nothing else, and that lies still', () => {
    for (const [name, lines] of Object.entries(AMBIENT)) {
        const all = withShine(lines, () => shineOf('night')), fires = lines.filter(({ burns }) => burns).flatMap(({ at }) => at).length, kinds = (step) => atStep(all, step).map(({ kind }) => kind);
        assert.deepEqual([atStep(all, 0), atStep(all, 1)], [all, all]);
        assert.equal(kinds(2).filter((kind) => kind === 'shine').length, fires, name);
        assert.equal(kinds(2).filter((kind) => kind !== 'shine').length, all.filter(({ kind }) => kind !== 'shine').length, name);
        assert.deepEqual(kinds(3), Array(fires).fill(['shine', 'lamp']).flat(), name);
        for (const one of all) assert.equal(Boolean(whereStill(one)), one.kind === 'lamp' || one.kind === 'shine');
    }
    assert.ok(Object.values(AMBIENT).flat().some(({ burns }) => burns));
});

test('its picture is warm all through and clear at its corners', () => {
    const px = 48, pixels = shinePixels(px, { hangs: true });
    assert.equal(pixels.length, px * px * 4);
    assert.ok(pixels[3] === 0 && pixels[(px * (px / 2) + px / 2) * 4 + 3] > 80);
    for (let i = 0; i < pixels.length; i += 4) assert.ok(pixels[i] > pixels[i + 1] && pixels[i + 1] > pixels[i + 2]);
});

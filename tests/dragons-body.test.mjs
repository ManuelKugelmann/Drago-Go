import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MOODS, NATURES } from '../src/data/dragonMoods.js';
import { MOUTHS } from '../src/data/dragonFaces.js';
import { RIGGED } from '../src/data/dragonArt.js';
import { STATURES } from '../src/data/dragonStatures.js';
import { SHAPES } from '../src/data/dragonShapes.js';
import { FIRST_SKULL } from '../src/data/dragonAges.js';
import { bodyOf, gaitOf, juvenileOf, natureOf, tallOf, swell } from '../src/dragons/painted/body.js';
import { createMotion, frameOf, setLook, step } from '../src/dragons/painted/motion.js';

const dragons = Array.from({ length: 200 }, (_, seed) => ({ species: 'frostling', seed }));

test('every mood says everything a mood has to say', () => {
    const keys = Object.keys(MOODS.calm).sort();
    for (const [name, mood] of Object.entries(MOODS)) assert.deepEqual(Object.keys(mood).sort(), keys, name);
    for (const nature of NATURES) assert.ok(MOODS[nature]);
    assert.deepEqual(Object.keys(MOUTHS).sort(), [...RIGGED].sort());
});

test('a nature stays for good and every nature comes up', () => {
    for (const dragon of dragons) assert.equal(natureOf(dragon), natureOf({ ...dragon }));
    assert.equal(new Set(dragons.map(natureOf)).size, NATURES.length);
});

test('fed dragons are rounder, young ones have larger heads and shorter legs', () => {
    for (const dragon of dragons) {
        assert.ok(bodyOf(dragon, { fed: 1 }).belly > bodyOf(dragon, { fed: 0 }).belly);
        const young = bodyOf(dragon, { growth: 0 }), grown = bodyOf(dragon, { growth: 1 });
        assert.ok(young.head > grown.head && young.short > 0 && grown.short < 0);
        for (const { belly } of [young, grown]) assert.ok(belly >= -0.42 && belly <= 1);
    }
});

test('a child is as painted, a juvenile has a longer neck, longer legs and larger wings, and is no taller for it', () => {
    for (const growth of [0, 0.15, 0.3]) {
        const { neck, wings, drawn, spots, short } = bodyOf(dragons[0], { growth });
        assert.deepEqual([neck, wings, drawn], [0, 1, 1]);
        assert.equal(spots.length > 0, growth < FIRST_SKULL.until, 'only the skull of one that has just hatched is another');
        assert.ok(short > 0);
    }
    let before = bodyOf(dragons[0], { growth: 0.3 });
    for (let growth = 0.31; growth <= 1; growth += 0.01) {
        const now = bodyOf(dragons[0], { growth });
        assert.ok(now.neck >= before.neck && now.wings >= before.wings && now.short < before.short && now.head < before.head);
        assert.ok(now.neck - before.neck < 3 && before.head - now.head < 0.02, `a jump at ${growth}`);
        before = now;
    }
    assert.equal(juvenileOf(1), 1);
    assert.equal(juvenileOf(undefined), 0);
    assert.ok(before.drawn < 0.95 && before.drawn > 0.8);
    for (const mood of Object.values(MOODS)) assert.ok(gaitOf(mood, before).rock >= 0);
});

test('a stature changes the build at every age, and what is unknown or missing changes nothing', () => {
    const of = (stature, growth) => bodyOf({ seed: 5, look: { stature } }, { growth });
    for (const growth of [0, 0.3, 0.6, 1]) {
        const plain = bodyOf({ seed: 5 }, { growth }), [long, stocky, tall, small] = ['long', 'stocky', 'tall', 'small'].map((name) => of(name, growth));
        assert.deepEqual(of('nothing', growth), plain);
        assert.deepEqual(bodyOf({ seed: 5, look: null }, { growth }), plain);
        assert.ok(long.neck > plain.neck && long.short >= plain.short && long.belly < plain.belly);
        assert.ok(stocky.belly > plain.belly && stocky.short > plain.short && stocky.neck < plain.neck);
        assert.ok(tall.short < plain.short && small.drawn < 0.9 * plain.drawn);
        for (const { short } of [long, stocky, small]) assert.ok(short <= 48, 'its feet are seen');
        for (const { drawn, neck, short } of [long, stocky, tall, small]) assert.ok(drawn <= 1 && drawn * (780 + neck + Math.max(0, -short)) <= 781, 'it stays inside its picture');
        assert.ok(gaitOf(MOODS.calm, small).seconds < gaitOf(MOODS.calm, stocky).seconds);
    }
    const spots = new Set(Object.values(SHAPES).flat().map(({ at }) => at));
    for (const stature of Object.values(STATURES)) for (const { at } of stature.spots ?? []) assert.ok(spots.has(at), at);
});

test('swelling tears and folds nothing', () => {
    for (const share of [-0.42, 0.5, 1]) for (let x = -3; x < 3; x += 0.05) {
        const [a] = swell([x, 0.3], [[0, 0, 1, share]]), [b] = swell([x + 0.05, 0.3], [[0, 0, 1, share]]);
        assert.ok(b > a, `${share} ${x}`);
    }
});

test('a tired walk is slower than a glad one, and small dragons take shorter steps', () => {
    const body = bodyOf(dragons[0], { growth: 0.5 });
    assert.ok(gaitOf(MOODS.sleepy, body).seconds > 1.6 * gaitOf(MOODS.happy, body).seconds);
    assert.ok(gaitOf(MOODS.calm, bodyOf(dragons[0], { growth: 0 })).step < gaitOf(MOODS.calm, bodyOf(dragons[0], { growth: 1 })).step);
});

test('one mood glides into the next, and the moods themselves stay as they are', () => {
    const calm = { ...MOODS.calm }, motion = createMotion({ mood: 'calm' }, () => 0.5);
    setLook(motion, { mood: 'happy' });
    let before = frameOf(motion).mood.smile;
    for (let i = 0; i < 120; i++) { step(motion, 1 / 60); const { smile } = frameOf(motion).mood; assert.ok(smile >= before && smile - before < 0.1); before = smile; }
    assert.ok(before > MOODS.happy.smile - 0.02);
    assert.deepEqual({ ...MOODS.calm }, calm);
});

test('a dragon gets taller as it grows, first quickly and then slowly', () => {
    const tall = [0, 0.25, 0.5, 0.75, 1].map((growth) => tallOf(growth)), more = tall.slice(1).map((one, i) => one - tall[i]);
    assert.ok(more.every((by, i) => by > 0 && (i === 0 || by < more[i - 1])));
    assert.ok(tall[0] > 0.6 && tall[0] < 0.75);
    assert.equal(tallOf(3), 1);
});

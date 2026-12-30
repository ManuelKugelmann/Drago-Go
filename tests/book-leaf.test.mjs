// How the pages of the dragon book lie: those of the lands and those of single dragons (src/book/leaf/).
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { leafLayout } from '../src/book/leaf/layout.js';
import { edgeOf } from '../src/book/leaf/letter.js';
import { nearLayout } from '../src/book/leaf/near-layout.js';
import { borderOf } from '../src/book/leaf/vines.js';
import { STONE } from '../src/book/land.js';
import { BOOK_LANDS } from '../src/data/bookLands.js';
import { BOOK_LEAVES } from '../src/data/bookLeaves.js';
import { BOOK_LETTERS } from '../src/data/bookLetters.js';
import { BOOK_NATURE } from '../src/data/bookNature.js';
import { CATEGORIES, SPECIES } from '../src/data/dragons.js';

const SCREENS = [[246, 437], [320, 568], [360, 640], [360, 740], [412, 915], [568, 320], [780, 360], [844, 390], [768, 1024], [800, 1280], [1024, 768], [1180, 800], [1920, 1080]];
const box = (left, top, width, height) => ({ left, top, right: left + width, bottom: top + height });
const apart = (a, b) => a.right <= b.left + 0.5 || b.right <= a.left + 0.5 || a.bottom <= b.top + 0.5 || b.bottom <= a.top + 0.5;
const inside = (a, b, by = 0.5) => a.left >= b.left - by && a.top >= b.top - by && a.right <= b.right + by && a.bottom <= b.bottom + by;

test('every land has its vines, and only pictures the game has anyway', () => {
    assert.deepEqual(Object.keys(BOOK_LEAVES).sort(), Object.keys(BOOK_LANDS).sort());
    for (const { art, foot } of Object.values(BOOK_LEAVES)) for (const one of [foot, ...art]) assert.ok(existsSync(new URL(`../public/art/${one}.webp`, import.meta.url)), one);
});

test('on every page nothing covers anything else, on any screen', () => {
    for (const [category, land] of Object.entries(BOOK_LANDS)) for (const [width, height] of SCREENS) {
        const { box: frame, picture, sign, words, places, ways, foot, small } = leafLayout(land, 7, width, height), where = `${category} ${width}x${height}`, tag = small ? 20 : 26;
        const things = {
            wayOut: box(0, 0, 62, 60), words: box(words.left, words.top, words.width, words.height),
            ...(foot && { plant: box(foot.left, foot.bottom - foot.height, foot.width, foot.height) }),
            ...Object.fromEntries(places.map(({ x, y, size }, i) => [`dragon ${i}`, box(x - size / 2, y - size, size, size + tag)])),
            ...Object.fromEntries(ways.map(({ x, y }, i) => [`way ${i}`, box(x - STONE / 2, y - STONE / 2, STONE, STONE)])),
        };
        const names = Object.keys(things);
        names.forEach((a, i) => names.slice(i + 1).forEach((b) => assert.ok(apart(things[a], things[b]), `${where}: ${a} ${JSON.stringify(things[a])} and ${b} ${JSON.stringify(things[b])}`)));
        for (const [name, each] of Object.entries(things)) assert.ok(inside(each, box(0, 0, width, height)), `${where}: ${name} on the screen`);
        places.forEach(({ size }, i) => {
            assert.ok(size >= (width <= 300 ? 50 : 56), `${where}: a dragon of ${size} px`);
            const lies = land.lives[i].does === 'lie', room = { ...frame, bottom: lies ? height : frame.bottom };
            assert.ok(inside(things[`dragon ${i}`], room), `${where}: dragon ${i} in its frame`);
        });
        assert.ok(inside({ ...frame }, { left: picture.left, top: picture.top, right: picture.left + picture.width, bottom: picture.top + picture.height }), `${where}: the painting fills its frame`);
        for (const { ground: y } of places) assert.ok((y - picture.top) / picture.height > (picture.across ? land.across : land).ground, `${where}: stands on the ground`);
        assert.ok(words.width >= 150 && words.height - sign.height >= 60, `${where}: room for the words, ${words.width}x${words.height - sign.height}`);
    }
});

const LETTER = 0.64; // of its size, how wide a bold letter is on the average
test('the names of the dragons stay inside the frame and off each other', () => {
    for (const [category, land] of Object.entries(BOOK_LANDS)) for (const [width, height] of SCREENS) {
        const { box: frame, places, words, ways } = leafLayout(land, 7, width, height), size = width <= 300 ? 12 : Math.min(width, height) >= 700 ? 18 : 14; // as in book.css
        const names = places.map(({ x, y }, i) => { const { name } = SPECIES.find(({ id }) => id === land.lives[i].id), wide = name.length * size * LETTER; return { name, ...box(x - wide / 2, y + 2, wide, size * 1.25) }; });
        names.forEach((a, i) => {
            const where = `${category} ${width}x${height}: ${a.name}`;
            assert.ok(a.left >= frame.left - 0.5 && a.right <= frame.right + 0.5, `${where} crosses the frame`);
            for (const b of names.slice(i + 1)) assert.ok(apart(a, b), `${where} and ${b.name}`);
            assert.ok(apart(a, box(words.left, words.top, words.width, words.height)), `${where} and the words`);
            for (const { x, y } of ways) assert.ok(apart(a, box(x - STONE / 2, y - STONE / 2, STONE, STONE)), `${where} and the ways`);
        });
    }
});

test('dragons not met yet hide side by side, never one behind the other', () => {
    for (const [category, land] of Object.entries(BOOK_LANDS)) for (const [width, height] of SCREENS) {
        const { places } = leafLayout(land, 7, width, height);
        places.forEach((a, i) => places.slice(i + 1).forEach((b) => {
            const far = Math.hypot(a.hidden.x - b.hidden.x, a.hidden.ground - b.hidden.ground);
            assert.ok(far >= Math.min(a.size, b.size) * 0.55, `${category} ${width}x${height}: ${far} px between two of ${a.size} and ${b.size}`);
        }));
    }
});

test('leaves, flowers and gold keep off the picture, the words and the way out; the same page looks the same every time', () => {
    for (const [width, height] of SCREENS) {
        const { plan } = leafLayout(BOOK_LANDS.forest, 7, width, height), border = borderOf(width, height, plan, 3);
        assert.deepEqual(borderOf(width, height, plan, 3), border);
        for (const { x, y } of [...border.drops, ...border.blooms]) assert.ok(!plan.keep.some((k) => x > k.left && x < k.right && y > k.top && y < k.bottom), `${width}x${height}`);
        assert.ok(border.shoots.length >= 3 && border.leaves.length > 20 && border.drops.length > 4, `${width}x${height}: ${border.shoots.length} circles, ${border.leaves.length} leaves, ${border.drops.length} drops`);
    }
});

test('on the page of a dragon nothing covers anything else, and the dragon stands inside its frame', () => {
    for (const [width, height] of SCREENS) {
        const { box: frame, dragon, name, words, crystals, things, small } = nearLayout(width, height), where = `${width}x${height}`;
        const all = { frame: { ...frame, left: frame.left - 6, right: frame.right + 6 }, wayOut: box(0, 0, 62, 60), ...Object.fromEntries(Object.entries({ name, words, crystals, things }).map(([key, one]) => [key, box(one.left, one.top, one.width, one.height)])) }, names = Object.keys(all);
        names.forEach((a, i) => names.slice(i + 1).forEach((b) => assert.ok(apart(all[a], all[b]), `${where}: ${a} ${JSON.stringify(all[a])} and ${b} ${JSON.stringify(all[b])}`)));
        for (const each of names) assert.ok(inside(all[each], box(0, 0, width, height)), `${where}: ${each} on the screen`);
        assert.ok(inside(box(dragon.x - dragon.size / 2, dragon.floor - dragon.size, dragon.size, dragon.size), frame), `${where}: in its frame`);
        assert.ok(dragon.size >= (small ? 90 : 130), `${where}: a dragon of ${dragon.size} px`);
        assert.ok(words.width >= 180 && things.height >= 48, `${where}: words ${words.width} px wide, things ${things.height} px high`);
    }
});

test('the book has something to tell about every dragon, and a drawn first letter for all it writes', () => {
    assert.deepEqual(Object.keys(BOOK_NATURE).sort(), SPECIES.map(({ id }) => id).sort());
    assert.equal(new Set(Object.values(BOOK_NATURE)).size, SPECIES.length);
    for (const { name } of [...SPECIES, ...Object.values(CATEGORIES)]) assert.ok(BOOK_LETTERS[name[0]], name);
});

test('the strokes of the large letters stay in their field and are closed lines round what they draw', () => {
    for (const [letter, strokes] of Object.entries(BOOK_LETTERS)) for (const points of strokes) {
        const edge = edgeOf(points);
        assert.equal(edge.length % 2, 0);
        for (const [x, y] of edge) assert.ok(x > -4 && x < 104 && y > -4 && y < 104, `${letter}: ${x}, ${y}`);
    }
});

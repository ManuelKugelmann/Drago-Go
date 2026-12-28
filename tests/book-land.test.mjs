import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { hidesFor, landLayout, STONE } from '../src/book/land.js';
import { BOOK_LANDS } from '../src/data/bookLands.js';
import { CATEGORIES, SPECIES } from '../src/data/dragons.js';
import { MOODS } from '../src/data/dragonMoods.js';
import { PLACES } from '../src/data/meetings.js';
import { SCENES } from '../src/data/scenes.js';

const SCREENS = [[246, 437], [320, 568], [360, 640], [412, 915], [568, 320], [780, 360], [768, 1024], [1024, 768], [1920, 1080]];
const box = (left, top, width, height) => ({ left, top, right: left + width, bottom: top + height });
const apart = (a, b) => a.right <= b.left + 0.5 || b.right <= a.left + 0.5 || a.bottom <= b.top + 0.5 || b.bottom <= a.top + 0.5;

test('every kind of dragon has a land with its painting, a thing that leads there and two things to hide behind', () => {
    for (const category of Object.keys(CATEGORIES)) {
        assert.ok(BOOK_LANDS[category] && SCENES[category] && PLACES[category].hides.length === 2, category);
        for (const art of [SCENES[category].art, `book/${category}`, ...PLACES[category].hides.map((hide) => hide.art)]) assert.ok(existsSync(new URL(`../public/art/${art}.webp`, import.meta.url)), art);
        assert.equal(SPECIES.filter((species) => species.category === category).length, 4, `four places in the land of ${category}`);
    }
});

test('everybody has a place in its land; one of the two behind flies, one of those in front lies, and there is always one that stands', () => {
    for (const [category, { lives }] of Object.entries(BOOK_LANDS)) {
        assert.deepEqual(lives.map(({ id }) => id).sort(), SPECIES.filter((species) => species.category === category).map(({ id }) => id).sort(), category);
        const does = lives.map((one) => one.does);
        assert.ok(does.slice(0, 2).includes('fly') && does.slice(2).includes('lie') && does.includes('stand'), category);
        assert.ok(!does.slice(2).includes('fly'), `${category}: in front of the others there is no room above`);
        for (const { mood } of lives) assert.ok(MOODS[mood], mood);
    }
});

test('on a narrow screen the ways lead to the neighbours, otherwise to every land', () => {
    assert.deepEqual(landLayout(BOOK_LANDS.ice, 7, 320, 568).ways.map((way) => way.step), [-1, 1]);
    assert.deepEqual(landLayout(BOOK_LANDS.ice, 7, 360, 640).ways.map((way) => way.land), [0, 1, 2, 3, 4, 5, 6]);
});

test('in every land nothing covers anything else, on any screen', () => {
    for (const [category, land] of Object.entries(BOOK_LANDS)) for (const [width, height] of SCREENS) for (const count of [6, 7]) {
        const { picture, sign, places, ways } = landLayout(land, count, width, height), where = `${category} ${width}x${height}, ${count} lands`;
        const things = {
            sign: box(sign.middle - sign.width / 2, sign.top, sign.width, sign.height), wayOut: box(0, 0, 62, 60),
            ...Object.fromEntries(places.map(({ x, y, size }, i) => [`dragon ${i}`, box(x - size / 2, y - size, size, size + 26)])),
            ...Object.fromEntries(ways.map(({ x, y }, i) => [`way ${i}`, box(x - STONE / 2, y - STONE / 2, STONE, STONE)])),
        };
        const names = Object.keys(things);
        names.forEach((a, i) => names.slice(i + 1).forEach((b) => assert.ok(apart(things[a], things[b]), `${where}: ${a} and ${b}`)));
        for (const [name, each] of Object.entries(things)) assert.ok(each.left >= -0.5 && each.top >= -0.5 && each.right <= width + 0.5 && each.bottom <= height + 0.5, `${where}: ${name} on the screen`);
        for (const { size } of places) assert.ok(size >= 56, `${where}: a dragon of ${size} px`);
        assert.ok(picture.left <= 0.5 && picture.top <= 0.5 && picture.left + picture.width >= width - 0.5 && picture.top + picture.height >= height - 0.5, `${where}: the painting fills the screen`);
        for (const { ground: y } of places) assert.ok((y - picture.top) / picture.height > (picture.across ? land.across : land).ground, `${where}: stands on the ground`);
    }
});

test('a window wider than high shows the wide painting of a land that has one, an upright window never', () => {
    for (const [category, land] of Object.entries(BOOK_LANDS)) {
        assert.equal(landLayout(land, 7, 1366, 700).picture.across, !!land.across, category);
        assert.equal(landLayout(land, 7, 390, 780).picture.across, false, category);
        for (const art of land.across?.art ?? []) assert.ok(existsSync(new URL(`../public/art/${art}.webp`, import.meta.url)), art);
    }
});

test('book: no two dragons of a land hide behind the same picture; each picture is there', () => {
    for (const category of Object.keys(CATEGORIES)) for (const many of [1, 2, 3, 4]) {
        const { hides } = PLACES[category], behind = hidesFor(hides, many);
        assert.deepEqual(behind.map(({ kind }) => kind), Array.from({ length: many }, (_, n) => hides[n % 2].art));
        assert.equal(new Set(behind.map(({ art, turned }) => `${art} ${turned}`)).size, many, category);
        for (const { art } of behind) assert.ok(existsSync(new URL(`../public/art/${art}.webp`, import.meta.url)), art);
    }
});

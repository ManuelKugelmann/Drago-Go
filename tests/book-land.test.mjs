import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { hidesFor, waysOf } from '../src/book/land.js';
import { leafLayout } from '../src/book/leaf/layout.js';
import { BOOK_LANDS } from '../src/data/bookLands.js';
import { CATEGORIES, SPECIES } from '../src/data/dragons.js';
import { MOODS } from '../src/data/dragonMoods.js';
import { PLACES } from '../src/data/meetings.js';
import { SCENES } from '../src/data/scenes.js';

test('every kind of dragon has a land with its painting, a thing that leads there and two things to hide behind', () => {
    for (const category of Object.keys(CATEGORIES)) {
        assert.ok(BOOK_LANDS[category] && SCENES[category] && PLACES[category].hides.length === 2, category);
        for (const art of [SCENES[category].art, `book/${category}`, ...PLACES[category].hides.map((hide) => hide.art)]) assert.ok(existsSync(new URL(`../public/art/${art}.webp`, import.meta.url)), art);
        assert.ok([4, 5].includes(SPECIES.filter((species) => species.category === category).length), `four or five places in the land of ${category}`);
    }
});

test('everybody has a place in its land; one of the two behind flies, one of those in front lies, a fifth flies, too, and there is always one that stands', () => {
    for (const [category, { lives }] of Object.entries(BOOK_LANDS)) {
        assert.deepEqual(lives.map(({ id }) => id).sort(), SPECIES.filter((species) => species.category === category).map(({ id }) => id).sort(), category);
        const does = lives.map((one) => one.does);
        assert.ok(does.slice(0, 2).includes('fly') && does.slice(2).includes('lie') && does.includes('stand'), category);
        assert.ok(!does.slice(2, 4).includes('fly'), `${category}: in front of the others there is no room above`);
        if (does.length > 4) assert.ok(does[1] === 'fly' && does[4] === 'fly' && does[0] !== 'fly', `${category}: two in the air, they look at each other`);
        for (const { mood } of lives) assert.ok(MOODS[mood], mood);
    }
});

test('on a narrow screen the ways lead to the neighbours, otherwise to every land', () => {
    assert.deepEqual(waysOf(7, 320, 568).map((way) => way.step), [-1, 1]);
    assert.deepEqual(waysOf(7, 360, 640).map((way) => way.land), [0, 1, 2, 3, 4, 5, 6]);
});

test('a window wider than high shows the wide painting of a land that has one, an upright window never', () => {
    for (const [category, land] of Object.entries(BOOK_LANDS)) {
        assert.equal(leafLayout(land, 7, 1366, 700).picture.across, !!land.across, category);
        assert.equal(leafLayout(land, 7, 390, 780).picture.across, false, category);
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

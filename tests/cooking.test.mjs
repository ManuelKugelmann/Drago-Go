import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MOST_LAID } from '../src/data/cooking.js';
import { cookIn, layoutOf } from '../src/errand/layout.js';
import { chapterOf } from '../src/tasks/chapters.js';
import { GREENS } from '../src/data/foods.js';
import { fireSum, greensSum, soupSum } from '../src/tasks/cooking.js';
import { seeded } from './seeded.mjs';

test('wood and water come out even for every grade and every number of guests, fit the bubble, and lie in a chapter of that grade', () => {
    for (let grade = 0; grade <= 13; grade++) for (let guests = 1; guests <= 5; guests++) for (let seed = 0; seed < 60; seed++) {
        const closed = [[], ['math:times'], ['math:divide', 'math:litres']][seed % 3], random = seeded(seed * 17 + grade * 5 + guests);
        for (const sum of [fireSum({ grade, closed, random }), soupSum({ grade, closed, guests, random })]) {
            const where = `${grade}, ${guests}: ${sum.text} ${sum.how}`;
            assert.ok(Number.isInteger(sum.many) && sum.many >= 2 && sum.many <= MOST_LAID, where);
            assert.ok(sum.text.length <= 96 && sum.how.length <= 72 && !/undefined|NaN/.test(where) && new RegExp(`(= ${sum.many}|also ${sum.many} Scheite)$`).test(sum.how), where);
            assert.ok(sum.chapter === null || chapterOf(sum.chapter, Math.max(1, grade)), where);
            assert.ok(!(closed.includes('math:times') || grade < 2) || !/[·:]/.test(sum.how), where);
        }
    }
});

test('of the vegetables so many go into the pot as are eaten, for every grade', () => {
    for (let grade = 1; grade <= 10; grade++) for (let guests = 1; guests <= 4; guests++) for (let each = guests === 1 ? 2 : 1; each <= 3; each++) for (const good of GREENS) for (const closed of [[], ['math:times'], ['math:divide']]) for (let seed = 0; seed < 6; seed++) {
        const sum = greensSum({ good, guests, each, grade, closed, random: seeded(seed + grade) }), where = `${grade}, ${guests} by ${each}: ${sum.text} ${sum.how}`;
        assert.equal(sum.many, guests * each, where);
        assert.ok(sum.text.length <= 96 && sum.how.length <= 72 && !/undefined|NaN/.test(where) && sum.how.endsWith(`= ${sum.many}`), where);
        assert.ok(sum.chapter === null || chapterOf(sum.chapter, grade), where);
        assert.ok(!(grade < 2 || closed.includes('math:times')) || !/[·:]/.test(sum.how), where);
        assert.ok(!closed.includes('math:divide') || !/ : /.test(sum.how), where);
    }
});

test('they are not always the same', () => {
    for (const grade of [1, 2, 3, 4, 5, 7, 8, 10, 13]) for (const make of [fireSum, (about) => soupSum({ guests: 2, ...about })]) assert.ok(new Set(Array.from({ length: 40 }, (_, seed) => make({ grade, random: seeded(seed) }).text)).size >= 3, String(grade));
});

test('pot, wood, water and all that is laid down lie inside every window, before the dragons, and apart from each other', () => {
    for (const [width, height] of [[360, 640], [390, 780], [412, 915], [768, 1024], [844, 390], [568, 320], [1180, 800], [1280, 800], [1920, 1000]]) for (let many = 1; many <= 4; many++) {
        const place = layoutOf(width, height, many), { pot, wood, water, piece, spots } = cookIn(width, height, place), where = `${width}x${height}, ${many}`;
        assert.ok(piece >= 18 && spots.length >= MOST_LAID, `${where}: ${piece}`);
        const first = Math.min(...spots.map(({ x }) => x)) - piece / 2, last = Math.max(...spots.map(({ x }) => x)) + piece / 2;
        for (const [name, one] of Object.entries({ pot, wood, water })) assert.ok(one.x - one.width / 2 >= -4 && one.x + one.width / 2 <= width + 4 && one.foot <= height, `${where}: ${name} ${JSON.stringify(one)}`);
        assert.ok(first >= 0 && last <= width && spots.at(-1).foot <= height, where);
        assert.ok(Math.abs(wood.x - water.x) >= (wood.width + water.width) / 2 + pot.width - 2, `${where}: the pot stands between them`);
        if (place.across) assert.ok(Math.min(wood.x - wood.width / 2, water.x - water.width / 2) > Math.max(...place.spots.map(({ x }) => x)), where);
        else assert.ok(pot.foot > Math.max(...place.spots.map(({ foot }) => foot)), where);
    }
});

test('the shopping list hangs beside the name and covers nothing the dragons eat, two rows of it over every head', () => {
    for (const [width, height] of [[360, 640], [390, 780], [412, 915], [768, 1024], [800, 1280], [780, 360], [844, 390], [1180, 800], [1280, 800], [1920, 1000]]) for (let many = 1; many <= 4; many++) {
        const { across, spots, sheet } = layoutOf(width, height, many), where = `${width}x${height}, ${many}`, wide = across ? width * 0.52 : width;
        assert.ok(sheet.y + sheet.size <= Math.min(...spots.map(({ foot, tall }) => foot - tall * 1.635)), `${where}: ${JSON.stringify(sheet)}`);
        assert.ok(sheet.size >= 96 && sheet.x >= wide / 2 + 48 && sheet.x + sheet.size <= wide, where);
    }
});

test('one dragon alone is not spoken of as many, and its sum is not the answer itself', () => {
    for (const grade of [1, 2, 3, 4, 5, 8]) for (const closed of [[], ['math:divide'], ['math:times', 'math:divide']]) for (let k = 0; k < 40; k++) {
        const random = () => ((k * 7 + 3) % 40) / 40, both = [soupSum({ guests: 1, grade, closed, random }), greensSum({ good: 'carrot', guests: 1, each: 2 + (k % 2), grade, closed, random })];
        for (const { text, how } of both) {
            assert.doesNotMatch(text, /[Jj]eder?n? |kommen 1 /, text);
            assert.match(how, /[+·:−-]/, `${text} ${how}`);
            assert.doesNotMatch(how, /^1 · /, `${text} ${how}`);
        }
    }
});

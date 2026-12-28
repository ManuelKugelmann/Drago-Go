import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MOST_LAID } from '../src/data/cooking.js';
import { chapterOf } from '../src/tasks/chapters.js';
import { fireSum, soupSum } from '../src/tasks/cooking.js';
import { seeded } from './seeded.mjs';

test('wood and water come out even for every grade and every number of guests, fit the bubble, and lie in a chapter of that grade', () => {
    for (let grade = 0; grade <= 10; grade++) for (let guests = 1; guests <= 5; guests++) for (let seed = 0; seed < 60; seed++) {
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

test('they are not always the same', () => {
    for (const grade of [1, 2, 3, 4, 5, 8]) for (const make of [fireSum, (about) => soupSum({ guests: 2, ...about })]) assert.ok(new Set(Array.from({ length: 40 }, (_, seed) => make({ grade, random: seeded(seed) }).text)).size >= 3, String(grade));
});

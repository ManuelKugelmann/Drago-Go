// The story that is another one every time (games/story/bestiary.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { BOOK_NATURE } from '../src/data/bookNature.js';
import { SPECIES, SUBJECTS } from '../src/data/dragons.js';
import { seeded } from '../src/dragons/random.js';
import { BESTIARY, bestiary } from '../src/games/story/bestiary.js';
import { EACH, newRound, storiesFor } from '../src/games/story/rules.js';

const SEEDS = Array.from({ length: 60 }, (_, seed) => seed), likes = (name) => SUBJECTS[SPECIES.find((one) => one.name === name).subject].name;

test('every page tells of three dragons of its land, and every question has one true answer', () => {
    for (const seed of SEEDS) for (const grade of [1, 2, 3, 4]) {
        const { pages, place } = bestiary(seeded(seed), grade);
        assert.equal(pages.length, 4);
        assert.equal(new Set(place).size, 4);
        for (const [number, { say, asks }] of pages.entries()) {
            assert.ok(existsSync(new URL(`../public/art/${place[number]}.webp`, import.meta.url)), place[number]);
            assert.equal(new Set(say).size, 3);
            for (const [question, at, right, wrong] of asks) {
                const proof = [at].flat().map((sentence) => say[sentence]);
                assert.ok(proof.every(Boolean) && question.endsWith('?') && question.length <= 60, question);
                if (right === undefined) { assert.ok(question.includes(proof[0].split(' ')[0])); continue; }
                assert.equal(new Set([right, ...wrong]).size, wrong.length + 1, question);
                assert.ok(proof.some((sentence) => sentence.includes(right)), question);
                const liked = question.match(/^Wer mag (\S+)\?$/)?.[1], neither = question.match(/weder (\S+) noch (\S+)\?/);
                if (liked) { assert.equal(likes(right), liked); assert.ok(wrong.every((name) => likes(name) !== liked), question); }
                if (neither) { assert.equal(proof.length, 3); assert.ok(!neither.slice(1).includes(likes(right)) && wrong.every((name) => neither.slice(1).includes(likes(name))), question); }
                const does = Object.entries(BOOK_NATURE).find(([, nature]) => question === `Wer ${nature}?`);
                if (does) assert.equal(right, SPECIES.find(({ id }) => id === does[0]).name);
            }
        }
    }
});

test('it is one of the stories of the classes 1 to 4, never the same twice', () => {
    for (const grade of [1, 2, 3, 4]) assert.ok(storiesFor('german', grade).includes(BESTIARY), String(grade));
    for (const [subject, grade] of [['german', 5], ['english', 3], ['italian', 7]]) assert.ok(!storiesFor(subject, grade).includes(BESTIARY));
    assert.ok(new Set(SEEDS.map((seed) => JSON.stringify(bestiary(seeded(seed), 3).pages))).size > SEEDS.length - 3);
    const told = SEEDS.map((seed) => newRound({ subject: 'german', grade: 2, random: seeded(seed) })).find(({ id }) => id === BESTIARY.id);
    assert.ok(told, 'it comes up');
    assert.equal(told.pages.flatMap(({ asks }) => asks).length, told.pages.length * EACH);
    assert.equal(told.place.length, told.pages.length);
});

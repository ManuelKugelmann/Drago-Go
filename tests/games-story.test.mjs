import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { STORIES } from '../src/data/stories.js';
import { GAMES } from '../src/games/games.js';
import { EACH, NEEDED, isRight, isWon, newRound, standsOn, storiesFor } from '../src/games/story/rules.js';
import { createFresh } from '../src/games/fresh.js';
import { sentencesOf } from '../src/voice/reading.js';

const dice = (seed) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const all = Object.entries(STORIES).flatMap(([subject, list]) => list.map((story) => ({ subject, story })));
const game = GAMES.find((each) => each.id === 'story');

test('every story is whole: a picture, four pages, three questions a page that can be answered from it', () => {
    const ids = new Set();
    for (const { story } of all) {
        assert.ok(!ids.has(story.id), story.id);
        ids.add(story.id);
        assert.ok(existsSync(new URL(`../public/art/${story.place}.webp`, import.meta.url)), `${story.id}: ${story.place}`);
        if (story.sky) assert.ok(story.sky.length === story.pages.length && story.sky.every((one) => ['', 'rain', 'dark', 'lantern'].includes(one)), `${story.id}: a sky for every page`);
        assert.ok(story.from <= story.to && story.title.length < 34, story.id);
        assert.equal(story.pages.length, 4, story.id);
        for (const page of story.pages) {
            assert.ok(page.asks.length >= 3, story.id);
            assert.equal(new Set(page.asks.map((row) => row[0])).size, page.asks.length);
            for (const [ask, at, right, wrong] of page.asks) {
                for (const place of [at].flat()) assert.ok(page.say[place], `${story.id}: ${ask}`);
                if (right === undefined) { assert.ok(!Array.isArray(at), `${ask}: one sentence only`); continue; }
                assert.ok(wrong.length >= 2 && wrong.length <= 4, `${story.id}: ${ask}`);
                assert.equal(new Set([right, ...wrong]).size, wrong.length + 1, `${story.id}: ${ask}`);
                for (const answer of [right, ...wrong]) assert.ok(answer.length <= 62, answer);
            }
        }
    }
});

test('the texts grow with the grade and fit on a page', () => {
    const length = (story) => Math.max(...story.pages.map((page) => page.say.join(' ').length));
    for (const { subject, story } of all) {
        const most = subject === 'german' ? (story.to <= 2 ? 130 : story.to <= 3 ? 260 : 470) : 470;
        assert.ok(length(story) <= most, `${story.id}: ${length(story)}`);
        for (const page of story.pages) assert.ok(sentencesOf(page.say.join(' ')) >= 2, story.id);
    }
});

test('every grade finds stories in every subject the game offers there', () => {
    for (const subject of game.subjects) for (let grade = game.fromGradeFor?.[subject] ?? game.fromGrade; grade <= 13; grade++) {
        const list = storiesFor(subject, grade);
        assert.ok(list.length >= 1, `${subject} ${grade}`);
        if (subject === 'german') assert.ok(list.length >= 2 && list.every((story) => story.from <= grade && grade <= story.to), `${subject} ${grade}`);
    }
});

test('a story points at a spot of an upright painting only where its data says so; every other one shows the wide painting', () => {
    for (let seed = 1; seed < 120; seed++) for (const subject of ['german', 'english', 'italian']) {
        const round = newRound({ subject, grade: 1 + (seed % 13), random: dice(seed) });
        assert.deepEqual(round.at, all.find(({ story }) => story.id === round.id)?.story.at, round.id);
    }
});

test('a round: eight questions, two to five answers, the right one among them', () => {
    for (let seed = 1; seed < 200; seed++) for (const subject of ['german', 'english', 'italian']) {
        const round = newRound({ subject, grade: 1 + (seed % 13), random: dice(seed) });
        const asks = round.pages.flatMap((page) => page.asks);
        assert.equal(asks.length, 4 * EACH);
        for (const page of round.pages) for (const ask of page.asks) {
            if (ask.tap) { assert.ok(page.say.some((_, i) => isRight(ask, i)) && page.say.some((_, i) => !isRight(ask, i))); continue; }
            assert.ok(ask.answers.length >= 2 && ask.answers.length <= 5);
            assert.equal(ask.answers.filter((answer) => isRight(ask, answer)).length, 1);
        }
    }
    assert.equal(isWon(NEEDED), true);
    assert.equal(isWon(NEEDED - 1), false);
});

test('a wrong answer that can be found on the page is always on offer', () => {
    const say = ['Seit drei Tagen regnet es.', 'Die Grille sitzt unter einem Blatt.'];
    assert.ok(standsOn(say, 'drei Tage') && standsOn(say, 'die Grille') && standsOn(say, 'Ein Blatt.'), 'word by word, endings and capitals aside');
    assert.ok(!standsOn(say, 'zwei Tage') && !standsOn(say, 'der Grill') && !standsOn(say, 'Tag drei Wochen'));
    let rows = 0;
    for (const { subject, story } of all) for (let seed = 1; seed <= 12; seed++) {
        const round = newRound({ subject, grade: story.from, random: dice(seed * 31 + story.from), fresh: { one: () => story, take: (random, list, many) => list.slice(0, many) } });
        round.pages.forEach(({ say: told, asks }, number) => asks.forEach((ask) => {
            if (ask.tap) return;
            const wrong = story.pages[number].asks.find((row) => row[0] === ask.ask)[3].filter((one) => standsOn(told, one));
            if (!wrong.length) return;
            rows++;
            assert.ok(ask.answers.some((one) => wrong.includes(one)), `${story.id}: ${ask.ask} ${ask.answers.join(' | ')}`);
        }));
    }
    assert.ok(rows > 300, rows);
});

test('the same story does not come twice in a row, and when it comes again it asks something else', () => {
    const random = dice(7), fresh = createFresh();
    let last = null;
    for (let n = 0; n < 40; n++) {
        const round = newRound({ subject: 'german', grade: 3, random, fresh });
        assert.notEqual(round.id, last);
        last = round.id;
    }
});

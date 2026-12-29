import test from 'node:test';
import assert from 'node:assert/strict';
import { feed, newRecord, taskSolved } from '../src/care/care.js';
import { homeCards } from '../src/home/view.js';
import { asksToShop, isCured, needSigns, wantsBerry } from '../src/base/needs.js';
import { GLAD } from '../src/data/base.js';

const DAY = 24 * 60 * 60 * 1000, NOW = 100 * DAY;
const friend = { id: 'a', name: 'Mila', category: 'ice', subject: 'math', since: 0 };
const cardOf = (fedDaysAgo, taskDaysAgo) => homeCards([friend], { a: { fedAt: NOW - fedDaysAgo * DAY, taskAt: NOW - taskDaysAgo * DAY } }, NOW)[0];

test('a dragon shows what it is missing, and nothing when it is well', () => {
    assert.deepEqual(needSigns(cardOf(0.2, 0.2)), { berry: false, slate: false, resting: false });
    assert.deepEqual(needSigns(cardOf(2, 0.2)), { berry: true, slate: false, resting: false });
    assert.deepEqual(needSigns(cardOf(0.2, 2)), { berry: false, slate: true, resting: false });
    assert.deepEqual(needSigns(cardOf(2, 2.2)), { berry: true, slate: true, resting: false });
    assert.deepEqual(needSigns(cardOf(5, 5)), { berry: true, slate: true, resting: true });
    assert.deepEqual(needSigns(cardOf(5, 0.2)), { berry: true, slate: false, resting: true });
    assert.deepEqual(needSigns(cardOf(0.2, 5)), { berry: false, slate: true, resting: true });
});

test('every dragon that is not well shows at least one sign, a well one never', () => {
    for (let fed = 0; fed <= 4; fed += 0.05) {
        for (let task = 0; task <= 4; task += 0.05) {
            const card = cardOf(fed, task), signs = needSigns(card);
            assert.equal(signs.berry || signs.slate, card.mood !== 'happy', `${fed}/${task} ${card.mood}`);
        }
    }
});

test('one berry and one task and it rests no longer; the sign for learning goes with five', () => {
    let record = { ...newRecord(friend) };
    const cardNow = () => homeCards([friend], { a: record }, NOW)[0];
    const before = cardNow();
    assert.equal(before.mood, 'sick');
    assert.match(before.says, /Beere.*Aufgabe/);
    record = feed(record, NOW);
    assert.deepEqual(needSigns(cardNow()), { berry: false, slate: true, resting: true });
    assert.match(cardNow().says, /Aufgabe/);
    assert.doesNotMatch(cardNow().says, /Beere/);
    assert.ok(!isCured(before.mood, cardNow().mood));
    record = taskSolved(record, NOW);
    assert.deepEqual(needSigns(cardNow()), { berry: false, slate: true, resting: false });
    assert.ok(isCured(before.mood, cardNow().mood));
    for (let more = 0; more < 4; more++) record = taskSolved(record, NOW);
    assert.deepEqual(needSigns(cardNow()), { berry: false, slate: false, resting: false });
    assert.ok(!isCured('happy', 'happy') && !isCured(undefined, 'happy') && !isCured('curious', 'hungry'));
});

test('no line a resting dragon says frightens or blames', () => {
    for (const [fed, task] of [[5, 5], [5, 0.2], [0.2, 5], [2, 0.2], [0.2, 2]]) {
        assert.doesNotMatch(cardOf(fed, task).says, /krank|schlecht|allein|vergessen|nicht gut|lange/i);
    }
});

test('wantsBerry finds the dragon that waits for a berry', () => {
    assert.equal(wantsBerry([cardOf(0.2, 2), cardOf(0.2, 0.2)]), undefined);
    assert.equal(wantsBerry([cardOf(0.2, 2), cardOf(2, 0.2)]).mood, 'hungry');
});

test('a dragon that got what it needed says so in words of its own: only one that was worn out is "wieder munter"', () => {
    const days = [0.2, 2, 5], moods = new Set(days.flatMap((fed) => days.map((task) => cardOf(fed, task).mood)));
    assert.deepEqual([...moods].filter((mood) => mood !== 'happy').sort(), Object.keys(GLAD).sort());
    for (const [mood, says] of Object.entries(GLAD)) assert.equal(/munter/.test(says), mood === 'sick', says);
});

test('who is worn out or would like to learn says that before it asks to go shopping; a hungry one asks when the basket has nothing for it', () => {
    const [well, hungry, curious, worn] = [cardOf(0.2, 0.2), cardOf(2, 0.2), cardOf(0.2, 2), cardOf(5, 5)];
    assert.deepEqual([well, hungry, curious, worn].map(({ mood }) => mood), ['happy', 'hungry', 'curious', 'sick']);
    assert.deepEqual([well, hungry, curious, worn].map((card) => asksToShop(card, true)), [true, false, false, false]);
    assert.deepEqual([well, hungry, curious, worn].map((card) => asksToShop(card, false)), [true, true, false, false]);
});

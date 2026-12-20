import test from 'node:test';
import assert from 'node:assert/strict';
import { CLOCKS, NEEDED, dialOf, handAngles, inDigits, inWords, isRead, isSet, isWon, moved, newRound, withHourAt, withMinuteAt } from '../src/games/clock/rules.js';
import { seeded } from './seeded.mjs';

test('times are said the way people say them, for every five minutes', () => {
    const said = Array.from({ length: 12 }, (_, i) => inWords(2 * 60 + i * 5));
    assert.deepEqual(said, ['2 Uhr', '5 nach 2', '10 nach 2', 'Viertel nach 2', '20 nach 2', '5 vor halb 3', 'halb 3', '5 nach halb 3', '20 vor 3', 'Viertel vor 3', '10 vor 3', '5 vor 3']);
    assert.equal(inWords(0), '12 Uhr');
    assert.equal(inWords(12 * 60 + 30), 'halb 1');
    assert.equal(inWords(11 * 60 + 45), 'Viertel vor 12');
    assert.equal(inWords(14 * 60 + 30), 'halb 3', 'after noon the dial says the same');
    assert.equal(inDigits(7 * 60 + 5), '7:05 Uhr');
    assert.equal(inDigits(15 * 60 + 30), '15:30 Uhr');
    assert.equal(inDigits(0), '0:00 Uhr');
});

test('the hands point where they should; the hour hand creeps on with the minutes', () => {
    assert.deepEqual(handAngles(0), { minute: 0, hour: 0 });
    assert.deepEqual(handAngles(3 * 60), { minute: 0, hour: 90 });
    assert.deepEqual(handAngles(6 * 60 + 30), { minute: 180, hour: 195 });
    assert.equal(dialOf(15 * 60 + 30), 3 * 60 + 30);
});

test('pulling the minute hand snaps to the step and takes the hour along over the twelve', () => {
    assert.equal(withMinuteAt(3 * 60, 88, 5), 3 * 60 + 15);
    assert.equal(withMinuteAt(3 * 60, 100, 15), 3 * 60 + 15);
    assert.equal(withMinuteAt(3 * 60, 100, 30), 3 * 60 + 30);
    assert.equal(withMinuteAt(3 * 60 + 55, 2, 5), 4 * 60, 'forwards over the twelve');
    assert.equal(withMinuteAt(3 * 60 + 5, 330, 5), 2 * 60 + 55, 'backwards over the twelve');
    assert.equal(withMinuteAt(11 * 60 + 50, 358, 5), 0, 'from before twelve to twelve');
    assert.equal(withMinuteAt(5, 300, 5), 11 * 60 + 50, 'backwards from after twelve');
    assert.equal(withMinuteAt(3 * 60 + 20, 120, 5), 3 * 60 + 20, 'no move, no change');
    // a full turn of the hand in small pulls is one hour
    let dial = 2 * 60;
    for (let angle = 30; angle <= 360; angle += 30) dial = withMinuteAt(dial, angle, 5);
    assert.equal(dial, 3 * 60);
});

test('pulling the hour hand changes the hour and keeps the minutes; the buttons move the time', () => {
    assert.equal(withHourAt(3 * 60 + 30, 105 + 60), 5 * 60 + 30);
    assert.equal(withHourAt(3 * 60, 0), 0);
    assert.equal(withHourAt(3 * 60 + 45, 352), 11 * 60 + 45);
    assert.equal(moved(11 * 60 + 55, 5), 0);
    assert.equal(moved(0, -5), 11 * 60 + 55);
    assert.equal(moved(60, 60), 120);
});

test('a round has eight different clocks, half to set and half to read, fitting the grade', () => {
    for (let grade = 1; grade <= 6; grade++) {
        const random = seeded(grade);
        const step = grade === 1 ? 30 : grade === 2 ? 15 : 5;
        let afternoons = 0;
        for (let i = 0; i < 60; i++) {
            const round = newRound({ grade, random });
            assert.equal(round.length, CLOCKS);
            assert.equal(new Set(round.map((item) => item.time)).size, CLOCKS);
            assert.equal(round.filter((item) => item.mode === 'set').length, CLOCKS / 2);
            for (const item of round) {
                assert.equal(item.time % step, 0, `grade ${grade}: ${item.answer}`);
                assert.equal(item.answer, inDigits(item.time));
                if (item.time >= 720) afternoons += 1;
                if (item.mode === 'read') {
                    assert.equal(item.choices.length, 3);
                    assert.equal(new Set(item.choices).size, 3, item.choices.join());
                    assert.deepEqual(item.choices.filter((choice) => isRead(item, choice)), [item.answer]);
                    for (const choice of item.choices) assert.match(choice, /^\d{1,2}:\d\d Uhr$/);
                    if (item.time >= 720) assert.ok(item.choices.every((choice) => Number(choice.split(':')[0]) >= 12), item.choices.join());
                } else {
                    assert.ok(item.shown === item.answer || item.shown === inWords(item.time));
                    if (item.time >= 720) assert.equal(item.shown, item.answer, 'times after noon are given in digits');
                    assert.ok(!isSet(item, item.start), 'the clock already stands right');
                    assert.ok(isSet(item, item.time) && isSet(item, dialOf(item.time)));
                    assert.equal(item.start % step === 0 || item.start % 30 === 0, true);
                }
            }
        }
        if (grade <= 2) assert.equal(afternoons, 0); else assert.ok(afternoons > 60);
    }
});

test('six of eight win; pressing through without thinking does not', () => {
    assert.ok(isWon(NEEDED) && !isWon(NEEDED - 1));
    const random = seeded(99);
    let won = 0;
    for (let i = 0; i < 2000; i++) {
        const right = newRound({ grade: 3, random }).filter((item) => (item.mode === 'read'
            ? isRead(item, item.choices[Math.floor(random() * 3)])
            : isSet(item, moved(item.start, Math.floor(random() * 144) * 5)))).length;
        if (isWon(right)) won += 1;
    }
    assert.ok(won / 2000 < 0.01, `random pressing wins ${won / 2000}`);
});

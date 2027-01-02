import test from 'node:test';
import assert from 'node:assert/strict';
import { bedtimeOf, childsBedtime, childsEvening, eveningOf, hintDue, sleepiness, isEarly } from '../src/care/bedtime.js';
import { EARLY, EVENING } from '../src/data/evening.js';

const GRADES = Array.from({ length: 13 }, (_, i) => i + 1);

test('older children go to bed later, and never too late', () => {
    for (const grade of GRADES.slice(1)) assert.ok(childsBedtime(grade) >= childsBedtime(grade - 1));
    assert.equal(childsBedtime(1), 19.5);
    assert.equal(childsBedtime(13), 22.5);
    for (const odd of [undefined, 0, 'x', 99]) assert.ok(childsBedtime(odd) >= 19.5 && childsBedtime(odd) <= 22.5);
});

test('little dragons sleep first, old ones last', () => {
    for (const grade of GRADES) {
        assert.ok(bedtimeOf(grade, 0) < bedtimeOf(grade, 0.5) && bedtimeOf(grade, 0.5) < bedtimeOf(grade, 1));
        assert.ok(bedtimeOf(grade, 0) >= 18, 'nobody sleeps in the afternoon');
        assert.ok(bedtimeOf(grade, 1) <= 23);
    }
});

test('a dragon is awake by day, yawns in the evening and sleeps through the night', () => {
    for (const growth of [0, 0.4, 1]) {
        assert.equal(sleepiness(12, 3, growth), 'awake');
        assert.equal(sleepiness(bedtimeOf(3, growth) - 0.2, 3, growth), 'tired');
        assert.equal(sleepiness(childsBedtime(3) - 0.4, 3, growth) === 'awake', false, 'soon it is bedtime for the child: nobody plays any more');
        for (const hour of [23.5, 0, 3, 6.4]) assert.equal(sleepiness(hour, 3, growth), 'asleep');
        assert.equal(sleepiness(6.5, 3, growth), 'awake');
    }
    assert.equal(sleepiness(19, 1, 0), 'asleep');
    assert.equal(sleepiness(18.9, 1, 1), 'awake');
    assert.equal(sleepiness(19, 1, 1), 'tired');
    assert.equal(sleepiness(19, 9, 0), 'awake');
});

test("the child's evening", () => {
    assert.equal(childsEvening(16, 1), 'day');
    assert.equal(childsEvening(19.1, 1), 'soon');
    assert.equal(childsEvening(19.6, 1), 'late');
    assert.equal(childsEvening(19.6, 9), 'day');
    assert.equal(childsEvening(2, 9), 'late');
});

test('it is said once when it is soon and once when it is late', () => {
    assert.equal(hintDue(null, 5, 'day'), false);
    assert.equal(hintDue(null, 5, 'soon'), true);
    assert.equal(hintDue({ evening: 5, how: 'soon' }, 5, 'soon'), false);
    assert.equal(hintDue({ evening: 5, how: 'soon' }, 5, 'late'), true);
    assert.equal(hintDue({ evening: 5, how: 'late' }, 5, 'soon'), false);
    assert.equal(hintDue({ evening: 5, how: 'late' }, 6, 'soon'), true);
});

test('after midnight it is still the same evening', () => {
    const night = Date.UTC(2026, 0, 10, 22, 0), after = Date.UTC(2026, 0, 11, 1, 0), next = Date.UTC(2026, 0, 11, 20, 0);
    assert.equal(eveningOf(night), eveningOf(after));
    assert.equal(eveningOf(night) + 1, eveningOf(next));
    assert.equal(eveningOf(Date.UTC(2026, 0, 10, 23, 30), -60), eveningOf(Date.UTC(2026, 0, 10, 19), -60));
});

test('who is up before the dragons is not told to wait until tomorrow', () => {
    for (const hour of [20, 23.5, 0, 2, 3.9, 6.5, 12]) assert.ok(!isEarly(hour), `${hour}`);
    for (const hour of [4, 5.5, 6.4]) assert.ok(isEarly(hour) && sleepiness(hour, 2, 0.5) === 'asleep', `${hour}`);
    const said = (words) => [words.asleep, words.garden, words.home.late, words.start.asleep, words.map.late];
    for (const line of said(EARLY)) assert.ok(/schlafen noch|schläft noch/.test(line) && !/morgen|Nacht|schon/.test(line), line);
    assert.equal(said(EVENING).filter((line) => line.includes('morgen')).length, 4);
    assert.deepEqual(Object.keys(EARLY).sort(), Object.keys(EVENING).sort());
});

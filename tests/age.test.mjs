import { test } from 'node:test';
import assert from 'node:assert/strict';
import { AGES, ageOn, bedYearAt, classesAt } from '../src/storage/age-value.js';
import { childsBedtime } from '../src/care/bedtime.js';
import { GRADES } from '../src/storage/grade-value.js';

test('a child gets older on the device without a date of birth', () => {
    assert.equal(ageOn({ years: 8, day: 1000 }, 1000), 8);
    assert.equal(ageOn({ years: 8, day: 1000 }, 1364), 8);
    assert.equal(ageOn({ years: 8, day: 1000 }, 1365), 9);
    assert.equal(ageOn({ years: 8, day: 1000 }, 10), 8); // a clock that was set back makes nobody younger
    assert.equal(ageOn({ years: 17, day: 0 }, 9999), AGES.at(-1));
    for (const broken of [null, undefined, 8, { years: 3, day: 1 }, { years: 8 }, { years: '8', day: 1 }]) assert.equal(ageOn(broken, 1000), null);
});

test('the class is proposed from the age', () => {
    assert.deepEqual(classesAt(8), [2, 3]);
    assert.deepEqual(classesAt(6), [1]);
    assert.deepEqual(classesAt(5), [1]);
    assert.deepEqual(classesAt(18), [12, 13]);
    for (const age of AGES) for (const grade of classesAt(age)) assert.ok(GRADES.includes(grade));
});

test('older children go to bed later', () => {
    const beds = AGES.map((age) => childsBedtime(bedYearAt(age)));
    assert.deepEqual(beds, beds.toSorted((a, b) => a - b));
    assert.deepEqual([beds[1], beds.at(-1)], [19.5, 22.5]);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { GRADES, classColumns, validGrade } from '../src/storage/grade-value.js';

test('all classes stand on one page, and no line is lower than a finger needs', () => {
    assert.equal(classColumns(429), 2, 'a phone held upright');
    for (let high = 100; high < 900; high += 20) assert.ok(high / Math.ceil(GRADES.length / classColumns(high)) >= 48, `${high} px`);
    assert.equal(classColumns(0), GRADES.length, 'before the page is laid out');
});

test('what is no class counts as not chosen yet', () => {
    for (const grade of GRADES) assert.equal(validGrade(grade), grade);
    for (const odd of [null, undefined, 0, 14, '3', 2.5]) assert.equal(validGrade(odd), null);
});

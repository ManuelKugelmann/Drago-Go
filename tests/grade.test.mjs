import test from 'node:test';
import assert from 'node:assert/strict';
import { SCHOOLS } from '../src/data/schools.js';
import { GRADES, className, columnsFor, goesOn, schoolFor, schoolOf, validGrade } from '../src/storage/grade-value.js';

test('all schools and all classes of one stand on one page, and no line is lower than a finger needs', () => {
    assert.equal(columnsFor(6, 429), 1, 'a phone held upright');
    for (const many of [SCHOOLS.length, ...SCHOOLS.map(({ classes }) => classes.length)]) {
        for (let high = 100; high < 900; high += 20) assert.ok(high / Math.ceil(many / columnsFor(many, high)) >= 48, `${many} on ${high} px`);
        assert.equal(columnsFor(many, 0), many, 'before the page is laid out');
    }
});

test('what is no class counts as not chosen yet', () => {
    for (const grade of GRADES) assert.equal(validGrade(grade), grade);
    for (const odd of [null, undefined, 0, 14, '3', 2.5]) assert.equal(validGrade(odd), null);
});

test('a save without a school, or with one that does not have its class, belongs to Grundschule or Gymnasium', () => {
    for (const odd of [null, undefined, 'university']) for (const grade of GRADES) assert.equal(schoolFor(odd, grade), grade <= 4 ? 'primary' : 'gymnasium');
    assert.equal(schoolFor('mittelschule', 11), 'gymnasium');
    assert.equal(schoolFor('primary', 6), 'gymnasium');
    assert.equal(schoolFor('adult', 8), 'gymnasium');
    for (const { id, classes } of SCHOOLS) for (const grade of classes) assert.equal(schoolFor(id, grade), id);
});

test('a new school year brings the next class, after the fourth at another school, after the last none, and none to adults', () => {
    assert.deepEqual([goesOn('primary', 4), goesOn('mittelschule', 9), goesOn('mittelschule', 10), goesOn('realschule', 10), goesOn('gymnasium', 10), goesOn('gymnasium', 13)], [true, true, false, false, true, false]);
    for (const grade of schoolOf('adult').classes) assert.ok(!goesOn('adult', grade));
});

test('a class is called by its number, the level of an adult by its name', () => {
    assert.deepEqual([className('realschule', 7), className(null, 3), className('adult', 7), className('adult', 10)], ['7. Klasse', '3. Klasse', 'Grundlagen', 'Erweitert']);
});

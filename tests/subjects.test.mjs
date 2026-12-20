// Which subjects a child learns, and what a dragon asks when its subject is switched off.
import test from 'node:test';
import assert from 'node:assert/strict';
import { defaultSubjects, subjectsFor, askedSubject, SWITCHES, CHOICE_FROM_GRADE } from '../src/storage/subjects-value.js';
import { setLearned, asked, likes } from '../src/storage/learned.js';
import { gamesFor } from '../src/games/games.js';
import { SUBJECTS } from '../src/data/dragons.js';

test('defaults: English from grade 3, Italian off', () => {
    assert.deepEqual(defaultSubjects(1), { english: false, italian: false });
    assert.deepEqual(defaultSubjects(2), { english: false, italian: false });
    for (let grade = 3; grade <= 13; grade++) assert.deepEqual(defaultSubjects(grade), { english: true, italian: false });
});

test('every switch is a subject a dragon can have', () => {
    for (const { id } of SWITCHES) assert.ok(SUBJECTS[id], id);
});

test('an old save without a choice gets the defaults; a choice is kept; broken parts fall back', () => {
    assert.deepEqual(subjectsFor(null, 5), { english: true, italian: false });
    assert.deepEqual(subjectsFor({ english: false, italian: true }, 5), { english: false, italian: true });
    assert.deepEqual(subjectsFor({ english: 'yes' }, 5), { english: true, italian: false });
    assert.deepEqual(subjectsFor('broken', 8), { english: true, italian: false });
});

test('grades without a choice never learn a foreign language, whatever is stored', () => {
    for (let grade = 1; grade < CHOICE_FROM_GRADE; grade++) assert.deepEqual(subjectsFor({ english: true, italian: true }, grade), { english: false, italian: false });
});

test('a dragon asks its own subject when it is learned, maths or German otherwise', () => {
    const none = { english: false, italian: false };
    const both = { english: true, italian: true };
    assert.equal(askedSubject('math', none), 'math');
    assert.equal(askedSubject('german', none), 'german');
    assert.equal(askedSubject('english', both), 'english');
    assert.equal(askedSubject('italian', both), 'italian');
    assert.equal(askedSubject('english', none), 'math');
    assert.equal(askedSubject('italian', none), 'german');
    assert.equal(askedSubject('italian', undefined), 'german');
    assert.equal(askedSubject('unknown', none), 'unknown');
});

test('the games offered follow the subject that is asked', () => {
    const italian = { subject: 'italian' };
    try {
        setLearned({ english: true, italian: true });
        assert.equal(asked('italian'), 'italian');
        const own = gamesFor(italian, 8).map((game) => game.id);
        setLearned({ english: true, italian: false });
        assert.equal(asked('italian'), 'german');
        assert.equal(likes('italian'), 'übt heute Deutsch mit dir');
        assert.equal(likes('english'), 'mag Englisch');
        assert.deepEqual(gamesFor(italian, 8).map((game) => game.id), gamesFor({ subject: 'german' }, 8).map((game) => game.id));
        assert.ok(own.length > 0);
        assert.ok(gamesFor({ subject: 'english' }, 8).length > 0);
    } finally {
        setLearned(null);
    }
    assert.equal(asked('italian'), 'italian'); // before the grade is known nothing is switched
});

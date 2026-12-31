// The fourth and fifth answers of the language tasks (src/data/tasks/more.js): games offer them beside the three others, so each must be wrong and new.
import test from 'node:test';
import assert from 'node:assert/strict';
import { LANGUAGE_KINDS } from '../src/data/tasks/index.js';
import { CLOSED, MORE } from '../src/data/tasks/more.js';
import { ambiguous } from '../src/tasks/oneRight.js';
import { newTask } from '../src/tasks/tasks.js';
import { seeded } from './seeded.mjs';

const wordOf = (item) => item.word ?? item.text, askedOf = (item) => `${item.asks ?? ''} ${wordOf(item)}`;

test('every row belongs to an item, and every item of these kinds has two more wrong answers', () => {
    for (const [id, list] of Object.entries(MORE)) {
        const items = LANGUAGE_KINDS[id].items;
        assert.deepEqual([...list.keys()].sort(), [...new Set(items.map(wordOf))].sort(), id);
        for (const item of items) {
            const more = list.get(wordOf(item)), all = [...item.forms, ...more], right = items.filter((each) => wordOf(each) === wordOf(item)).map((each) => each.forms[0]);
            assert.equal(more.length, 2, `${id}: ${wordOf(item)}`);
            assert.equal(new Set(all).size, 5, `${id}: ${all}`);
            for (const each of more) assert.ok(each && each.length <= 18 && !right.includes(each), `${id}: ${each}`);
        }
    }
});

test('in a closed set no answer is right for the question of another one', () => {
    for (const id of CLOSED) {
        const rightFor = new Map();
        for (const item of LANGUAGE_KINDS[id].items) rightFor.set(askedOf(item), new Set([...(rightFor.get(askedOf(item)) ?? []), item.forms[0]]));
        for (const [asked, right] of rightFor) assert.equal(right.size, 1, `${id}: ${asked}`);
        assert.ok(new Set(LANGUAGE_KINDS[id].items.flatMap((item) => item.forms)).size >= 4, id);
    }
});

test('a made-up plural is not the right one of another word, and a wrong rhyme does not rhyme', () => {
    const plurals = new Set(LANGUAGE_KINDS.plural.items.map(({ forms }) => forms[0]));
    for (const more of MORE.plural.values()) for (const each of more) assert.ok(!plurals.has(each), each);
    const tail = (word) => /[aeiouäöüy]+[^aeiouäöüy]*(?:e[nl]?|er)?$/i.exec(word)[0].toLowerCase();
    for (const [word, more] of MORE.rhyme) for (const each of more) assert.notEqual(tail(each), tail(word), `${word} ${each}`);
});

test('drawn tasks: `more` is never among the three, and with it one answer is right still', () => {
    let with4 = 0, drawn = 0;
    for (const subject of ['german', 'english', 'italian']) for (let grade = 1; grade <= 13; grade++) {
        const random = seeded(grade * 7 + subject.length);
        for (let i = 0; i < 250; i++) {
            const task = newTask({ subject, grade, random });
            if (task.input !== 'choice') continue;
            assert.equal(task.choices.length, new Set(task.choices).size);
            drawn++;
            if (!task.more) continue;
            with4++;
            assert.ok(task.more.length <= 2 && task.more.every((each) => !task.choices.includes(each) && !task.also?.includes(each)), JSON.stringify(task));
            if (!ambiguous(task)) assert.ok(!ambiguous({ ...task, choices: [...task.choices, ...task.more] }), JSON.stringify(task));
        }
    }
    assert.ok(with4 > drawn * 0.45, `${with4} of ${drawn}`);
});

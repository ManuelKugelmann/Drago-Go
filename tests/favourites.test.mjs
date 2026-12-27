import assert from 'node:assert/strict';
import { test } from 'node:test';
import { drawn, retied } from '../src/care/favourites.js';
import { RIBBONS, RIBBON_TEXT } from '../src/data/ribbons.js';
import { CATEGORIES } from '../src/data/dragons.js';
import { bookPages } from '../src/book/pages.js';

const friends = [{ id: 'a', species: 'frostling' }, { id: 'b', species: 'frostling' }, { id: 'c', species: 'moosruecken' }];

test('a ribbon is tied and taken off again, and nothing else changes', () => {
    const tied = retied(friends, 'b');
    assert.deepEqual(tied, [friends[0], { ...friends[1], ribbon: true }, friends[2]]);
    assert.deepEqual(retied(tied, 'b'), friends);
    assert.deepEqual(retied(friends, 'nobody'), friends);
});

test('who wears a ribbon is drawn more often, the others are drawn, too', () => {
    const count = { a: 0, b: 0, c: 0 }, tied = retied(friends, 'b');
    for (let i = 0; i < 500; i++) count[drawn(tied, i / 500, 3).id] += 1;
    assert.deepEqual(count, { a: 100, b: 300, c: 100 });
    assert.equal(drawn(friends, 0.999999, 3).id, 'c');
    assert.equal(drawn([], 0.5, 3), undefined);
});

test('in the book the one with a ribbon stands for its kind', () => {
    const shown = (list) => bookPages(list, { a: { xp: 900 } }).pages.find(({ category }) => category === 'ice').entries.find((one) => one.known).dragon.id;
    assert.equal(shown(friends), 'a');
    assert.equal(shown(retied(friends, 'b')), 'b');
});

test('every land has a colour, and the words are short', () => {
    assert.deepEqual(Object.keys(RIBBONS).sort(), Object.keys(CATEGORIES).sort());
    for (const text of [RIBBON_TEXT.tied, RIBBON_TEXT.loose]) assert.ok(text.length < 48);
});

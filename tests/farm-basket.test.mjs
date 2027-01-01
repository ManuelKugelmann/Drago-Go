import assert from 'node:assert/strict';
import test from 'node:test';
import { FOODS } from '../src/data/foods.js';
import { basketLine } from '../src/farm/basket.js';

test('the basket tells what there is most of, and never counts what is not there', () => {
    assert.equal(basketLine(0, {}), 'Der Korb ist noch leer.');
    assert.equal(basketLine(1, { carrot: 0 }), 'Im Korb: 1 Beere.');
    assert.equal(basketLine(5, { carrot: 2 }), 'Im Korb: 5 Beeren und 2 Karotten.');
    assert.equal(basketLine(5, { carrot: 2, potato: 9 }), 'Im Korb: 9 Kartoffeln, 5 Beeren und 2 Karotten.');
    assert.equal(basketLine(5, { carrot: 2, potato: 9, tomato: 1 }), 'Im Korb: 9 Kartoffeln, 5 Beeren, 2 Karotten und noch mehr.');
});

test('whatever a dragon eats can lie in it, and the line fits into a bubble', () => {
    for (const id of Object.keys(FOODS)) assert.match(basketLine(0, { [id]: 3 }), /^(Im Korb: 3 \S+( \S+)?|Im Korb liegt etwas Besonderes)\.$/, id);
    assert.ok(basketLine(17, Object.fromEntries(Object.keys(FOODS).map((id, i) => [id, 10 + i]))).length <= 80);
});

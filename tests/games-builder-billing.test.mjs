// The bill of a bridge within a budget, as the screen asks it (src/games/builder/billing.js): when it is due, what is written, what the dragon
// says to it, and that a bill is never settled without having been worked out or shown.
import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS } from '../src/data/builder.js';
import { createBilling, isBill } from '../src/games/builder/billing.js';
import { billFor, budgetOf, costsFor, money } from '../src/games/builder/budget.js';
import { brace } from '../src/games/builder/hint.js';
import { STEEL, join, takeStrut } from '../src/games/builder/site.js';
import { decked, decksOf, strutPairs } from './builder-static.mjs';

function setUp(grade, struts = null) {
    const plain = LEVELS.find(({ id }) => id === 'hang'), level = { ...plain, room: 4 }, site = decked(level, [...decksOf(plain).values()][0]), costs = costsFor(grade);
    brace(site);
    const budget = budgetOf(site, costs);
    if (struts !== null) site.struts = site.struts.slice(0, struts);
    const model = { site, bill: { costs, budget, paid: null, done: false, missed: false, told: null } }, heard = { said: [], sounds: [], departed: [], changed: 0 };
    const billing = createBilling({ model, say: (line) => heard.said.push(line), sound: (name) => heard.sounds.push(name), changed: () => { heard.changed += 1; }, depart: (line) => heard.departed.push(line) });
    return { model, heard, billing, site, costs, budget };
}
const tick = () => new Promise((done) => setTimeout(done, 0));

test('the bill is due at "Los!" for the struts as they stand, written once, and then the drive begins with what is left', () => {
    const { model, heard, billing, site, costs, budget } = setUp(3), bill = billFor(site, costs);
    assert.equal(billing.due(), 'ask');
    assert.ok(isBill(billing.id()) && !isBill('weight') && billing.id().includes(bill.key));
    const question = billing.question();
    assert.ok(question.text.endsWith(bill.sum) && question.typed && question.answers[question.right] === bill.answer);
    assert.deepEqual([question.signs, question.chapter, question.how], [[], 'math:times', bill.how]);
    assert.equal(billing.sum(), bill.sum);
    billing.answered(true);
    assert.deepEqual([model.bill.done, model.bill.missed, heard.departed.length], [false, false, 0], 'nothing rolls before the right number has been seen');
    billing.settle();
    assert.deepEqual([model.bill.done, model.bill.missed, model.bill.paid, heard.changed], [true, false, bill.key, 1]);
    assert.equal(heard.departed.length, 1);
    assert.ok(heard.departed[0].includes(money(bill.total)) && heard.departed[0].includes(money(budget - bill.total)), heard.departed[0]);
    assert.equal(billing.due(), null, 'the same bridge is not billed twice');
    assert.deepEqual(heard.said, []);
});

test('too much is found by reckoning: the dragon says so, nothing rolls, and another bridge has another bill', () => {
    const { model, heard, billing, site, costs, budget } = setUp(3);
    for (const [a, b] of strutPairs(site)) join(site, a, b); // as many as there is room for
    const bill = billFor(site, costs);
    assert.ok(site.struts.length === 4 && bill.total > budget, `${bill.total} of ${budget}`);
    assert.equal(billing.due(), 'ask');
    billing.answered(true);
    billing.settle();
    assert.deepEqual([heard.departed.length, heard.sounds, heard.said.length], [0, ['off'], 1]);
    assert.ok(heard.said[0].includes(money(bill.total)) && heard.said[0].includes(money(budget)) && heard.said[0].includes('Seil'), heard.said[0]);
    assert.equal(billing.due(), 'dear');
    assert.equal(heard.said.length, 2, 'it says so again');
    assert.equal(heard.departed.length, 0);
    takeStrut(site, site.struts.at(-1).id);
    takeStrut(site, site.struts.at(-1).id);
    assert.equal(billing.due(), 'ask', 'what stands now is worked out anew');
    assert.ok(model.bill.done);
});

test('a bill written wrong twice is shown and counts as told: it is not asked again, but another bill is', async () => {
    const { model, heard, billing, site } = setUp(3);
    billing.question();
    billing.answered(false);
    assert.deepEqual([model.bill.missed, model.bill.done, heard.sounds, heard.departed.length], [true, false, ['off'], 0]);
    billing.question(); // the bubble asks for the next question once the way to the number was read
    await tick();
    assert.deepEqual([model.bill.done, model.bill.told, heard.departed.length], [true, null, 1]);
    assert.equal(billing.due(), null);
    // a miss, and then a piece is changed while the way to the number is shown: the new bill was never seen
    const again = setUp(3);
    again.billing.question();
    again.billing.answered(false);
    takeStrut(again.site, again.site.struts[0].id);
    assert.equal(again.billing.due(), 'ask');
    again.billing.question();
    await tick();
    assert.deepEqual([again.model.bill.done, again.heard.departed.length, again.model.bill.paid], [false, 0, null]);
    assert.ok(site.struts.length === 2);
});

test('one piece at a euro a cell says its price itself: nothing is asked, nothing counts; cents are written with a comma', () => {
    const one = setUp(1, 1);
    assert.equal(billFor(one.site, one.costs).steps, 0);
    assert.equal(one.billing.due(), null);
    assert.deepEqual([one.model.bill.done, one.heard.said.length], [false, 0]);
    const two = setUp(1);
    assert.equal(two.billing.due(), 'ask');
    assert.deepEqual([two.billing.question().chapter, two.billing.question().signs], [undefined, []]);
    assert.equal(setUp(3, 1).billing.due(), 'ask', 'a product is worked out');
    const cents = setUp(5);
    assert.deepEqual(cents.billing.question().signs, [',']);
    assert.equal(cents.billing.question().chapter, 'math:decimalTimes');
    assert.match(cents.billing.question().answers[0], /^\d+(,\d\d)?$/);
    const none = setUp(3, 0);
    assert.equal(none.billing.due(), null, 'nothing was bought');
});

test('where the rock lies far: the bill has a girder in it and is one of products, and it can always be paid, since nothing more can be set than the hint does', () => {
    const plain = LEVELS.find(({ id }) => id === 'ledge'), level = { ...plain, room: 4 }, costs = costsFor(3);
    const ids = [...decksOf(plain).values()].find((deck) => { const tried = decked(level, deck); brace(tried); return tried.struts.some((strut) => strut.of === STEEL); });
    const site = decked(level, ids);
    brace(site);
    const budget = budgetOf(site, costs), heard = [], model = { site, bill: { costs, budget, paid: null, done: false, missed: false, told: null } };
    const billing = createBilling({ model, say: (line) => heard.push(line), sound() {}, changed() {}, depart: (line) => heard.push(`off: ${line}`) });
    const asked = billing.question();
    assert.ok(asked.text.includes(`· ${money(costs.steel)}`) && asked.typed && asked.chapter === 'math:times', asked.text);
    billing.settle();
    assert.ok(heard[0].startsWith('off: '), 'the bridge of the hint can be paid');
    assert.equal(strutPairs(site).length, 0, 'one rock and two joints: no dearer bridge than this one');
    assert.ok(billFor(site, costs).total <= budget);
});

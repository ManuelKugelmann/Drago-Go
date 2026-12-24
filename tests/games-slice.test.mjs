import test from 'node:test';
import assert from 'node:assert/strict';
import { ORDERS } from '../src/data/slice.js';
import { BOWLS, FULL, NEEDED, RIGHT, SPOILT, WRONG, createOrders, isMade, isWon, missedWords, ordersFor, worth } from '../src/games/slice/rules.js';
import { advance, beginStroke, createRun, crosses, cut, orderOf, placeOf } from '../src/games/slice/sim.js';
import { topicsOf } from '../src/tasks/topics.js';
import { seeded } from './seeded.mjs';

const SUPER = { '²': 2, '³': 3, '⁴': 4, '⁵': 5, '⁶': 6 };
/** What a written sum comes to. */
function worked(text) {
    const js = text.replace(/−/g, '-').replace(/·/g, '*').replace(/:/g, '/').replace(/√(\d+)/g, 'Math.sqrt($1)').replace(/(\d+)([²³⁴⁵⁶])/g, (_, base, power) => `(${base}**${SUPER[power]})`);
    return Function(`return ${js}`)();
}
const rounds = function* (subject, grades = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]) {
    for (const grade of grades) for (let seed = 1; seed <= 25; seed++) yield { grade, orders: createOrders({ subject, grade, random: seeded(seed * 31 + grade), closed: [] }) };
};

test('every subject and grade gets a whole round, with enough right and wrong fruit and a reason for every wrong one', () => {
    for (const subject of Object.keys(ORDERS)) for (const { grade, orders } of rounds(subject)) {
        assert.equal(orders.length, BOWLS, `${subject} ${grade}`);
        for (const { sign, ask, items } of orders) {
            assert.ok(sign.length <= 20 && ask.length <= 80, `${sign}: ${ask}`);
            assert.equal(items.filter((item) => item.right).length, RIGHT);
            assert.equal(items.filter((item) => !item.right).length, WRONG);
            assert.equal(new Set(items.map((item) => item.text)).size, items.length, `twice in ${sign}: ${items.map((item) => item.text)}`);
            assert.ok(items.slice(0, 2).some((item) => item.right));
            for (const { text, right, why } of items) {
                assert.ok(text.split('\n').every((line) => line.length > 0 && line.length <= 13), text);
                assert.ok(right || (why && why.length <= 80), `${text}: ${why}`);
                assert.ok(!/undefined|NaN|null/.test(`${text}${why ?? ''}`), text);
            }
        }
    }
});

test('what is right by the sign is right by the sums, and what is wrong is wrong', () => {
    for (const { orders } of rounds('math')) for (const { sign, items } of orders) for (const { text, right, why } of items) {
        const number = Number(text), of = (pattern) => pattern.exec(sign)?.[1];
        let fits = null;
        if (sign.startsWith('= ')) { const goal = worked(sign.slice(2)), got = worked(text); fits = Math.abs(got - goal) < 1e-9; if (!right && !text.includes('/')) assert.ok(why.includes('=') && Math.abs(worked(why.split(' = ')[1]) - got) < 1e-9, why); }
        else if (/er-Reihe/.test(sign)) fits = number % of(/^(\d+)/) === 0;
        else if (/^Teiler/.test(sign)) fits = of(/(\d+)$/) % number === 0;
        else if (sign === 'gerade Zahlen') fits = number % 2 === 0;
        else if (sign === 'ungerade Zahlen') fits = number % 2 === 1;
        else if (sign === 'Quadratzahlen') fits = Number.isInteger(Math.sqrt(number));
        else if (sign === 'Primzahlen') fits = number > 1 && !Array.from({ length: number }, (_, d) => d).slice(2).some((d) => number % d === 0);
        assert.equal(fits, right, `${sign}: ${text}`);
    }
});

test('first graders stay within 20, second graders in the first rows', () => {
    for (const { orders } of rounds('math', [1])) for (const { items } of orders) for (const { text } of items) for (const number of text.match(/\d+/g)) assert.ok(Number(number) <= 20, text);
    for (const { orders } of rounds('math', [2])) for (const { sign } of orders) if (/Reihe/.test(sign)) assert.match(sign, /^(2|5|10)er/);
});

test('what the class has not had yet is not asked', () => {
    for (const subject of Object.keys(ORDERS)) for (let grade = 1; grade <= 13; grade++) {
        const closed = topicsOf(subject, grade).map((topic) => topic.id), kinds = topicsOf(subject, grade).map((topic) => topic.kind).filter(Boolean);
        const lines = ordersFor(subject, grade, closed);
        assert.ok(lines.length > 0 && lines.every((line) => !line.needs || !kinds.includes(line.needs)), `${subject} ${grade}`);
        assert.equal(createOrders({ subject, grade, random: seeded(grade), closed }).length, BOWLS);
    }
});

test('a bowl wants right fruit and hardly any wrong; several in one stroke count more', () => {
    assert.ok(isMade({ filled: FULL, wrong: SPOILT - 1 }) && !isMade({ filled: FULL - 1, wrong: 0 }));
    assert.ok(!isMade({ filled: RIGHT * 2, wrong: WRONG }), 'who cuts everything fills no bowl');
    assert.ok(isWon(NEEDED) && !isWon(NEEDED - 1));
    assert.deepEqual([1, 2, 3].map(worth), [1, 2, 2]);
});

/** Plays a round: `takes(item)` says which fruit is cut, once it is high up. -> the run, and all that happened */
function played(takes, { grade = 3, subject = 'math', seed = 1, calm = false, lanes = 3 } = {}) {
    const random = seeded(seed), run = createRun({ orders: createOrders({ subject, grade, random, closed: [] }), grade, random, calm, lanes }), notes = [];
    let most = 0;
    for (let steps = 0; !run.done; steps++) {
        assert.ok(steps < 60 * 240, 'the round never ends');
        advance(run, 1 / 60);
        most = Math.max(most, run.fruit.length);
        assert.equal(new Set(run.fruit.map((one) => one.lane)).size, run.fruit.length, 'two in one lane');
        for (const one of [...run.fruit]) if ((calm || placeOf(run, one).share > 0.4) && takes(one.item)) { beginStroke(run); cut(run, one.id, 0); }
        notes.push(...run.notes.splice(0));
    }
    return { run, notes, most, seconds: run.time };
}

test('who knows it wins, who cuts everything or nothing does not', () => {
    for (const calm of [false, true]) for (const grade of [1, 3, 5, 9]) for (let seed = 1; seed <= 4; seed++) {
        assert.equal(played((item) => item.right, { grade, seed, calm }).run.made, BOWLS);
        assert.equal(played(() => true, { grade, seed, calm }).run.made, 0);
    }
    assert.equal(played(() => false).run.made, 0);
});

test('chance alone hardly ever wins', () => {
    let won = 0;
    for (let seed = 1; seed <= 200; seed++) { const chance = seeded(seed + 900), chosen = new Map(); if (isWon(played((item) => { if (!chosen.has(item)) chosen.set(item, chance() < 0.5); return chosen.get(item); }, { seed }).run.made)) won += 1; }
    assert.ok(won <= 4, `${won} of 200`);
});

test('a round lasts one to two and a half minutes, with few fruits at once', () => {
    for (const [grade, few] of [[1, 2], [3, 3], [5, 3], [8, 4]]) {
        const { seconds, most } = played((item) => item.right, { grade, lanes: 5 });
        assert.ok(seconds > 50 && seconds < 150, `grade ${grade}: ${seconds}`);
        assert.ok(most <= few);
    }
});

test('two right ones in one stroke count more, a pause or a wrong one begins anew', () => {
    const random = seeded(3), run = createRun({ orders: createOrders({ subject: 'math', grade: 5, random, closed: [] }), grade: 5, random });
    const put = (right) => { const id = 100 + run.fruit.length + run.halves.length; run.fruit.push({ id, item: { text: 'x', right }, born: run.time, flight: 9, x: 0.5, drift: 0, peak: 1, tilt: 0, spin: 0 }); return id; };
    beginStroke(run);
    cut(run, put(true), 0); assert.equal(run.filled, 1);
    cut(run, put(true), 0); assert.equal(run.filled, 3);
    run.time += 1;
    cut(run, put(true), 0); assert.equal(run.filled, 4);
    cut(run, put(false), 0); assert.equal(run.filled, 4);
    cut(run, put(true), 0); assert.equal(run.filled, 5);
    assert.equal(run.wrong, 1);
    assert.equal(cut(run, 9999, 0), null);
    assert.ok(orderOf(run).ask);
});

test('what was missed is named, in words that fit the bubble', () => {
    const { notes } = played(() => false), bowls = notes.filter((note) => note.kind === 'bowl');
    assert.equal(bowls.length, BOWLS);
    for (const { missed } of bowls) { assert.equal(missed.length, RIGHT); assert.ok(missedWords(missed).length <= 80); }
    assert.equal(missedWords(['dog\nHund', '12']), 'Auch richtig: dog = Hund, 12');
});

test('a stroke cuts what it passes through, not what it only comes near', () => {
    assert.ok(crosses({ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 50, y: 10 }, 40));
    assert.equal(crosses({ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 50, y: 39 }, 40), null);
    assert.equal(crosses({ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 90, y: 0 }, 40), null);
    assert.ok(crosses({ x: 50, y: 5 }, { x: 50, y: 5 }, { x: 50, y: 0 }, 40), 'a tap');
});

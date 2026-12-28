import test from 'node:test';
import assert from 'node:assert/strict';
import { PAIRS, NEEDED, newPair, newRound, difference, isRight, isWon } from '../src/games/compare/rules.js';
import { seeded } from './seeded.mjs';

const GRADES = Array.from({ length: 13 }, (_, index) => index + 1);
const SUPERSCRIPT = '⁰¹²³⁴⁵⁶';

function pairs(grade, count = 800) {
    const random = seeded(grade * 13 + 1);
    return Array.from({ length: count }, () => newPair({ grade, random }));
}

// What a term is worth, worked out here from its text alone.
function worth(text) {
    const plain = text.replace(/\u00a0/g, '').replace(/−/g, '-').replace(/,/g, '.');
    let m;
    if ((m = /^(\d+)([⁰¹²³⁴⁵⁶])$/.exec(plain))) return m[1] ** SUPERSCRIPT.indexOf(m[2]);
    if ((m = /^(\d+)\/(\d+)$/.exec(plain))) return m[1] / m[2];
    if ((m = /^(-?[\d.]+) ([+\-·:]) (-?[\d.]+)$/.exec(plain))) {
        const [a, b] = [Number(m[1]), Number(m[3])];
        return { '+': a + b, '-': a - b, '·': a * b, ':': a / b }[m[2]];
    }
    assert.match(plain, /^-?[\d.]+$/, `unexpected term: ${text}`);
    return Number(plain);
}

test('both terms are worth what the rules say, and the larger one really is larger', () => {
    for (const grade of GRADES) {
        for (const pair of pairs(grade)) {
            for (const side of ['left', 'right']) {
                const { text, value, shown } = pair[side];
                assert.ok(Math.abs(worth(text) - value[0] / value[1]) < 1e-9, `grade ${grade}: ${text}`);
                assert.ok(value[1] > 0);
                if (shown !== null) assert.ok(Math.abs(worth(shown) - worth(text)) < 1e-9, `${text} = ${shown}`);
                else assert.match(text, /^−?\d+([,/]\d+)?$/, `${text} needs its value shown`);
            }
            const gap = worth(pair.left.text) - worth(pair.right.text);
            assert.notEqual(difference(pair.left, pair.right), 0, `${pair.left.text} and ${pair.right.text} are equal`);
            assert.equal(pair.larger, gap > 0 ? 'left' : 'right', `${pair.left.text} | ${pair.right.text}`);
            assert.equal(isRight(pair, pair.larger), true);
            assert.equal(isRight(pair, pair.larger === 'left' ? 'right' : 'left'), false);
        }
    }
});

test('the terms are close together, so the size of the numbers does not give it away', () => {
    for (const grade of GRADES) {
        for (const pair of pairs(grade, 300)) {
            const [a, b] = [worth(pair.left.text), worth(pair.right.text)];
            assert.ok(Math.abs(a - b) <= Math.max(12, 0.6 * Math.max(Math.abs(a), Math.abs(b))), `grade ${grade}: ${pair.left.text} | ${pair.right.text}`);
        }
    }
});

test('the larger term is on both sides about equally often', () => {
    for (const grade of [1, 4, 7]) {
        const left = pairs(grade).filter((pair) => pair.larger === 'left').length;
        assert.ok(left > 320 && left < 480, `grade ${grade}: ${left} of 800 on the left`);
    }
});

test('the grade decides what is compared', () => {
    const has = (grade, pattern) => pairs(grade).some((pair) => pattern.test(pair.left.text));
    const first = (pattern) => GRADES.find((grade) => has(grade, pattern));
    assert.ok(pairs(1).every((pair) => [pair.left, pair.right].every((term) => /^\d+ [+−] \d+$/.test(term.text) && worth(term.text) <= 20 && worth(term.text) >= 1)));
    assert.equal(first(/·/), 2);
    assert.equal(first(/:/), 3);
    assert.equal(first(/^−/), 5);
    assert.equal(first(/[²³⁴⁵⁶]/), 5);
    assert.equal(first(/\//), 6);
    assert.equal(first(/,/), 6);
});

test('a round is not won by tapping at random', () => {
    assert.equal(newRound({ grade: 3, random: seeded(1) }).length, PAIRS);
    const choose = (n, k) => (k === 0 ? 1 : (choose(n, k - 1) * (n - k + 1)) / k);
    let chance = 0;
    for (let right = NEEDED; right <= PAIRS; right++) chance += choose(PAIRS, right) / 2 ** PAIRS;
    assert.ok(chance < 0.06, `a random tapper wins ${(chance * 100).toFixed(1)} % of rounds`);
    assert.equal(isWon(NEEDED), true);
    assert.equal(isWon(NEEDED - 1), false);
});

test('the same draws give the same round, and no other chance is used', (t) => {
    t.mock.method(Math, 'random', () => {
        throw new Error('Math.random must not be used');
    });
    for (const grade of [1, 3, 6]) assert.deepEqual(newRound({ grade, random: seeded(4) }), newRound({ grade, random: seeded(4) }));
    for (const grade of GRADES) for (let step = 0; step <= 20; step++) assert.notEqual(newPair({ grade, random: () => step / 20 }).larger, undefined);
});

test('the reason names both numbers in one form and the larger one', async () => {
    const { reason } = await import('../src/games/compare/rules.js');
    const fraction = (top, bottom) => ({ text: `${top}/${bottom}`, value: [top, bottom], shown: null, form: 'fraction' });
    const decimal = (text, hundredths) => ({ text, value: [hundredths, 100], shown: null, form: 'decimal' });
    const number = (text, value) => ({ text, value: [value, 1], shown: String(value) });
    assert.equal(reason({ left: fraction(2, 5), right: fraction(1, 2), larger: 'right' }), '2/5 = 4/10 und 1/2 = 5/10: 5/10 ist mehr.');
    assert.equal(reason({ left: fraction(5, 8), right: fraction(3, 8), larger: 'left' }), '5/8 und 3/8: 5/8 ist mehr.');
    assert.equal(reason({ left: decimal('0,2', 20), right: decimal('0,15', 15), larger: 'left' }), '0,2 = 0,20 und 0,15: 0,20 ist mehr.');
    assert.equal(reason({ left: number('44 − 6', 38), right: number('30 + 6', 36), larger: 'left' }), '38 ist mehr als 36.');
    assert.equal(reason({ left: number('−11', -11), right: number('−7', -7), larger: 'right' }), '−7 ist mehr als −11: Es liegt näher bei 0.');
    assert.equal(reason({ left: number('2', 2), right: number('−3', -3), larger: 'left' }), '2 ist mehr als −3.');
    // every pair the game deals: the line ends with the larger number and never calls two numbers the same
    for (let grade = 1; grade <= 13; grade++) {
        for (const pair of newRound({ grade, random: seeded(grade * 7) })) {
            const line = reason(pair);
            assert.match(line, / ist mehr/);
            const [a, b] = pair.left.form ? line.split(': ')[0].split(' und ').map((part) => part.split(' = ').at(-1)) : line.replace(/:.*/, '').replace('.', '').split(' ist mehr als ');
            assert.notEqual(a, b, line);
        }
    }
});

test('class 1 stays in the numbers it has had, and does not go over the ten before that', () => {
    for (const [closed, most] of [[['math:range', 'math:overTen'], 10], [['math:overTen'], 20]]) {
        const random = seeded(5), seen = new Set();
        for (let n = 0; n < 400; n++) {
            const { left, right } = newPair({ grade: 1, random, closed });
            for (const { text, value: [is] } of [left, right]) {
                const [a, b] = text.match(/\d+/g).map(Number), from = text.includes('+') ? Math.max(a, b) : a;
                assert.ok(Math.max(a, b, is) <= most && !(Math.min(from, is) < 10 && Math.max(from, is) > 10), text);
                seen.add(text);
            }
        }
        assert.ok(seen.size > 40, String(seen.size));
    }
});

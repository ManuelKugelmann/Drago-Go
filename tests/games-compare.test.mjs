import test from 'node:test';
import assert from 'node:assert/strict';
import { PAIRS, NEEDED, newPair, newRound, difference, isRight, isWon } from '../src/games/compare/rules.js';
import { isPlain } from '../src/games/compare/plain.js';
import { seeded } from './seeded.mjs';

const GRADES = Array.from({ length: 13 }, (_, index) => index + 1);
const SUPERSCRIPT = '⁰¹²³⁴⁵⁶', LOW = '₀₁₂₃₄₅₆₇₈₉';
const SETTLED = { root: (value) => Math.sqrt(value), log: (value, { base }) => Math.log(value) / Math.log(base), angle: (value) => value }; // what a term is worth whose `value` is a step on the way there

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
    if ((m = /^(\d*)√(\d+)$/.exec(plain))) return (Number(m[1]) || 1) * Math.sqrt(m[2]);
    if ((m = /^log([₀₁₂₃₄₅₆₇₈₉]+)(\d+)$/.exec(plain))) return Math.log(m[2]) / Math.log(Number([...m[1]].map((digit) => LOW.indexOf(digit)).join('')));
    if ((m = /^(sin|cos)(\d+)°$/.exec(plain))) return Math[m[1]]((m[2] * Math.PI) / 180);
    if ((m = /^(\d+)% von(\d+)$/.exec(plain))) return (m[1] * m[2]) / 100;
    if (/^-?[\d.]+( [+\-·:] (-?\d+|\(-\d+\)))+$/.test(plain)) return new Function(`return ${plain.replaceAll('·', '*').replaceAll(':', '/')}`)(); // times before plus, as in school
    assert.match(plain, /^-?[\d.]+$/, `unexpected term: ${text}`);
    return Number(plain);
}

test('both terms are worth what the rules say, and the larger one really is larger', () => {
    for (const grade of GRADES) {
        for (const pair of pairs(grade)) {
            for (const side of ['left', 'right']) {
                const { text, value, shown } = pair[side];
                const { form } = pair[side], settled = SETTLED[form]?.(value[0] / value[1], pair[side]) ?? value[0] / value[1];
                assert.ok(Math.abs(worth(text) - settled) < (form === 'angle' ? 0.006 : 1e-9), `grade ${grade}: ${text}`);
                assert.ok(value[1] > 0);
                if (shown !== null) assert.ok(Math.abs(worth(shown) - worth(text)) < 1e-9, `${text} = ${shown}`);
                else if (!SETTLED[form]) assert.match(text, /^−?\d+([,/]\d+)?$/, `${text} needs its value shown`);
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

test('no pair shows which is more number by number: it has to be worked out', () => {
    const term = (text) => ({ text }), told = (a, b) => isPlain(term(a), term(b));
    assert.ok(told('5 · 4', '4 · 4') && told('4 · 5', '6 · 4') && told('6 + 10', '6 + 9') && told('20 − 4', '20 − 7') && told('48 : 8', '56 : 8') && told('64 : 8', '64 : 4') && told('75\u00a0% von\u00a0192', '75\u00a0% von\u00a0200') && told('7²', '6²'));
    assert.ok(!told('5 · 4', '3 · 7') && !told('20 − 4', '19 − 2') && !told('16 : 4', '40 : 8') && !told('6 + 7', '2 · 6') && !told('5³', '10²') && !told('25\u00a0% von\u00a080', '50\u00a0% von\u00a044'));
    assert.ok(!told('1/6', '1/4') && !told('0,5', '0,45') && !told('−21', '−17'), 'what a fraction, a comma or a minus says is the thing to be known there');
    for (const grade of GRADES) for (const pair of pairs(grade, 400)) assert.ok(!isPlain(pair.left, pair.right), `grade ${grade}: ${pair.left.text} | ${pair.right.text}`);
});

test('of two products the one with the largest factor is more about every second time: the more even one is no rule', () => {
    const factors = ({ text }) => text.match(/^(\d+) · (\d+)$/)?.slice(1).map(Number);
    for (const grade of [2, 3, 4, 5]) {
        let both = 0, widest = 0;
        for (const pair of pairs(grade, 1500)) {
            const left = factors(pair.left), right = factors(pair.right);
            if (!left || !right) continue;
            both++;
            if ((Math.max(...left) > Math.max(...right)) === (pair.larger === 'left')) widest++;
        }
        assert.ok(both > 200 && widest / both > 0.4 && widest / both < 0.6, `grade ${grade}: ${widest} of ${both}`);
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
    const rules = await import('../src/games/compare/rules.js'), reason = (pair) => rules.reason(pair).replaceAll('\u00a0', ' ');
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

test('every pair belongs to a chapter of the exercise book, most of them to one the class has', async () => {
    const { chapterOf } = await import('../src/tasks/chapters.js');
    for (const grade of GRADES) {
        const all = pairs(grade, 400), known = all.filter(({ chapter }) => chapterOf(chapter, grade));
        assert.ok(all.every(({ chapter }) => chapter && GRADES.some((one) => chapterOf(chapter, one))), `grade ${grade}`);
        assert.ok(known.length > 200, `grade ${grade}: ${known.length} of 400`);
    }
});

test('what the class has not had yet is not compared', () => {
    const random = seeded(8), closed = ['math:times', 'math:percent', 'math:logValue'];
    for (const grade of [2, 7, 10]) for (let n = 0; n < 200; n++) assert.ok(!closed.includes(newPair({ grade, random, closed }).chapter), `grade ${grade}`);
});

test('roots, logarithms and angles are told in one form', async () => {
    const { reason } = await import('../src/games/compare/rules.js'), plain = (pair) => reason(pair).replaceAll('\u00a0', ' ');
    const root = (text, value) => ({ text, value: [value, 1], form: 'root' }), log = (text, value) => ({ text, value: [value, 1], form: 'log', base: 2 }), angle = (text, value) => ({ text, value: [value, 100], form: 'angle' });
    assert.equal(plain({ left: root('7', 49), right: root('√50', 50), larger: 'right' }), '7 = √49 und √50: √50 ist mehr.');
    assert.equal(plain({ left: log('log₂\u00a030', 30), right: log('5', 32), larger: 'right' }), 'log₂ 30 und 5 = log₂ 32: log₂ 32 ist mehr.');
    assert.equal(plain({ left: angle('sin 30°', 50), right: angle('cos 30°', 87), larger: 'right' }), 'sin 30° = 0,5 und cos 30° ≈ 0,87: 0,87 ist mehr.');
});

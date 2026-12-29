// "Drachenküche": the way to the answer, said after a miss, has only right sums in it and comes to what is asked for.
import test from 'node:test';
import assert from 'node:assert/strict';
import { KITCHEN_BY_GRADE } from '../src/data/kitchen.js';
import { newOrder } from '../src/games/kitchen/orders.js';
import { spanHow } from '../src/games/kitchen/how.js';
import { seeded } from './seeded.mjs';

const KINDS = [...new Set(KITCHEN_BY_GRADE.flatMap((row) => ['buy', 'measure', 'cook'].flatMap((step) => Object.keys(row[step]))))];
const LONGEST = 96; // letters: more do not fit into the dragon's bubble on a small phone

const plain = (text) => text.replaceAll('\u00a0', ' ').replace(/(\d) (?=\d{3}(?!\d))/g, '$1');
/** "3 · 1,50 €" -> 450: money in cents, everything else in the unit it is said in. */
function worth(side) {
    const money = /€|ct/.test(side);
    const code = side.replace(/(\d+(?:,\d+)?) ?(€|ct|g|ml|min|kg|l|h)?/g, (_, number, unit) => { const value = Number(number.replace(',', '.')); return unit === '€' ? value * 100 : value; }).replace(/·/g, '*').replace(/:/g, '/').replace(/−/g, '-');
    assert.match(code, /^[\d\s.*/+-]+$/, side);
    return { money, value: Math.round(Function(`return ${code}`)() * 1000) / 1000 };
}
/** Every "a op b = c" of a text. */
const sums = (text) => [...plain(text).matchAll(/((?:\d+(?:,\d+)?(?: (?:€|ct|g|ml|min))?)(?: [·:+−] \d+(?:,\d+)?(?: (?:€|ct|g|ml|min))?)+) = (\d+(?:,\d+)?(?: (?:€|ct))?)/g)].map(([, left, right]) => [left, right]);

test('every order that has to be worked out says how, in few words, and every sum in it is right', () => {
    const random = seeded(31);
    let checked = 0;
    for (const kind of KINDS) for (let i = 0; i < 150; i++) {
        const { ask, how, plain: given } = newOrder(random, kind);
        if (given) { assert.equal(how, undefined, kind); continue; }
        assert.ok(how && /^[„A-Z0-9½¼¾]/.test(how) && how.endsWith('.') && how.length <= LONGEST, `${kind}: ${ask} // ${how} (${how?.length})`);
        for (const [left, right] of sums(how)) {
            const a = worth(left), b = worth(right);
            checked += 1;
            assert.equal(a.value, b.value, `${kind}: ${left} = ${right} // ${how}`);
        }
    }
    assert.ok(checked > 5000, `${checked} sums`);
});

test('the way ends at what is asked for', () => {
    const random = seeded(8);
    const inWords = new Set(['twelfths', 'doubled', 'toTen', 'toHundredTens', 'toHundred', 'oneOf', 'oneOfCore', 'sharedCore', 'sharedOut', 'oneRound', 'prices', 'rest', 'shorter']); // said with other words: the difference to the ten, the row it lies in
    for (const kind of KINDS.filter((one) => !inWords.has(one))) for (let i = 0; i < 100; i++) {
        const { unit, target, ask, how, plain: given } = newOrder(random, kind);
        if (given) continue;
        const numbers = plain(how).match(/\d+(?:,\d+)?(?: (?:€|ct))?/g).map((text) => worth(text)), last = kind === 'change' ? numbers.at(-1).value + numbers.at(-3).value : numbers.at(-1).value;
        const wanted = unit === 'ct' && !numbers.at(-1).money ? target / 100 : target;
        assert.equal(last, kind === 'long' || kind === 'span' || kind === 'quarters' ? target : wanted, `${kind}: ${ask} // ${how}`);
    }
});

test('from one time to another over the full hours', () => {
    assert.equal(spanHow(9 * 60 + 20, 9 * 60 + 45), 'In einer Stunde: 45 − 20 = 25.');
    assert.equal(spanHow(9 * 60 + 20, 10 * 60), 'In einer Stunde: 60 − 20 = 40.');
    assert.equal(spanHow(9 * 60 + 35, 10 * 60 + 20).replaceAll('\u00a0', ' '), 'Bis zur vollen Stunde 25 min, der Rest 20 min. 25 + 20 = 45.');
    assert.equal(spanHow(9 * 60, 10 * 60).replaceAll('\u00a0', ' '), 'Eine ganze Stunde 60 min.');
    assert.equal(spanHow(9 * 60 + 45, 12 * 60 + 5).replaceAll('\u00a0', ' '), 'Bis zur vollen Stunde 15 min, 2 ganze Stunden 120 min, der Rest 5 min. 15 + 120 + 5 = 140.');
});

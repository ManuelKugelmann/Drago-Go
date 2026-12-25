// What the struts cost, pure: a price by grade ("3 Balken zu je 4 €"), the money that lies ready, and how a payment is
// judged. The sum is never written: the child lays down coins and notes until they are the price.
// Money is only part of the task. Nothing is bought with what a child has earned.
import { BUILDER_PRICES } from '../../data/builder.js';
import { GEMS_NUMBER_WORDS } from '../../data/curriculum.js';
import { NUMBER_WORDS } from '../../data/numberwords.js';
import { pick, shuffled } from '../../tasks/chance.js';
import { MONEY } from '../coins.js';
import { PLACES } from './load.js';
import { gradeNumber } from './planks.js';

const PIECES = [...MONEY].sort((a, b) => b - a);

/** 1200 -> "12 €", 450 -> "4,50 €", 50 -> "50 ct" */
export function moneyText(cents) {
    if (cents % 100 === 0) return `${cents / 100} €`;
    return cents < 100 ? `${cents} ct` : `${Math.floor(cents / 100)},${String(cents % 100).padStart(2, '0')} €`;
}

/** The fewest coins and notes that are this much. */
export function change(cents) {
    const pieces = [];
    for (const piece of PIECES) while (cents >= piece) { pieces.push(piece); cents -= piece; }
    return pieces;
}

// The prices a look allows for so many struts: [{ each, cents, text }], each in cents.
function pricesOf(look, struts, { words, most }) {
    return look.each.map((euros) => {
        const each = Math.round(euros * 100), cents = each * struts, word = words?.[euros];
        const fits = change(cents).length < PLACES && cents <= (look.most ?? Infinity) * 100 && (!words || (word && euros <= most));
        return fits ? { each, cents, text: words ? `${word} €` : moneyText(each) } : null;
    }).filter(Boolean);
}

/**
 * The price of the struts of the `turn`-th bridge a child builds: { count, each, cents, text: what one costs, pieces: the money on the places }.
 * struts: how many the bridge gets. closed: topics the class has not had yet.
 */
export function priceFor({ subject, grade, turn, random, struts, closed = [] }) {
    const number = gradeNumber(grade), range = GEMS_NUMBER_WORDS.findLast((row) => row.from <= number);
    const hows = NUMBER_WORDS[subject] && range ? [{ words: NUMBER_WORDS[subject], most: range.max }, {}] : [{}]; // a price no word says is written in digits
    for (const how of hows) for (const row of BUILDER_PRICES.filter((each) => each.from <= number).reverse()) {
        const open = row.looks.filter((look) => !(look.needs ?? []).some((id) => closed.includes(id)));
        for (let i = 0; i < open.length; i++) {
            const prices = pricesOf(open[(turn + i) % open.length], struts, how);
            if (prices.length) return laidOut({ count: struts, ...pick(random, prices) }, random);
        }
    }
    return laidOut({ count: struts, each: 200, cents: 200 * struts, text: moneyText(200) }, random);
}

// The price in its fewest pieces, and beside them others of about their worth: more lies there than is needed.
function laidOut(price, random) {
    const needed = change(price.cents), least = price.cents % 100 ? 10 : 100;
    const others = PIECES.filter((piece) => piece >= least && piece <= Math.max(needed[0] * 2, 500));
    const pieces = [...needed];
    while (pieces.length < PLACES) pieces.push(pick(random, others));
    return { ...price, pieces: shuffled(random, pieces) };
}

/** The price as a task: "3 · 4 € = ?", and with what it comes to once it is paid: "3 · 4 € = 12 €". */
export const priceSum = (price, paid = false) => `${price.count} · ${price.text} = ${paid ? moneyText(price.cents) : '?'}`;

/** given: the pieces handed over, in cents. -> 'right', 'short' or 'over' */
export function judgePay(price, given) {
    const sum = given.reduce((all, piece) => all + piece, 0);
    return sum === price.cents ? 'right' : sum < price.cents ? 'short' : 'over';
}

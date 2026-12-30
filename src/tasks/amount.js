// Answers that are a number with its unit: how they are written, and the wrong ones beside them. Pure.
import { tapped } from './answers.js';
import { whole } from './notation.js';

export const GAP = '\u00a0';
/** With as many places behind the comma as it needs, three at the most: 3.5 -> '3,5', 12000 -> '12 000'. */
export function commas(number) {
    const [before, behind] = String(Number(number.toFixed(3))).split('.');
    return behind ? `${whole(Number(before))},${behind}` : whole(Number(before));
}
export const of = (number, unit) => `${commas(number)}${unit === '°' ? '' : GAP}${unit}`;
export const positive = (numbers) => numbers.filter((number) => number > 0);
/** The answer is a number, with its unit if there is one: only the number is typed wherever there is a board. */
export const number = (random, question, right, wrong, why) => tapped(random, question, commas(right), positive(wrong).map(commas), why);
export const amount = (random, question, unit, right, wrong, why, figure) => tapped(random, question, of(right, unit), positive(wrong).map((one) => of(one, unit)), why, figure);

// How a dragon is doing, for the eye: how full it is, how much it has learned lately, how old it is. Pure.
import { AGES, NATURE_WORDS, daysText } from '../data/condition.js';

export const MARKS = 4; // berries and slates in a row

/** percent: 0..100. One mark is left until it is quite empty. */
export const marksOf = (percent) => Math.ceil((Math.min(100, Math.max(0, percent)) / 100) * MARKS);

const THIN = 0.25, ROUND = 0.88, STEPS = 8; // in steps, so a picture painted once serves for hours
/** How its body looks (options.fed in dragons/canvas.js): slender when hungry, round when it has just eaten; never bony. percent: 0..100 */
export const fedOf = (percent) => THIN + (ROUND - THIN) * (Math.round((Math.min(100, Math.max(0, percent)) / 100) * STEPS) / STEPS);

const DAY = 24 * 60 * 60 * 1000;
/** Days it has been with the child, the first one counts. A clock set back counts as the first day. */
export const daysWith = (since, now) => Math.max(1, Math.floor((now - since) / DAY) + 1 || 1);

/** resident: a card of home/keeper.js. nature: a word of data/dragonMoods.js. -> { berries, slates: 0..MARKS, age, nature, days: words } */
export function conditionOf({ food, learning, growth, friend }, nature, now) {
    return {
        berries: marksOf(food),
        slates: marksOf(learning),
        age: AGES.find((one) => growth < one.below).name,
        nature: NATURE_WORDS[nature] ?? '',
        days: daysText(daysWith(friend.since, now)),
    };
}

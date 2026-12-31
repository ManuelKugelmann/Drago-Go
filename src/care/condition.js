// How a dragon is doing, for the eye: how full it is, how much it has learned lately, how old it is. Pure.
import { AGES, NATURE_WORDS, NEEDS, WORN_OUT, daysText } from '../data/condition.js';

const THIN = 0.25, ROUND = 0.88, STEPS = 8; // in steps, so a picture painted once serves for hours
/** How its body looks (options.fed in dragons/canvas.js): slender when hungry, round when it has just eaten; never bony. percent: 0..100 */
export const fedOf = (percent) => THIN + (ROUND - THIN) * (Math.round((Math.min(100, Math.max(0, percent)) / 100) * STEPS) / STEPS);

const DAY = 24 * 60 * 60 * 1000;
/** Days it has been with the child, by the calendar: what came yesterday evening is there for the second day this morning. A clock set back counts as the first day. offset: minutes as Date.getTimezoneOffset() gives them. */
export const daysWith = (since, now, offset = 0) => { const day = (time) => Math.floor((time - offset * 60_000) / DAY); return Math.max(1, day(now) - day(since) + 1 || 1); };

/** resident: a card of home/keeper.js. nature: a word of data/dragonMoods.js. -> { needs: { food, play, energy, learning, explore: 0..100 }, age, nature: or that it is worn out, days: words } */
export function conditionOf(resident, nature, now, offset = 0) {
    const { growth, friend } = resident;
    return {
        needs: Object.fromEntries(NEEDS.map(({ id }) => [id, Math.min(100, Math.max(0, resident[id] ?? 100))])),
        age: AGES.find((one) => growth < one.below).name,
        nature: resident.mood === 'sick' ? WORN_OUT : NATURE_WORDS[nature] ?? '',
        days: daysText(daysWith(friend.since, now, offset)),
    };
}

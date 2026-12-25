// How many answers a question offers: not always three. Pure.
import { shuffled } from '../tasks/chance.js';

export const LEAST = 2, MOST = 5;

/** For every question of a round how many answers it has, each number about as often as the others. -> [number] */
export function howMany(random, questions, most = MOST) {
    const kinds = Array.from({ length: most - LEAST + 1 }, (_, i) => LEAST + i), row = [];
    while (row.length < questions) {
        const next = shuffled(random, kinds);
        if (next[0] === row.at(-1)) next.push(next.shift()); // never the same number twice in a row
        row.push(...next);
    }
    return row.slice(0, questions);
}

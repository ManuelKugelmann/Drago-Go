// A list of samples: questions that are worked out anew each time, some of every class. Its rows as in question-lists.js. Pure.
import { hashText, seeded } from '../dragons/random.js';
import { GRADES } from './question-lists.js';

/** Equal questions of several classes become one. */
export function joined(rows) {
    const all = new Map();
    for (const row of rows) {
        const key = `${row.question}|${row.right}`, known = all.get(key);
        if (known) known.grades = [...new Set([...known.grades, ...row.grades])]; else all.set(key, row);
    }
    return [...all.values()];
}

const ROUNDS = 2; // of each class
/** rounds: how often it is drawn for each class; made: (grade, random) -> rows without grades, for every class in which the game is played */
export const samples = (id, subject, name, note, from, made, rounds = ROUNDS) => ({
    id: `game-${id}`, subject, whole: false, name, note, grades: GRADES.filter((grade) => grade >= from),
    rows: (seed) => joined(GRADES.filter((grade) => grade >= from).flatMap((grade) => {
        const random = seeded(seed ^ hashText(`${id}${grade}`));
        return Array.from({ length: rounds }, () => made(grade, random)).flat().map((row) => ({ wrong: [], also: [], ...row, ref: `${id}/${row.question}`, grades: [grade] }));
    })),
});

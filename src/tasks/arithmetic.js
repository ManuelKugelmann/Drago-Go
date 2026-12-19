// Maths tasks: plus, minus and times tables, sized by grade. The child types the number.
import { arithmeticLevel } from './grades.js';
import { integer, pick } from './chance.js';

const LARGEST_FACTOR = 10;

const KINDS = {
    plus(random, max) {
        const sum = integer(random, 2, max);
        const a = integer(random, 1, sum - 1);
        return { question: `${a} + ${sum - a}`, answer: String(sum) };
    },
    minus(random, max) {
        const a = integer(random, 2, max);
        const b = integer(random, 1, a - 1);
        return { question: `${a} − ${b}`, answer: String(a - b) };
    },
    times(random) {
        const a = integer(random, 1, LARGEST_FACTOR);
        const b = integer(random, 1, LARGEST_FACTOR);
        return { question: `${a} · ${b}`, answer: String(a * b) };
    },
};

export function arithmeticTask(grade, random) {
    const { max, kinds } = arithmeticLevel(grade);
    return { ...KINDS[pick(random, kinds)](random, max), input: 'number' };
}

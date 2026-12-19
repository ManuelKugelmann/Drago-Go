// Task engine. Pure: all chance comes from the injected `random`, so the same draws give the same task.
import { arithmeticLevel } from './grades.js';

const LARGEST_FACTOR = 10;

// Whole number in from..to (both included). Safe for random() === 0 and for values right below 1.
function integer(random, from, to) {
    const span = to - from + 1;
    const roll = Math.min(Math.max(random(), 0), 1);
    return from + Math.min(Math.floor(roll * span), span - 1);
}

const ARITHMETIC = {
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

// `subject` is accepted for the contract. German, English and Italian have no content yet
// (open decision in docs/briefing.md), so every subject gets arithmetic for now.
export function newTask({ grade, random }) {
    const { max, kinds } = arithmeticLevel(grade);
    const kind = kinds[integer(random, 0, kinds.length - 1)];
    return { ...ARITHMETIC[kind](random, max), input: 'number' };
}

// Accepts what a child types: a number or digits, with spaces or leading zeros. Never throws.
export function check(task, input) {
    const text = String(input ?? '').trim();
    return /^\d+$/.test(text) && Number(text) === Number(task.answer);
}

// Kinds of numbers the games ask for from class 5 on, beside the rows of the times tables: square numbers and primes. Pure; chance
// comes from the injected `random`. has(n): whether n is of the kind; one(random): a number of the kind; near(random): one that looks
// like it and is none; name: what they are called; none: what a number is that does not belong.
import { integer, pick } from '../tasks/chance.js';

const LARGEST_ROOT = 20; // 1 · 1 to 20 · 20 are known by heart in class 5
const BELOW = 100; // primes on a stone have two digits at most
const numbers = Array.from({ length: BELOW - 1 }, (_, index) => index + 1);
const PRIMES = numbers.filter((number) => number > 1 && numbers.every((by) => by === 1 || by >= number || number % by));
const ODD_OTHERS = numbers.filter((number) => number % 2 && !PRIMES.includes(number)); // 1, 9, 15, 21 … 51, 57, 87, 91: the ones that are looked at twice

export const SQUARE = {
    name: 'Quadratzahlen', none: 'keine Quadratzahl', largest: LARGEST_ROOT ** 2,
    has: (number) => Number.isInteger(Math.sqrt(number)),
    one: (random) => integer(random, 1, LARGEST_ROOT) ** 2,
    near(random) { // between two squares that are neighbours no further square lies
        const sign = integer(random, 0, 1) === 1 ? 1 : -1, root = integer(random, 2, LARGEST_ROOT);
        return root * root + sign * integer(random, 1, root - 1);
    },
};

export const PRIME = {
    name: 'Primzahlen', none: 'keine Primzahl', largest: PRIMES.at(-1),
    has: (number) => PRIMES.includes(number),
    one: (random) => pick(random, PRIMES),
    near: (random) => pick(random, ODD_OTHERS),
};

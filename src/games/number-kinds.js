// Kinds of numbers the games ask for from class 5 on, beside the rows of the times tables: square numbers and primes, from class 8 on cubes and powers of two. Pure; chance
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

const LARGEST_CUBE_ROOT = 9, LARGEST_POWER = 9; // 729 and 512: three digits on a ball
const SQUARES_BELOW = Array.from({ length: 30 }, (_, index) => (index + 2) ** 2);

export const CUBE = {
    name: 'Kubikzahlen', none: 'keine Kubikzahl', largest: LARGEST_CUBE_ROOT ** 3,
    has: (number) => Math.round(Math.cbrt(number)) ** 3 === number,
    root: (number) => Math.round(Math.cbrt(number)),
    one: (random) => integer(random, 1, LARGEST_CUBE_ROOT) ** 3,
    near(random) { // a square that is no cube is taken for one soonest; else a number right beside a cube (the nearest cubes lie 7 apart)
        if (integer(random, 0, 1)) return pick(random, SQUARES_BELOW.filter((square) => square < CUBE.largest && !CUBE.has(square)));
        const sign = integer(random, 0, 1) === 1 ? 1 : -1;
        return integer(random, 2, LARGEST_CUBE_ROOT) ** 3 + sign * integer(random, 1, 3);
    },
};

export const POWER_OF_TWO = {
    name: '2er-Potenzen', none: 'keine Potenz von 2', largest: 2 ** LARGEST_POWER,
    has: (number) => number >= 2 && Number.isInteger(Math.log2(number)),
    power: (number) => Math.round(Math.log2(number)),
    one: (random) => 2 ** integer(random, 1, LARGEST_POWER),
    near(random) { // 6, 12, 24 … double as well; else an even number right beside a power
        if (integer(random, 0, 1)) return 3 * 2 ** integer(random, 1, LARGEST_POWER - 2);
        const sign = integer(random, 0, 1) === 1 ? 1 : -1;
        return 2 ** integer(random, 3, LARGEST_POWER) + sign * 2;
    },
};

export const PRIME = {
    name: 'Primzahlen', none: 'keine Primzahl', largest: PRIMES.at(-1),
    has: (number) => PRIMES.includes(number),
    one: (random) => pick(random, PRIMES),
    near: (random) => pick(random, ODD_OTHERS),
};

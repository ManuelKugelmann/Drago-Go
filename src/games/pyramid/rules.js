// Zahlenmauer (number pyramid), pure rules. Every brick is the sum of the two bricks below it.
// Bricks are addressed as [row, index], row 0 is the top. Chance comes from the injected `random`.
import { mathsLevel } from '../../tasks/maths.js';
import { integer, pick } from '../../tasks/chance.js';

const LARGEST_BASE_BRICK = 40; // keeps the sums quick even where the grade allows more

export const sizeFor = (grade) => (mathsLevel(grade).from <= 2 ? 3 : 4);

function allBricks(size) {
    return Array.from({ length: size }, (_, row) => Array.from({ length: row + 1 }, (_, index) => [row, index])).flat();
}

const key = ([row, index]) => `${row}-${index}`;

// A brick that can be worked out now with one sum or one difference: it sits in a triangle
// (brick above, two below) whose other two bricks are known. `known` is a Set of keys.
export function nextBrick(size, known) {
    for (const [row, index] of allBricks(size - 1)) {
        const triangle = [[row, index], [row + 1, index], [row + 1, index + 1]];
        const open = triangle.filter((brick) => !known.has(key(brick)));
        if (open.length === 1) return open[0];
    }
    return null;
}

// Can the whole wall be filled brick by brick from these given bricks?
export function solvable(size, given) {
    const known = new Set(given.map(key));
    for (let brick = nextBrick(size, known); brick; brick = nextBrick(size, known)) known.add(key(brick));
    return known.size === (size * (size + 1)) / 2;
}

// Every way to show `size` bricks so that the wall can be filled step by step.
export function patterns(size) {
    const bricks = allBricks(size);
    const found = [];
    (function choose(start, chosen) {
        if (chosen.length === size) {
            if (solvable(size, chosen)) found.push(chosen);
            return;
        }
        for (let next = start; next < bricks.length; next++) choose(next + 1, [...chosen, bricks[next]]);
    })(0, []);
    return found;
}

const PATTERNS = { 3: patterns(3), 4: patterns(4) };
const baseRow = (size) => Array.from({ length: size }, (_, index) => [size - 1, index]);

// -> { size, bricks: rows of numbers from the top (the solution), given: [[row, index], …] }
// Grade 1 always gets the bottom row and only adds; later some bricks must be found by subtracting.
export function newPyramid({ grade, random }) {
    const level = mathsLevel(grade);
    const size = sizeFor(grade);
    const largest = Math.max(1, Math.min(Math.floor(level.max / 2 ** (size - 1)), LARGEST_BASE_BRICK));
    const bricks = [Array.from({ length: size }, () => integer(random, 1, largest))];
    while (bricks[0].length > 1) bricks.unshift(bricks[0].slice(1).map((value, index) => value + bricks[0][index]));
    const given = level.from === 1 ? baseRow(size) : pick(random, PATTERNS[size]);
    return { size, bricks, given };
}

export function isRight(pyramid, [row, index], entry) {
    const text = String(entry ?? '').trim();
    return /^\d+$/.test(text) && Number(text) === pyramid.bricks[row][index];
}

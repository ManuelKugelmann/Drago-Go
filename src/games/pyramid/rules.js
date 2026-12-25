// Zahlenmauer (number pyramid), pure rules. Every brick is the sum of the two bricks below it.
// Bricks are addressed as [row, index], row 0 is the top. Chance comes from the injected `random`.
import { mathsLevel } from '../../tasks/maths.js';
import { integer } from '../../tasks/chance.js';
import { createFresh } from '../fresh.js';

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
export function newPyramid({ grade, random, fresh = createFresh() }) {
    const level = mathsLevel(grade);
    const size = sizeFor(grade);
    const largest = Math.max(1, Math.min(Math.floor(level.max / 2 ** (size - 1)), LARGEST_BASE_BRICK));
    const bricks = [Array.from({ length: size }, () => integer(random, 1, largest))];
    while (bricks[0].length > 1) bricks.unshift(bricks[0].slice(1).map((value, index) => value + bricks[0][index]));
    const given = level.from === 1 ? baseRow(size) : fresh.one(random, PATTERNS[size], JSON.stringify);
    return { size, bricks, given };
}

export function isRight(pyramid, [row, index], entry) {
    const text = String(entry ?? '').trim();
    return /^\d+$/.test(text) && Number(text) === pyramid.bricks[row][index];
}

/**
 * Why a number does not fit: the two known stones to look at and what to say about them.
 * `known` is a Set of keys ("row-index"). -> { look: [[row, index], …], line, hint }
 * The two below the stone come first. A stone found by subtracting is checked by adding as well: with its
 * neighbour it must make the stone above. Where neither is known yet, no sum is named.
 */
export function whyWrong(pyramid, known, [row, index], entry) {
    const { size, bricks } = pyramid;
    const typed = Number(entry);
    const has = (...stones) => stones.every((stone) => known.has(key(stone)));
    const valueOf = ([r, i]) => bricks[r][i];
    const below = [[row + 1, index], [row + 1, index + 1]];
    if (row + 1 < size && has(...below)) {
        return { look: below, line: `Fast! ${below.map(valueOf).join(' + ')} ergibt nicht ${typed}.`, hint: 'Schau auf die zwei Steine darunter.' };
    }
    const above = (stone, top, sum) => ({ look: [stone, top], line: `Fast! ${sum} ergibt nicht ${valueOf(top)}.`, hint: 'Schau auf die zwei hellen Steine.' });
    const right = [row, index + 1], left = [row, index - 1];
    if (index < row && has(right, [row - 1, index])) return above(right, [row - 1, index], `${typed} + ${valueOf(right)}`);
    if (index > 0 && has(left, [row - 1, index - 1])) return above(left, [row - 1, index - 1], `${valueOf(left)} + ${typed}`);
    return { look: [], line: `Fast! ${typed} passt hier nicht.`, hint: 'Nimm erst einen anderen Stein!' };
}

// Zahlenmauer (number pyramid), pure rules. Every brick is the sum of the two bricks below it.
// Bricks are addressed as [row, index], row 0 is the top. Chance comes from the injected `random`.
import { MATHS_BY_GRADE } from '../../data/curriculum.js';
import { mathsLevel } from '../../tasks/maths.js';
import { integer } from '../../tasks/chance.js';
import { MINUS, bracketed, whole } from '../../tasks/notation.js';
import { createFresh } from '../fresh.js';

const LARGEST_BASE_BRICK = 40; // keeps the sums quick in classes 1 to 4, even where the grade allows more
// From class 5 on (LehrplanPLUS): the bricks of the bottom row lie below and above 0, once the class has had numbers below 0; until then the wall goes up to 1000.
const SIGNED_FROM = 5, BELOW_ZERO = 'math:negativeSums', LARGEST_SIGNED = 12;
// From class 5 on a finished wall counts in its own chapter of the exercise book, like so many right answers (below that the whole game counts, GAME_CHAPTERS).
const PLAIN = 'math:plus';
export const COUNTS = 3;
const RANGE_TOPIC = 'math:range', OVER_TEN = 'math:overTen'; // of src/tasks/topics.js

/** The largest number of a wall: the one of the grade; while the class has not had this year's larger numbers (in class 1: not gone over the ten either), the one of the year before. */
export function largestFor(grade, closed = []) {
    const level = mathsLevel(grade), before = MATHS_BY_GRADE.findLast((row) => row.from < level.from);
    return before && (closed.includes(RANGE_TOPIC) || (level.from === 1 && closed.includes(OVER_TEN))) ? before.max : level.max;
}

export const sizeFor = (grade) => (mathsLevel(grade).from <= 2 ? 3 : 4);

/** Whether the wall of a grade has numbers below 0: then a minus is typed, too. */
export const isSigned = (grade, closed = []) => mathsLevel(grade).from >= SIGNED_FROM && !closed.includes(BELOW_ZERO);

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

// -> { size, bricks: rows of numbers from the top (the solution), given: [[row, index], …], signed: numbers below 0 are among them, chapter: from class 5 on }
// Grade 1 always gets the bottom row and only adds; later some bricks must be found by subtracting. closed: topics the class has not had yet.
export function newPyramid({ grade, random, fresh = createFresh(), closed = [] }) {
    const level = mathsLevel(grade);
    const size = sizeFor(grade), signed = isSigned(grade, closed);
    const largest = Math.max(1, Math.min(Math.floor(largestFor(grade, closed) / 2 ** (size - 1)), level.from >= SIGNED_FROM ? Infinity : LARGEST_BASE_BRICK));
    const base = signed ? () => integer(random, 1, LARGEST_SIGNED) * (integer(random, 0, 1) ? 1 : -1) : () => integer(random, 1, largest);
    const bricks = [Array.from({ length: size }, base)];
    while (bricks[0].length > 1) bricks.unshift(bricks[0].slice(1).map((value, index) => value + bricks[0][index]));
    const given = level.from === 1 ? baseRow(size) : fresh.one(random, PATTERNS[size], JSON.stringify);
    return { size, bricks, given, ...(signed && { signed }), ...(level.from >= SIGNED_FROM && { chapter: signed ? BELOW_ZERO : PLAIN }) };
}

/** The number that was typed ("−12", "7"), NaN where it is none. */
const typedNumber = (entry) => { const text = String(entry ?? '').trim(); return /^−?\d+$/.test(text) ? Number(text.replace(MINUS, '-')) : NaN; };

export function isRight(pyramid, [row, index], entry) {
    return typedNumber(entry) === pyramid.bricks[row][index];
}

/**
 * Why a number does not fit: the two known stones to look at and what to say about them.
 * `known` is a Set of keys ("row-index"). -> { look: [[row, index], …]: they light up, line }
 * The two below the stone come first. A stone found by subtracting is checked by adding as well: with its
 * neighbour it must make the stone above. Where neither is known yet, no sum is named.
 */
export function whyWrong(pyramid, known, [row, index], entry) {
    const { size, bricks } = pyramid;
    const typed = typedNumber(entry);
    const has = (...stones) => stones.every((stone) => known.has(key(stone)));
    const valueOf = ([r, i]) => bricks[r][i];
    const sum = (a, b) => `${whole(a)} + ${bracketed(b)}`; // a number below 0 stands in brackets behind the plus
    const below = [[row + 1, index], [row + 1, index + 1]];
    if (row + 1 < size && has(...below)) {
        return { look: below, line: `Fast! ${sum(...below.map(valueOf))} ergibt nicht ${whole(typed)}.` };
    }
    const above = (stone, top, added) => ({ look: [stone, top], line: `Fast! ${added} ergibt nicht ${whole(valueOf(top))}.` });
    const right = [row, index + 1], left = [row, index - 1];
    if (index < row && has(right, [row - 1, index])) return above(right, [row - 1, index], sum(typed, valueOf(right)));
    if (index > 0 && has(left, [row - 1, index - 1])) return above(left, [row - 1, index - 1], sum(valueOf(left), typed));
    return { look: [], line: `Fast! ${whole(typed)} passt hier nicht. Nimm erst einen anderen Stein!` };
}

import test from 'node:test';
import assert from 'node:assert/strict';
import { newPyramid, nextBrick, solvable, patterns, isRight, sizeFor } from '../src/games/pyramid/rules.js';
import { mathsLevel } from '../src/tasks/maths.js';
import { seeded } from './seeded.mjs';

const GRADES = Array.from({ length: 13 }, (_, index) => index + 1);
const key = ([row, index]) => `${row}-${index}`;

function pyramids(grade, count = 200) {
    const random = seeded(grade * 17 + 3);
    return Array.from({ length: count }, () => newPyramid({ grade, random }));
}

test('every brick is the sum of the two below, inside the number range of the grade', () => {
    for (const grade of GRADES) {
        for (const { size, bricks } of pyramids(grade)) {
            assert.equal(size, sizeFor(grade));
            assert.deepEqual(bricks.map((row) => row.length), Array.from({ length: size }, (_, row) => row + 1));
            for (let row = 0; row < size - 1; row++) {
                bricks[row].forEach((value, index) => assert.equal(value, bricks[row + 1][index] + bricks[row + 1][index + 1]));
            }
            assert.ok(bricks.flat().every((value) => Number.isInteger(value) && value >= 1));
            assert.ok(bricks[0][0] <= mathsLevel(grade).max, `grade ${grade}: top ${bricks[0][0]}`);
        }
    }
});

test('the wall can always be filled brick by brick, each with one sum or one difference', () => {
    for (const grade of GRADES) {
        for (const pyramid of pyramids(grade)) {
            assert.equal(pyramid.given.length, pyramid.size);
            assert.equal(new Set(pyramid.given.map(key)).size, pyramid.size);
            const known = new Set(pyramid.given.map(key));
            const values = new Map(pyramid.given.map(([row, index]) => [key([row, index]), pyramid.bricks[row][index]]));
            for (let brick = nextBrick(pyramid.size, known); brick; brick = nextBrick(pyramid.size, known)) {
                // Work the brick out from its triangle only, as the child does.
                const [row, index] = brick;
                const triangles = [[[row, index], [row + 1, index], [row + 1, index + 1]], [[row - 1, index], [row, index], [row, index + 1]], [[row - 1, index - 1], [row, index - 1], [row, index]]];
                const usable = triangles.find((triangle) => triangle.every((each) => key(each) === key(brick) || values.has(key(each))));
                assert.ok(usable, `brick ${key(brick)} cannot be worked out yet`);
                const [top, left, right] = usable.map((each) => values.get(key(each)));
                const value = key(usable[0]) === key(brick) ? left + right : top - (left ?? right);
                assert.equal(value, pyramid.bricks[row][index]);
                values.set(key(brick), value);
                known.add(key(brick));
            }
            assert.equal(known.size, (pyramid.size * (pyramid.size + 1)) / 2);
        }
    }
});

test('grade 1 only adds: the bottom row is given', () => {
    for (const { size, given } of pyramids(1)) assert.ok(given.every(([row]) => row === size - 1));
});

test('later grades also get walls that need subtracting', () => {
    for (const grade of [2, 4]) {
        const size = sizeFor(grade);
        assert.ok(pyramids(grade).some(({ given }) => given.some(([row]) => row < size - 1)));
    }
});

test('the patterns are exactly the solvable ways to show as many bricks as the wall is wide', () => {
    for (const size of [3, 4]) {
        const all = patterns(size);
        assert.ok(all.length > 3);
        for (const pattern of all) assert.ok(solvable(size, pattern));
        assert.equal(new Set(all.map((pattern) => pattern.map(key).sort().join(' '))).size, all.length);
    }
    assert.equal(solvable(3, [[0, 0], [1, 0], [1, 1]]), false, 'top and both below say the same thing twice');
    assert.equal(solvable(3, [[2, 0], [2, 1], [2, 2]]), true);
});

test('only the right number fits, and nothing else is accepted', () => {
    const pyramid = { size: 3, bricks: [[12], [5, 7], [2, 3, 4]], given: [[2, 0], [2, 1], [2, 2]] };
    assert.equal(isRight(pyramid, [0, 0], '12'), true);
    assert.equal(isRight(pyramid, [1, 1], ' 7 '), true);
    for (const wrong of ['11', '', null, undefined, 'abc', '1 2', '-12', 12.5]) assert.equal(isRight(pyramid, [0, 0], wrong), false);
});

test('the same draws give the same wall, and no other chance is used', (t) => {
    t.mock.method(Math, 'random', () => {
        throw new Error('Math.random must not be used');
    });
    for (const grade of [1, 2, 5]) assert.deepEqual(newPyramid({ grade, random: seeded(9) }), newPyramid({ grade, random: seeded(9) }));
    for (const value of [0, 0.5, 0.999999, 1]) for (const grade of [1, 3]) assert.ok(newPyramid({ grade, random: () => value }).bricks[0][0] >= 1);
});

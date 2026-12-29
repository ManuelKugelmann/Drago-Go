import test from 'node:test';
import assert from 'node:assert/strict';
import { newPyramid, nextBrick, solvable, patterns, isRight, isSigned, sizeFor, whyWrong, largestFor } from '../src/games/pyramid/rules.js';
import { mathsLevel } from '../src/tasks/maths.js';
import { whole } from '../src/tasks/notation.js';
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
            assert.ok(bricks.flat().every((value) => Number.isInteger(value) && (value >= 1 || grade >= 5)));
            assert.ok(Math.abs(bricks[0][0]) <= mathsLevel(grade).max, `grade ${grade}: top ${bricks[0][0]}`);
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

test('while the class has not had this year\'s larger numbers, a wall stays within last year\'s', () => {
    assert.deepEqual([[1, []], [1, ['math:range']], [1, ['math:overTen']], [2, ['math:range']], [2, ['math:overTen']], [3, ['math:range']], [4, ['math:range']]].map(([grade, closed]) => largestFor(grade, closed)), [20, 10, 10, 20, 100, 100, 1000]);
    for (const closed of [['math:range', 'math:overTen'], ['math:overTen']]) {
        for (let seed = 1; seed <= 40; seed++) assert.ok(newPyramid({ grade: 1, random: seeded(seed), closed }).bricks[0][0] <= 10);
    }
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
    for (const wrong of ['11', '', null, undefined, 'abc', '1 2', '-12', '−12', '−', 12.5]) assert.equal(isRight(pyramid, [0, 0], wrong), false);
});

test('from class 5 on the wall has numbers below 0, once the class has had them; until then it goes up to 1000', () => {
    for (const grade of [1, 2, 3, 4]) assert.ok(!isSigned(grade) && pyramids(grade).every((pyramid) => !pyramid.signed && pyramid.bricks.flat().every((value) => value >= 1)));
    for (const grade of [5, 7, 10, 13]) {
        const walls = pyramids(grade, 80), base = walls.flatMap(({ bricks }) => bricks.at(-1));
        assert.ok(isSigned(grade) && !isSigned(grade, ['math:negativeSums']));
        assert.ok(walls.every((pyramid) => pyramid.signed && pyramid.size === 4));
        assert.ok(base.every((value) => value !== 0 && Math.abs(value) <= 12) && base.some((value) => value < 0) && base.some((value) => value > 0));
        assert.ok(walls.every(({ bricks }) => Math.abs(bricks[0][0]) <= 96 && bricks.flat().every((value) => whole(value).length <= 3)), 'three signs on a stone at most');
        assert.ok(walls.filter(({ bricks }) => bricks.flat().some((value) => value < 0)).length > 70, 'nearly every wall goes below 0');
        const plain = Array.from({ length: 80 }, (_, seed) => newPyramid({ grade, random: seeded(seed + 3), closed: ['math:negativeSums'] }));
        assert.ok(plain.every((pyramid) => !pyramid.signed && pyramid.bricks.flat().every((value) => value >= 1) && pyramid.bricks[0][0] <= 1000));
        assert.ok(plain.some((pyramid) => pyramid.bricks[0][0] > 320), 'larger than the walls of class 4');
    }
    const cold = { size: 3, bricks: [[-9], [-4, -5], [3, -7, 2]], signed: true };
    assert.ok(isRight(cold, [0, 0], '−9') && isRight(cold, [2, 0], '3') && !isRight(cold, [0, 0], '9') && !isRight(cold, [0, 0], '-9') && !isRight(cold, [2, 0], '−3'));
    const why = (known, brick, entry) => whyWrong(cold, new Set(known), brick, entry).line;
    assert.equal(why(['1-0', '1-1'], [0, 0], '9'), 'Fast! −4 + (−5) ergibt nicht 9.');
    assert.equal(why(['2-0', '1-0'], [2, 1], '7'), 'Fast! 3 + 7 ergibt nicht −4.');
    assert.equal(why(['2-2', '1-1'], [2, 1], '−3'), 'Fast! −3 + 2 ergibt nicht −5.');
    assert.equal(why(['0-0', '1-0'], [1, 1], '−13'), 'Fast! −4 + (−13) ergibt nicht −9.');
    assert.equal(why(['2-0'], [0, 0], '−2'), 'Fast! −2 passt hier nicht. Nimm erst einen anderen Stein!');
});

test('the same draws give the same wall, and no other chance is used', (t) => {
    t.mock.method(Math, 'random', () => {
        throw new Error('Math.random must not be used');
    });
    for (const grade of [1, 2, 5]) assert.deepEqual(newPyramid({ grade, random: seeded(9) }), newPyramid({ grade, random: seeded(9) }));
    for (const value of [0, 0.5, 0.999999, 1]) for (const grade of [1, 3]) assert.ok(newPyramid({ grade, random: () => value }).bricks[0][0] >= 1);
});

test('a wrong number: the line names the sum that does not come out, also where the stone is found by subtracting', () => {
    const pyramid = { size: 3, bricks: [[12], [5, 7], [2, 3, 4]] };
    const why = (known, brick, entry) => whyWrong(pyramid, new Set(known), brick, entry);
    assert.deepEqual(why(['1-0', '1-1'], [0, 0], '13'), { look: [[1, 0], [1, 1]], line: 'Fast! 5 + 7 ergibt nicht 13.' });
    assert.deepEqual(why(['0-0', '1-1'], [1, 0], '6'), { look: [[1, 1], [0, 0]], line: 'Fast! 6 + 7 ergibt nicht 12.' });
    assert.equal(why(['0-0', '1-0'], [1, 1], '06').line, 'Fast! 5 + 6 ergibt nicht 12.');
    assert.equal(why(['1-1', '2-1'], [2, 2], '9').line, 'Fast! 3 + 9 ergibt nicht 7.');
    assert.deepEqual(why(['2-0'], [0, 0], '9'), { look: [], line: 'Fast! 9 passt hier nicht. Nimm erst einen anderen Stein!' });
});

test('on every wall each wrong number gets a true line about stones the child can see', () => {
    const number = '(?:\\((−\\d+)\\)|(−?\\d+))', valueOf = (...texts) => Number(texts.find(Boolean).replace('−', '-')); // a number below 0 behind the plus stands in brackets
    for (const grade of [1, 2, 3, 4, 5, 9]) {
        for (const pyramid of pyramids(grade, 60)) {
            const known = new Set(pyramid.given.map(key));
            for (let brick = nextBrick(pyramid.size, known); brick; brick = nextBrick(pyramid.size, known)) {
                const value = pyramid.bricks[brick[0]][brick[1]];
                for (const entry of [value + 1, value - 1, value + 10]) {
                    const { look, line } = whyWrong(pyramid, known, brick, whole(entry)); // as it is typed: with the real minus
                    assert.equal(look.length, 2);
                    assert.ok(look.every((each) => known.has(key(each))));
                    const found = line.match(new RegExp(`^Fast! (−?\\d+) \\+ ${number} ergibt nicht (−?\\d+)\\.$`));
                    assert.ok(found, line);
                    const a = valueOf(found[1]), b = valueOf(found[2], found[3]), sum = valueOf(found[4]);
                    assert.equal(/\+ −/.test(line), false, line);
                    assert.notEqual(a + b, sum, line);
                    assert.ok([a, b, sum].includes(entry), line);
                }
                known.add(key(brick));
            }
        }
    }
});

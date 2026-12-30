import test from 'node:test';
import assert from 'node:assert/strict';
import { TIDY_BY_GRADE, TIDY_TEXT } from '../src/data/tidy.js';
import { ALL, NEEDED, awayFrom, isWon, newRound, plansFor, put, sizeOf, written } from '../src/games/tidy/rules.js';

function chance(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), a | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const sum = (list) => list.reduce((all, one) => all + one, 0);
const GRADES = Array.from({ length: 13 }, (_, i) => i + 1);

test('every shelf can be filled in one way only, and its boards are full then', () => {
    for (const grade of GRADES) for (let seed = 1; seed <= 60; seed++) {
        const round = newRound({ grade, random: chance(seed * 97 + grade) }), where = `grade ${grade}, seed ${seed}`;
        assert.equal(sum(round.map((shelf) => shelf.gaps.length)), ALL, where);
        for (const shelf of round) {
            for (const { rows, whole, crates } of shelf.boards) {
                assert.equal(sum(crates.map((one) => one.places)), shelf.kind === 'rows' ? shelf.wide : whole, where);
                assert.ok(crates.some((one) => one.gap) && crates.some((one) => !one.gap), `${where}: something stands on each board, something is missing`);
                for (const { places, value } of crates) assert.ok(places > 0 && value === rows * places, where);
            }
            const values = shelf.loose.map((one) => one.value);
            assert.equal(new Set(values).size, values.length, `${where}: no number twice`);
            assert.ok(values.length > shelf.gaps.length && values.length <= 5, `${where}: ${values.length} crates`);
            for (const gap of shelf.gaps) assert.deepEqual(values.filter((value) => put(shelf, gap, value).right), [gap.value], where);
            for (const gap of shelf.gaps) for (const value of values) {
                const { right, places } = put(shelf, gap, value);
                assert.equal(right, places === shelf.boards[gap.board].crates[gap.crate].places, `${where}: it is right exactly when it is as wide as the gap`);
            }
        }
    }
});

test('the grade decides: partners of ten first, then rows, a topic that was not had is not asked', () => {
    assert.ok(plansFor(1).every((plan) => plan.kind === 'whole'));
    assert.ok(plansFor(3).some((plan) => plan.kind === 'rows'));
    assert.ok(plansFor(2, ['math:times']).every((plan) => plan.kind === 'whole'));
    assert.deepEqual(plansFor(13), TIDY_BY_GRADE.at(-1).shelves);
    for (const { shelves } of TIDY_BY_GRADE) assert.equal(shelves.length, 3);
});

test('rounds differ', () => {
    for (const grade of [1, 3, 5]) assert.ok(new Set(Array.from({ length: 30 }, (_, seed) => JSON.stringify(newRound({ grade, random: chance(seed + 1) })))).size > 28);
});

test('what is said about a crate is true', () => {
    const shelf = { kind: 'rows', boards: [{ rows: 4, crates: [{ places: 6, value: 24, gap: true }, { places: 3, value: 12, gap: false }] }] }, gap = { board: 0, crate: 0, value: 24 };
    assert.equal(TIDY_TEXT.offRows(put(shelf, gap, 28).says), '28 in 4 Reihen: das sind 7 Plätze. Hier sind 6 frei.');
    assert.match(TIDY_TEXT.offRows(put(shelf, gap, 27).says), /geht nicht auf/);
    assert.equal(TIDY_TEXT.fits.rows(put(shelf, gap, 24).says), '4 · 6 = 24');
    const long = { kind: 'whole', boards: [{ rows: 1, whole: 10, crates: [{ places: 6, value: 6, gap: false }, { places: 4, value: 4, gap: true }] }] }, one = { board: 0, crate: 1, value: 4 };
    assert.equal(TIDY_TEXT.offWhole(put(long, one, 3).says), '6 + 3 = 9. Es sollen 10 sein.');
    assert.equal(TIDY_TEXT.fits.whole(put(long, one, 4).says), '6 + 4 = 10');
    assert.deepEqual([1, 2, 6, 8, 9, 10, 23, 24, 30, 48].map((value) => written(value, 'shortened')), ['1/24', '1/12', '1/4', '1/3', '3/8', '5/12', '23/24', '1', '5/4', '2']);
    assert.deepEqual([written(35, 'percent'), written(5, 'decimal'), written(100, 'decimal'), written(12, 'twelfths'), written(7, 'twelfths'), written(28)], ['35\u00a0%', '0,05', '1', '1', '7/12', '28']);
});

test('guessing does not win', () => {
    let won = 0;
    for (let seed = 1; seed <= 400; seed++) {
        const random = chance(seed), round = newRound({ grade: 1 + (seed % 9), random });
        let right = 0;
        for (const shelf of round) {
            const left = shelf.loose.map((one) => one.value);
            for (const gap of shelf.gaps) { if (left[Math.floor(random() * left.length)] === gap.value) right += 1; left.splice(left.indexOf(gap.value), 1); }
        }
        won += isWon(right) ? 1 : 0;
    }
    assert.ok(won / 400 < 0.02, `${won} of 400`);
    assert.ok(NEEDED < ALL);
});

test('a shelf fits its window, and a gap can be hit', () => {
    for (const grade of GRADES) for (let seed = 1; seed <= 40; seed++) for (const [width, height] of [[300, 330], [212, 190], [300, 200], [440, 420]]) {
        for (const shelf of newRound({ grade, random: chance(seed * 31 + grade) })) {
            const { unit, high } = sizeOf(shelf, width, height, 12);
            assert.ok(unit * shelf.wide <= width + 0.01 && sum(high) + 12 * high.length <= height + 0.01);
            assert.ok(Math.min(...high) > 10, `${grade} ${width}: ${high}`);
        }
    }
    assert.equal(awayFrom({ left: 0, top: 0, right: 10, bottom: 10 }, 5, 5), 0);
    assert.equal(awayFrom({ left: 0, top: 0, right: 10, bottom: 10 }, 13, 14), 5);
});

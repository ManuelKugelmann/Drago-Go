import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { GEARS_BEHIND, GEARS_BY_GRADE, GEARS_TEXT } from '../src/data/gears.js';
import { createFresh } from '../src/games/fresh.js';
import { ALL, GAP, HOOKS, NEEDED, TYPED, chapterOf, filled, isRight, isWon, keyOf, levelFor, newRound, opensTo, pullOf, spinsOf, tiltOf, waysOf } from '../src/games/gears/rules.js';
import { AXLE, GAP_AT, GATE, HOOK, ROOM, ROOM_TAGS, gapUnit, hookAt, sackWide } from '../src/games/gears/places.js';
import { TOOTH, inLine, layTrain, meshed, outline } from '../src/games/gears/train.js';
import { question, solution, whyNot } from '../src/games/gears/why.js';
import { seeded } from './seeded.mjs';

const GRADES = Array.from({ length: 13 }, (_, i) => i + 1), TAU = 2 * Math.PI;
const sum = (list) => list.reduce((all, one) => all + one, 0);
/** Every machine of many rounds: run(machine, where). */
function each(run, rounds = 60) {
    for (const grade of GRADES) for (let seed = 1; seed <= rounds; seed++) newRound({ grade, random: seeded(seed * 101 + grade) }).forEach((machine) => run(machine, `grade ${grade}, seed ${seed}, ${JSON.stringify(machine)}`));
}
/** What a child could answer there. */
const answersOf = (machine) => ({ way: [1, -1], gap: machine.sets?.map((_, i) => i), hang: Array.from({ length: HOOKS }, (_, i) => i + 1).filter((at) => !machine.right?.some((sack) => sack.at === at)) })[machine.kind] ?? Array.from({ length: 100 }, (_, i) => i + 1);

test('every grade gets a round: eight machines, none twice, half of them with a typed number at least', () => {
    for (const { round } of GEARS_BY_GRADE) assert.equal(sum(Object.values(round)), ALL);
    for (const grade of [...GRADES, undefined, '3', 0]) for (let seed = 1; seed <= 60; seed++) for (const closed of [[], ['math:times', 'math:range']]) {
        const round = newRound({ grade, random: seeded(seed), closed }), where = `grade ${grade}, seed ${seed}`;
        assert.equal(round.length, ALL, where);
        assert.equal(new Set(round.map(keyOf)).size, ALL, where);
        assert.ok(round.filter(({ kind }) => TYPED.includes(kind)).length >= ALL / 2, where);
        const kinds = round.map(({ kind }) => kind), twice = kinds.filter((kind, i) => kind === kinds[i + 1]).length, most = Math.max(...kinds.map((kind) => kinds.filter((one) => one === kind).length));
        assert.ok(twice <= Math.max(0, 2 * most - ALL - 1), `${where}: ${kinds}`);
    }
});

test('exactly one answer is right, and it is the one that the machine itself shows as right', () => {
    each((machine, where) => {
        const { kind } = machine, right = answersOf(machine).filter((answer) => isRight(machine, answer));
        assert.deepEqual(right, [machine.answer], where);
        for (const answer of answersOf(machine)) {
            const good = answer === machine.answer;
            if (kind === 'way') assert.equal(waysOf(machine.wheels, machine.turns).at(-1) === answer, good, where);
            if (kind === 'gap') assert.equal(waysOf([machine.first, ...machine.sets[answer], machine.last], machine.turns).at(-1) === machine.needs, good, where);
            if (kind === 'turns') assert.equal(Math.abs(spinsOf(machine.wheels, machine.ask === 'crank' ? answer : machine.given).at(-1)) === (machine.ask === 'crank' ? machine.given : answer), good, where);
            if (TYPED.slice(1).includes(kind) || kind === 'hang') { const { left, right: other } = filled(machine, answer); assert.equal(tiltOf(left, other) === 0, good, where); }
            assert.equal(opensTo(machine, answer) === 1, good, where);
        }
    }, 25);
});

test('the numbers fit the grade', () => {
    each((machine, where) => {
        const { kind, answer } = machine;
        if (kind === 'way') assert.ok(machine.wheels.length >= 2 && machine.wheels.length <= 6 && machine.wheels.every((one, i) => one !== machine.wheels[i - 1]), where);
        if (kind === 'gap') { assert.ok(machine.sets.length >= 2 && machine.sets.length <= 3, where); for (const set of machine.sets) assert.equal(sum(set), GAP, where); }
        if (kind === 'turns') assert.ok(Number.isInteger(answer) && answer >= 1 && answer <= 20 && machine.wheels.at(-1) <= 48 && machine.wheels[0] < machine.wheels.at(-1), where);
        if (TYPED.slice(1).includes(kind)) assert.ok(Number.isInteger(answer) && answer >= 1 && answer <= 100, where);
        if (kind === 'twins') {
            assert.ok(answer >= 2 && answer <= 30 && machine.empty.left.length + machine.empty.right.length === 2, where);
            for (const side of ['left', 'right']) { const hooks = [...machine.empty[side], ...machine[side].map(({ at }) => at)]; assert.equal(new Set(hooks).size, hooks.length, where); }
        }
        if (kind === 'hang') assert.ok(answer >= 1 && answer <= HOOKS && !machine.right.some(({ at }) => at === answer), where);
        for (const side of [machine.left, machine.right]) if (side && kind !== 'sum') assert.equal(new Set(side.map(({ at }) => at)).size, side.length, where);
    });
    for (let seed = 1; seed < 80; seed++) for (const machine of newRound({ grade: 1, random: seeded(seed) })) if (machine.kind === 'sum') assert.ok(sum(machine.left.map(({ weight }) => weight)) <= 10);
});

test('what the class has not had is not asked', () => {
    assert.ok(!('turns' in levelFor(2, ['math:times']).round));
    assert.equal(levelFor(2, ['math:range']).sum.to, 20);
    assert.deepEqual(levelFor(3, ['math:times']), levelFor(3));
    assert.ok(!('twins' in levelFor(7, ['math:equation']).round));
    assert.deepEqual(levelFor(13), GEARS_BY_GRADE.at(-1));
});

test('a new round brings other machines, and rounds differ', () => {
    for (const grade of [1, 3, 6]) {
        const fresh = createFresh(), random = seeded(grade), first = newRound({ grade, random, fresh }).map(keyOf), second = newRound({ grade, random, fresh }).map(keyOf);
        assert.ok(second.filter((key) => first.includes(key)).length <= 1, `grade ${grade}`);
        assert.ok(new Set(Array.from({ length: 30 }, (_, seed) => newRound({ grade, random: seeded(seed + 1) }).map(keyOf).join())).size > 28);
    }
});

test('guessing does not win', () => {
    let won = 0;
    for (let seed = 1; seed <= 3000; seed++) {
        const random = seeded(seed), round = newRound({ grade: 1 + (seed % 9), random });
        won += isWon(round.filter((machine) => { const all = TYPED.includes(machine.kind) ? answersOf(machine).slice(0, 12) : answersOf(machine); return isRight(machine, all[Math.floor(random() * all.length)]); }).length);
    }
    assert.ok(won / 3000 < 0.02, `${won} of 3000`);
    assert.ok(isWon(NEEDED) && !isWon(NEEDED - 1));
});

test('wheels: neighbours turn against each other, and those in the middle change nothing', () => {
    assert.deepEqual(waysOf([8, 9, 10, 11], 1), [1, -1, 1, -1]);
    assert.deepEqual(spinsOf([8, 24], 3), [3, -1]);
    assert.deepEqual(spinsOf([8, 12, 24], 3).at(-1), 1);
    for (const middle of [[], [9], [9, 16], [16, 9, 12]]) assert.equal(Math.abs(spinsOf([10, ...middle, 40], 4).at(-1)), 1);
});

test('the wheels of a row touch their neighbours only and stay in their room', () => {
    each(({ kind, wheels }, where) => {
        if (!wheels) return;
        const counted = kind === 'turns', room = counted ? ROOM_TAGS : ROOM, { unit, at } = layTrain(wheels, room, seeded(wheels.length * 7 + wheels[0]), counted), reach = (i) => (wheels[i] / 2 + TOOTH.out) * unit;
        at.forEach(([x, y], i) => {
            assert.ok(x - reach(i) >= room.x - 1e-6 && x + reach(i) <= room.x + room.wide + 1e-6 && y - reach(i) >= room.y - 1e-6 && y + reach(i) <= room.y + room.high + 1e-6, where);
            if (i) assert.ok(x > at[i - 1][0], `${where}: from left to right`);
            for (let k = 0; k < i; k++) {
                const far = Math.hypot(x - at[k][0], y - at[k][1]);
                if (k === i - 1) assert.ok(Math.abs(far - ((wheels[i] + wheels[k]) / 2) * unit) < 1e-6, where); else assert.ok(far > reach(i) + reach(k), where);
            }
        });
        assert.ok(Math.min(...wheels) * unit > 6.5, `${where}: the smallest is ${Math.min(...wheels) * unit} wide`);
    }, 20);
});

test('the wheel that is asked about as the large one is the largest', () => {
    each(({ kind, wheels }, where) => { if (kind === 'turns') assert.equal(wheels.at(-1), Math.max(...wheels), where); });
    each(({ kind, wheels }, where) => { if (kind === 'turns') assert.equal(new Set(wheels).size, wheels.length, where); });
});

test('teeth mesh at every moment: where one wheel has a tooth on the line between them, the other has a gap', () => {
    const random = seeded(5), share = (value) => ((value % 1) + 1) % 1;
    for (let n = 0; n < 60; n++) {
        const wheels = Array.from({ length: 4 }, () => 6 + Math.floor(random() * 40)), { at, turned } = layTrain(wheels, { x: 0, y: 0, wide: 100, high: 100 }, random);
        for (const turns of [0, 0.13, 1, 2.71]) {
            const now = spinsOf(wheels, turns).map((spin, i) => turned[i] + spin * TAU);
            for (let i = 1; i < 4; i++) {
                const line = Math.atan2(at[i][1] - at[i - 1][1], at[i][0] - at[i - 1][0]), here = share(((line - now[i - 1]) * wheels[i - 1]) / TAU), there = share(((line + Math.PI - now[i]) * wheels[i]) / TAU);
                assert.ok(Math.abs(share(here + there) - 0.5) < 1e-6, `${wheels} after ${turns} turns: ${here} and ${there}`);
            }
        }
    }
    assert.equal(meshed([8], [[0, 0]])[0], 0);
    assert.equal(outline(8).length, 48);
    for (const [x, y] of outline(12)) assert.ok(Math.hypot(x, y) >= 5 - 1e-9 && Math.hypot(x, y) <= 6 + TOOTH.out + 1e-9);
});

test('the beam sinks where the pull is larger, by more when the difference is larger, and stands level only when both are equal', () => {
    const at = (hook, weight) => [{ at: hook, weight }];
    assert.equal(tiltOf(at(2, 6), at(3, 4)), 0);
    assert.ok(tiltOf(at(2, 6), at(3, 5)) > 0 && tiltOf(at(2, 6), at(3, 3)) < 0);
    assert.ok(tiltOf(at(1, 6), at(1, 9)) > tiltOf(at(1, 6), at(1, 7)));
    assert.equal(pullOf([{ at: 4, weight: 2 }, { at: 1, weight: 3 }]), 11);
    assert.ok(Math.abs(tiltOf(at(4, 99), [])) <= 1);
});

// ---- what is said ----

const LONGEST = 92; // letters: the bubble has four lines
const plain = (text) => text.replaceAll('·', '*').replaceAll(' : ', ' / ');
const SUM = /(?<![\d*/+] ?)(\d+(?: [+*/] \d+)+) = (\d+)/g;
/** Every "a · b + c = d" in the text, worked out again: products first. -> how many there were */
function holds(text) {
    const sums = [...plain(text).matchAll(SUM)];
    for (const [, terms, result] of sums) {
        const value = sum(terms.split(' + ').map((term) => term.split(/ ([*/]) /).reduce((all, part, n, parts) => (n % 2 ? all : !n ? Number(part) : parts[n - 1] === '*' ? all * part : all / part), 0)));
        assert.equal(value, Number(result), text);
    }
    return sums.length;
}

test('every sentence about a machine is true, short and reaches the answer', () => {
    each((machine, where) => {
        const { kind, answer } = machine, end = solution(machine);
        for (const text of [question(machine), end, ...answersOf(machine).filter((one) => one !== answer).slice(0, 40).map((one) => whyNot(machine, one))]) {
            assert.ok(!/undefined|NaN|\d\.\d|\[object/.test(text), `${where}: ${text}`);
            assert.ok(text.length <= LONGEST, `${text.length}: ${text}`);
            holds(text);
        }
        if (kind === 'turns' || kind === 'far') assert.ok(holds(end) >= 1, end);
        if (kind === 'turns') assert.match(end, answer === 1 ? /einmal/ : new RegExp(`${answer}-mal`));
        if (kind === 'sum' || kind === 'far') assert.ok(new RegExp(`\\b${answer}\\b`).test(end), end);
        if (kind === 'twins') { // both sides of every equation in it come to the same with the answer in the place of x
            const same = end.split(/\. |: | und |Also /).filter((part) => part.includes('=')).map((part) => part.replace(/\.$/, '').split(' = ').map((side) => sum(side.split(' + ').map((one) => one.split(' · ').reduce((all, factor) => all * (factor === 'x' ? answer : Number(factor)), 1)))));
            assert.ok(same.length >= 2 && same.every(([one, other]) => one === other && !Number.isNaN(one)), end);
            assert.ok(end.endsWith(`x = ${answer}.`), end);
        }
        if (kind === 'way') assert.match(end, answer === 1 ? /rechts herum/ : /links herum/);
        if (kind === 'gap') assert.equal(/wie die Kurbel/.test(end), machine.needs === machine.turns, end);
        if (['sum', 'far', 'twins', 'hang'].includes(kind)) { // the side that is named is the one that sinks
            for (const one of answersOf(machine)) { if (one === answer) continue; const { left, right } = filled(machine, one), text = whyNot(machine, one); if (/zieht mehr|schwerer/.test(text) && !/Haken/.test(text)) assert.match(text, tiltOf(left, right) < 0 ? /Links (zieht|ist)/ : /Rechts (zieht|ist)/, text); }
        }
    }, 25);
});

test('sentences as the child reads them', () => {
    const beam = { kind: 'far', left: [{ at: 2, weight: 6 }], right: [], hole: 3, answer: 4 };
    assert.equal(whyNot(beam, 3), 'Links 6 · 2 = 12, rechts 3 · 3 = 9. Links zieht mehr.');
    assert.equal(solution(beam), 'Links 6 · 2 = 12, rechts 4 · 3 = 12: Der Balken steht gerade.');
    assert.equal(whyNot({ kind: 'sum', left: [{ at: 2, weight: 3 }, { at: 2, weight: 4 }], right: [], hole: 2, answer: 7 }, 5), 'Links 3 + 4 = 7, rechts 5. Links ist schwerer.');
    const twins = { kind: 'twins', empty: { left: [4], right: [1] }, left: [{ at: 3, weight: 2 }], right: [{ at: 2, weight: 9 }], answer: 4 };
    assert.equal(solution(twins), '4 · x + 6 = x + 18. Beide minus x: 3 · x + 6 = 18. Also 3 · x = 12 und x = 4.');
    assert.equal(whyNot(twins, 5), 'Links 5 · 4 + 2 · 3 = 26, rechts 5 · 1 + 9 · 2 = 23. Links zieht mehr.');
    assert.equal(solution({ kind: 'twins', empty: { left: [], right: [2, 3] }, left: [{ at: 4, weight: 7 }], right: [{ at: 1, weight: 3 }], answer: 5 }), '28 = 5 · x + 3. Beide minus 3: 25 = 5 · x. Also 5 · x = 25 und x = 5.');
    assert.equal(solution({ kind: 'twins', empty: { left: [2], right: [3] }, left: [{ at: 4, weight: 5 }], right: [{ at: 1, weight: 8 }], answer: 12 }), '2 · x + 20 = 3 · x + 8. Beide minus 2 · x: 20 = x + 8. Also x = 12.');
    const wheels = { kind: 'turns', wheels: [8, 24], ask: 'crank', given: 2, answer: 6 };
    assert.equal(whyNot(wheels, 4), 'Du hast 4 · 8 = 32 Zähne weitergedreht. Das große Rad braucht 2 · 24 = 48.');
    assert.equal(solution(wheels), '2 · 24 = 48 Zähne, 48 : 8 = 6. Also 6-mal kurbeln.');
    assert.equal(solution({ ...wheels, given: 1, answer: 3 }), '24 : 8 = 3. Nach 3-mal Kurbeln ist das große Rad einmal herum.');
    for (const line of Object.values(GEARS_TEXT.first)) assert.ok(line.length <= LONGEST, line);
});

test('two sacks that weigh the same at the same distance count for no chapter, everything that is reckoned does', () => {
    const all = () => true;
    assert.equal(chapterOf({ kind: 'hang', left: [{ at: 2, weight: 6 }], right: [], sack: 6 }, all), null);
    assert.equal(chapterOf({ kind: 'way' }, all), null);
    assert.equal(chapterOf({ kind: 'twins', left: [], right: [] }, all), 'math:equation');
    assert.equal(chapterOf({ kind: 'far', left: [], right: [] }, (id) => id === 'math:times'), 'math:times');
});

test('what stands behind the gate is painted', () => {
    for (const [thing, wide] of GEARS_BEHIND) assert.ok(existsSync(new URL(`../public/art/things/${thing}.webp`, import.meta.url)) && wide > 0.3 && wide <= 0.9, thing);
});

test('a row with a gap: its wheels touch, it stands in the middle of its place and stays beside the gate, whichever set is in it', () => {
    each(({ kind, first, last, sets }, where) => {
        if (kind !== 'gap') return;
        const unit = gapUnit(first + GAP + last), left = [], right = [];
        for (const set of sets) {
            const wheels = [first, ...set, last], { at } = inLine(wheels, unit, GAP_AT), reach = (i) => (wheels[i] / 2 + TOOTH.out) * unit;
            for (let i = 1; i < at.length; i++) assert.ok(Math.abs(at[i][0] - at[i - 1][0] - ((wheels[i] + wheels[i - 1]) / 2) * unit) < 1e-9, where);
            assert.ok(at.every(([, y]) => y === GAP_AT[1]), where);
            left.push(at[0][0]);
            right.push(at.at(-1)[0]);
            assert.ok(at[0][0] - reach(0) > ROOM.x - 1 && at.at(-1)[0] + reach(wheels.length - 1) < GATE.x - 1, `${where}: ${wheels}`);
        }
        for (const ends of [left, right]) assert.ok(Math.max(...ends) - Math.min(...ends) < 1e-9, where); // the wheels at both ends stay where they are
    });
});

test('a sack let go near the beam goes to the nearest free hook, far away to none', () => {
    const all = [1, 2, 3, 4], [x, y] = AXLE;
    for (const at of all) {
        assert.equal(hookAt(x + at * HOOK, y + 6, all), at);
        assert.equal(hookAt(x + at * HOOK + 0.4 * HOOK, y + 6, all), at);
        assert.notEqual(hookAt(x + at * HOOK, y + 6, all.filter((one) => one !== at)), at);
    }
    for (const [far, high] of [[x - HOOK, y], [x + HOOK, y + 60], [x + HOOK, y - 20]]) assert.equal(hookAt(far, high, all), null);
    assert.equal(hookAt(x + HOOK, y, []), null);
});

test('a heavier sack is larger, and no sack is larger than the way to the next hook but one', () => {
    for (const most of [1, 9, 97]) for (let weight = 1; weight <= most; weight++) {
        assert.ok(weight === 1 || sackWide(weight, most) > sackWide(weight - 1, most));
        assert.ok(sackWide(weight, most) > 8 && sackWide(weight, most) < 1.4 * HOOK);
    }
});

// What was hard comes back in the games whose tasks go through gates: Funkenfluss and Drachenflug (tasks/practice.js says which chapter).
import test from 'node:test';
import assert from 'node:assert/strict';
import { newGates } from '../src/games/ember/rules.js';
import { createGates, gateAgain } from '../src/games/race/rules.js';
import { chaptersOf } from '../src/tasks/chapters.js';

const seeded = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

test('Funkenfluss: the gates are of the chapter that comes back, wherever its tasks go through gates; else of any', () => {
    for (const [subject, grade] of [['math', 2], ['math', 4], ['german', 3], ['english', 5]]) {
        const random = seeded(7 + grade), chapters = chaptersOf(subject, grade);
        let came = 0;
        for (const only of chapters) {
            const gates = newGates({ subject, grade, random, only });
            assert.ok(gates.gates.length >= 2 && gates.gates[gates.right] !== undefined, `${only.id}: there are always gates`);
            if (gates.chapter === only.id) came++;
        }
        assert.ok(came >= chapters.length / 2, `${subject} ${grade}: ${came} of ${chapters.length} chapters come back through gates`);
    }
});

test('Drachenflug: a race asks the chapters that come back, and after a wrong gate the next one is of the same kind with as many gates', () => {
    for (const [subject, grade] of [['math', 2], ['math', 4], ['german', 3]]) {
        const random = seeded(11 + grade), chapters = chaptersOf(subject, grade);
        let turn = 0;
        const wanted = [], gates = createGates({ subject, grade, random, closed: [], again: () => { const only = turn++ % 3 === 0 ? chapters[turn % chapters.length] : null; wanted.push(only); return only; } });
        assert.equal(wanted.length, gates.length, 'asked once for every question');
        const asked = wanted.filter(Boolean), kept = gates.filter((gate, n) => wanted[n] && gate.chapter === wanted[n].id);
        assert.ok(kept.length >= asked.length / 2, `${subject} ${grade}: ${kept.length} of ${asked.length} came back`);
        let again = 0;
        for (const only of chapters) {
            for (const like of [...gates.slice(0, 4), { question: '', choices: ['1', '2'] }]) { // also a gate that was cut to two arches
                const next = gateAgain({ subject, grade, random, recent: [], closed: [], only, like });
                if (!next) continue;
                again++;
                assert.equal(next.chapter, only.id);
                assert.equal(next.choices.length, like.choices.length, 'the arches of the gate stand already');
                assert.equal(next.choices[next.right], next.answer);
                assert.notEqual(next.question, like.question);
            }
        }
        assert.ok(again > chapters.length, `${subject} ${grade}: ${again} gates could be asked again`);
    }
});

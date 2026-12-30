// A choice that counts as wrong must not be worth the same as the right one: "4 · 4" beside "2 · 2 · 2 · 2" for 2⁴.
import test from 'node:test';
import assert from 'node:assert/strict';
import { elsewhere } from './elsewhere.mjs';
import { scriptsOf } from '../src/lessons/scripts/index.js';
import { chaptersOf } from '../src/tasks/chapters.js';
import { newTask } from '../src/tasks/tasks.js';
import { alike, worth } from './worth.mjs';
import { seeded } from './seeded.mjs';

const DRAWS = 120, GRADES = Array.from({ length: 13 }, (_, n) => n + 1);
const ORDER = ['math:terms']; // asks which part is reckoned first, not what it is worth

test('what a choice is worth', () => {
    for (const [text, value] of [['2 · 2 · 2 · 2', 16], ['4²', 16], ['6/18', 1 / 3], ['0,25', 0.25], ['1.000', 1000], ['−3', -3], ['−3²', -9], ['2x + 4', 10], ['3(x + 1)', 12], ['√9', 3], ['2⁻¹', 0.5], ['25 %', 25]]) assert.equal(worth(text, 3), value, text);
    for (const text of ['gar nicht', ': 5', 'y = 3', '(1|2)', 'cos(x)']) assert.equal(worth(text, 3), null, text);
});

test('no wrong choice is worth as much as the right one', () => {
    let reckoned = 0;
    const differ = (answer, wrong, where) => { if (worth(wrong, 2) === null) return; reckoned++; assert.ok(!alike(answer, wrong), `${where}: ${answer} = ${wrong}`); };
    for (const grade of GRADES) for (const chapter of [...chaptersOf('math', grade), ...elsewhere('math', grade)]) {
        if (ORDER.includes(chapter.id)) continue;
        for (let draw = 0; draw < DRAWS; draw++) {
            const { question, answer, choices = [] } = newTask({ grade, random: seeded(draw * 77 + grade), closed: [], only: chapter, shown: () => true });
            for (const one of choices) if (String(one) !== String(answer)) differ(answer, one, `${chapter.id}, class ${grade}, ${question}`);
        }
        for (const script of scriptsOf({ subject: 'math', kind: chapter.kind }, grade) ?? []) for (let draw = 0; draw < DRAWS; draw++) {
            const { key, steps, alone } = script(seeded(draw * 31 + grade), grade);
            for (const { line, answer, wrong = [] } of [...steps, alone]) for (const one of wrong) differ(answer, one, `lesson ${chapter.id}, class ${grade}, ${key}, ${line}`);
        }
    }
    assert.ok(reckoned > 20000, `only ${reckoned} choices could be reckoned`);
});

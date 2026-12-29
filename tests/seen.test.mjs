// Tasks about something drawn: the answer is read off the drawing a second time, as a child would.
import test from 'node:test';
import assert from 'node:assert/strict';
import { MATHS_BY_GRADE } from '../src/data/curriculum.js';
import { PURSES, SHAPES } from '../src/data/tasks/maths-seen.js';
import { entryOf, fits } from '../src/tasks/entry.js';
import { MATHS_GENERATORS } from '../src/tasks/maths.js';
import { SEEN } from '../src/tasks/maths-seen.js';
import { drawnSeen } from '../src/tasks/seen-drawing.js';
import { newTask } from '../src/tasks/tasks.js';
import { seeded } from './seeded.mjs';

const DRAWS = 1200;
const asked = MATHS_BY_GRADE.flatMap((row) => Object.keys(row.kinds).filter((kind) => SEEN.has(kind)).map((kind) => ({ kind, row })));
const count = (svg, what) => svg.split(what).length - 1;
const sum = (numbers) => numbers.reduce((a, b) => a + b, 0);
const angle = (path) => { const [x, y, u, v] = path.match(/-?[\d.]+/g).map(Number); return (Math.atan2(u - x, y - v) * 180 / Math.PI + 360) % 360; };

/** What a child would write who reads the drawing. */
const READ = {
    dots(svg, { question }) { const [there, free] = [count(svg, 'class="first"'), count(svg, 'class="none"')]; return question.includes('fehlen') ? free : there; },
    blocks: (svg) => 100 * count(svg, 'class="shape plate"') + 10 * count(svg, 'class="rod"') + count(svg, 'class="cube"'),
    scale(svg) { // between the numbers that are written, by the place of the pointer
        const written = [...svg.matchAll(/<text x="([\d.]+)"[^>]*>(\d+)</g)].map(([, x, value]) => [Number(x), Number(value)]), [[x0, a], [x1, b]] = [written[0], written.at(-1)], x = Number(/class="pointer" d="M([\d.]+)/.exec(svg)[1]);
        return Math.round(a + ((x - x0) / (x1 - x0)) * (b - a));
    },
    dial(svg, { question }) {
        const [hour, minute] = ['hour', 'minute'].map((name) => angle(new RegExp(`class="${name}" d="([^"]+)"`).exec(svg)[1])), minutes = Math.round(minute / 6) % 60, passed = Math.round((hour - minutes / 2) / 30) % 12;
        if (question.startsWith('Es ist')) return `${passed + (question.includes('Nachmittag') ? 12 : 0)}:${String(minutes).padStart(2, '0')}\u00a0Uhr`;
        assert.equal(/halb|Viertel nach|Viertel vor/.exec(question)?.[0] ?? '', { 0: '', 15: 'Viertel nach', 30: 'halb', 45: 'Viertel vor' }[minutes], question);
        return ((passed + (minutes > 15 ? 1 : 0)) % 12) || 12;
    },
    corners: (svg) => count(/class="shape" d="([^"]+)"/.exec(svg)[1], 'L') + 1,
};

test('what is drawn says the answer', () => {
    for (const { kind, row } of asked) {
        const random = seeded(row.from * 11 + kind.length), most = row.max;
        for (let n = 0; n < DRAWS; n++) {
            const task = MATHS_GENERATORS[kind](random, row), { seen, answer, why, question } = task, text = `${row.from} ${kind}: ${question} -> ${answer} (${why})`;
            assert.ok(question.length <= 70 && answer.length <= 15 && why.length <= 125, text);
            if (task.input === 'number') assert.ok(Number(answer) > 0 && Number(answer) <= most && /^\d+$/.test(answer), text);
            else assert.ok(new Set(task.choices).size === 3 && task.choices.includes(answer), text);
            if (seen.kind === 'money') {
                const [euro, cent] = [seen.pieces.filter((one) => one >= 100), seen.pieces.filter((one) => one < 100)].map(sum);
                assert.equal(answer, [euro && `${euro / 100}\u00a0€`, cent && `${cent}\u00a0ct`].filter(Boolean).join(' '), text);
                assert.ok(euro / 100 <= Math.min(most, 100) && cent <= 100, text);
            } else if (seen.kind === 'shape') assert.equal(answer, SHAPES.find(({ name }) => name === seen.name).forms[0], text);
            else assert.equal(answer, String(READ[seen.kind](drawnSeen(seen), task)), text);
        }
    }
});

test('numbers are typed, names are picked', () => {
    const random = seeded(4);
    for (const { kind, row } of asked) for (let n = 0; n < 200; n++) {
        const task = MATHS_GENERATORS[kind](random, row), entry = entryOf(task);
        assert.equal(entry === null, task.question.startsWith('Wie heißt'), task.question);
        if (entry) assert.ok(fits({ ...task, entry }, entry.numbers));
    }
});

test('no shape is offered a name that is true of it as well', () => {
    const also = { Quadrat: ['Rechteck', 'Viereck'], Rechteck: ['Viereck'], Würfel: ['Quader'] };
    for (const { forms: [right, ...wrong] } of SHAPES) assert.ok(!wrong.some((one) => also[right]?.includes(one)), right);
    for (const { piles } of PURSES) for (const { pieces, many, most } of piles) assert.ok(many[1] * Math.min(...pieces) <= most);
});

test('they are asked only where they can be shown, and pairs, rows and dividing stay the most of it', () => {
    const FOCUS = { 1: 0.4, 2: 0.5, 3: 0.5 };
    for (const grade of [1, 2, 3]) {
        const random = seeded(grade), without = Array.from({ length: 3000 }, () => newTask({ subject: 'math', grade, random }));
        assert.ok(without.every(({ seen, chapter }) => !seen && !SEEN.has(chapter.split(':')[1])));
        const shown = Array.from({ length: 6000 }, () => newTask({ subject: 'math', grade, random, shown: () => false })), part = shown.filter(({ seen }) => seen).length / shown.length;
        assert.ok(part > 0.04 && part < 0.2, `class ${grade}: ${part}`);
        const focus = shown.filter(({ chapter, question }) => ['math:numberPairs', 'math:times', 'math:divide'].includes(chapter) || /fehlen bis/.test(question)).length / shown.length;
        assert.ok(focus >= FOCUS[grade], `class ${grade}: ${focus}`);
    }
    const only = { id: 'math:clock', subject: 'math', kind: 'clock' }, random = seeded(9);
    assert.ok(Array.from({ length: 200 }, () => newTask({ subject: 'math', grade: 2, random, only })).every(({ seen }) => !seen), 'a chapter that cannot be shown gives way');
    assert.ok(Array.from({ length: 200 }, () => newTask({ subject: 'math', grade: 2, random, only, shown: () => false })).every(({ seen }) => seen.kind === 'dial'));
});

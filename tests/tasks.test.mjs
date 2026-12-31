import test from 'node:test';
import assert from 'node:assert/strict';
import { newTask, check } from '../src/tasks/tasks.js';
import { MATHS_GENERATORS } from '../src/tasks/maths.js';
import { DIE_EVENTS } from '../src/data/maths-upper.js';
import { seeded } from './seeded.mjs';
import { inTurn } from '../src/tasks/chance.js';
import { assertMiddle, isMiddle } from './middle.mjs';
import { assertQuantity, isQuantity } from './quantities.mjs';

const GRADES = Array.from({ length: 13 }, (_, index) => index + 1);
const SUPERSCRIPT = '⁰¹²³⁴⁵⁶';
const CORE = /^\d+ [+−·] (\d+|\? = \d+)$/; // the brief: plus, minus, times tables

// What a number written for the player is worth: '−24', '340 000', '3,65', '5/8'.
function value(text) {
    const plain = text.replace(/\u00a0/g, '').replace(/−/g, '-').replace(',', '.').replace(/[()]/g, '');
    const root = /^(-?)½√(\d)$/.exec(plain);
    if (root) return (root[1] ? -1 : 1) * Math.sqrt(root[2]) / 2;
    const fraction = /^(-?\d+)\/(\d+)$/.exec(plain);
    const number = fraction ? Number(fraction[1]) / Number(fraction[2]) : Number(plain);
    assert.ok(Number.isFinite(number), `not a number: "${text}"`);
    return number;
}

const same = (a, b) => Math.abs(a - b) < 1e-9;
const gcd = (a, b) => (b ? gcd(b, a % b) : a);

// The right result of a question, worked out here independently of the generators.
function solve(question) {
    let m;
    if ((m = /^Kürze (\d+)\/(\d+) so weit wie möglich\.$/.exec(question))) return m[1] / m[2];
    if ((m = /^(\d+) % von (\d+)$/.exec(question))) return (m[1] * m[2]) / 100;
    if ((m = /^(\d+) · x ([+−]) (\d+) = ([^ ]+);  x( = \?)?$/.exec(question))) {
        return (value(m[4]) + (m[2] === '+' ? -m[3] : +m[3])) / m[1];
    }
    if ((m = /^f\(x\) = (\d+) · x \+ (\d+);  f\((\d+)\)$/.exec(question))) return m[1] * m[3] + +m[2];
    if ((m = /^(\d+)([⁰¹²³⁴⁵⁶])$/.exec(question))) return m[1] ** SUPERSCRIPT.indexOf(m[2]);
    if ((m = /^(\d+) ([+·]) \? = (\d+)$/.exec(question))) return m[2] === '+' ? m[3] - m[1] : m[3] / m[1];
    const upper = solveUpper(question);
    if (upper !== undefined) return upper;
    m = /^([^ ]+) ([+−·:]) ([^ ]+)( = \?)?$/.exec(question);
    assert.ok(m, `unexpected question: ${question}`);
    const [a, b] = [value(m[1]), value(m[3])];
    return { '+': a + b, '−': a - b, '·': a * b, ':': a / b }[m[2]];
}

// The forms of grades 7 to 13 (src/tasks/maths-upper.js), worked out independently.
function solveUpper(question) {
    const SUPER = '⁰¹²³⁴', LOGS = { '₂': 2, '₃': 3, '₄': 4, '₅': 5, '₆': 6, '₇': 7, '₁₀': 10 };
    const plain = question.replace(/\u00a0/g, '');
    let m;
    if ((m = /^√([\d,]+)(?: = \?)?$/.exec(plain))) return Math.sqrt(m[1].replace(',', '.'));
    if ((m = /^(sin|cos|tan) α = (\d+)\/(\d+), (\w+) (\d+)cm;  (\w+) in cm$/.exec(plain))) {
        assert.deepEqual([m[6], m[4]], { sin: ['Gegenkathete', 'Hypotenuse'], cos: ['Ankathete', 'Hypotenuse'], tan: ['Gegenkathete', 'Ankathete'] }[m[1]], question);
        return (m[5] * m[2]) / m[3];
    }
    if ((m = /^x² = (\d+);  x > 0;  x$/.exec(plain))) return Math.sqrt(m[1]);
    if ((m = /^Rechtwinkliges Dreieck: a = (\d+), b = (\d+);  c$/.exec(plain))) return Math.hypot(m[1], m[2]);
    if ((m = /^Rechtwinkliges Dreieck: c = (\d+), a = (\d+);  b$/.exec(plain))) return Math.sqrt(m[1] ** 2 - m[2] ** 2);
    if ((m = /^f\(x\) = x² \+ (\d*)(x?);  f\((\d+)\)$/.exec(plain))) return m[3] ** 2 + (m[1] || 1) * (m[2] ? m[3] : 1);
    if ((m = /^Gegenkathete (\d+), Ankathete (\d+), Hypotenuse (\d+)\.  (sin|cos|tan) α = \?$/.exec(plain))) {
        assert.equal(m[1] ** 2 + m[2] ** 2, m[3] ** 2, question);
        return { sin: m[1] / m[3], cos: m[2] / m[3], tan: m[1] / m[2] }[m[4]];
    }
    if ((m = /^(\d+) hoch ([½⅓]) = \?$/.exec(plain))) return Math.round(m[1] ** (m[2] === '½' ? 1 / 2 : 1 / 3));
    if ((m = /^log(₂|₃|₄|₅|₆|₇|₁₀) (\d+)$/.exec(plain))) return Math.round(Math.log(m[2]) / Math.log(LOGS[m[1]]));
    if ((m = /^log(₂|₃|₄|₅|₆|₇|₁₀) \(1\/(\d+)\) = \?$/.exec(plain))) return -Math.round(Math.log(m[2]) / Math.log(LOGS[m[1]]));
    if ((m = /^log(₂|₃|₄|₅|₆|₇|₁₀) x = (\d+);  x$/.exec(plain))) return LOGS[m[1]] ** m[2];
    if ((m = /^Start (\d+), (verdoppelt|verdreifacht|halbiert) sich jede Stunde\.  Wert nach (\d+) Stunden$/.exec(plain))) return m[1] * { verdoppelt: 2, verdreifacht: 3, halbiert: 1 / 2 }[m[2]] ** m[3];
    if ((m = /^Start (\d+), (verdoppelt|verdreifacht|halbiert) sich jede Stunde\.  Stunden bis (\d+)$/.exec(plain))) return Math.log(m[3] / m[1]) / Math.log({ verdoppelt: 2, verdreifacht: 3, halbiert: 1 / 2 }[m[2]]);
    if ((m = /^(sin|cos) \(?(−?\d+)°\)? = \?$/.exec(plain))) return Math[m[1]]((m[2].replace('−', '-') * Math.PI) / 180);
    if ((m = /^Steigung der Geraden durch \((\d+)\|(\d+)\) und \((\d+)\|(\d+)\)$/.exec(plain))) return (m[4] - m[2]) / (m[3] - m[1]);
    if ((m = /^f\(x\) = (\d+)x([²³])(?: \+ (\d*)x)?;  f′\((\d+)\)$/.exec(plain))) {
        const power = SUPER.indexOf(m[2]);
        return m[1] * power * m[4] ** (power - 1) + (m[3] === '' ? 1 : Number(m[3] ?? 0));
    }
    if ((m = /^\((\d+)\|(\d+)\|(\d+)\) ∘ \((\d+)\|(\d+)\|(\d+)\)$/.exec(plain))) return m[1] * m[4] + m[2] * m[5] + m[3] * m[6];
    if ((m = /^Binomialverteilt mit n = (\d+), p = 0,(\d+);  Erwartungswert$/.exec(plain))) return m[1] * `0.${m[2]}`;
    if ((m = /^Binomialverteilt mit p = 0,(\d+), Erwartungswert (\d+);  n$/.exec(plain))) return m[2] / `0.${m[1]}`;
    if ((m = /^(\d+) Würfe mit einem Würfel\.  \S+en im Mittel$/.exec(plain))) return m[1] / 6;
    if ((m = /^Ein \S+ \S+ (?:mit )?(?:mit )?p = 0,(\d+)(?: fehlerhaft)?\.  \S+ im Mittel (?:bei|aus) (\d+) \S+$/.exec(plain))) return m[2] * `0.${m[1]}`;
    if ((m = /^x² ([+−]) (\d+)x \+ (\d+) = \(x ([+−]) \?\)²$/.exec(plain))) { assert.ok(m[1] === m[4] && m[2] ** 2 === 4 * m[3], question); return m[2] / 2; }
    if ((m = /^x² − (\d+) = \(x \+ \?\) · \(x − \?\)$/.exec(plain))) return Math.sqrt(m[1]);
    if ((m = /^(\d+) · (\d+) = (\d+)² − \?$/.exec(plain))) return m[3] ** 2 - m[1] * m[2];
    if ((m = /^∫([₀₁₂])([¹²³⁴]) \(?(\d+)x([²³]?)(?: \+ (\d+)\))? dx$/.exec(plain))) { // cut into thin strips, each as high as in its middle
        const [from, to, power] = ['₀₁₂'.indexOf(m[1]), SUPER.indexOf(m[2]), m[4] ? SUPER.indexOf(m[4]) : 1], strips = 20000, wide = (to - from) / strips;
        let area = 0;
        for (let n = 0; n < strips; n++) area += wide * (m[3] * (from + (n + 0.5) * wide) ** power + Number(m[5] ?? 0));
        assert.ok(to > from && Math.abs(area - Math.round(area)) < 1e-3, question);
        return Math.round(area);
    }
    if ((m = /^Du würfelst einmal\.  P\((.+)\) = \?$/.exec(plain))) {
        const event = DIE_EVENTS.find((each) => each.text === m[1]);
        assert.ok(event.faces.every((face) => face >= 1 && face <= 6) && new Set(event.faces).size === event.faces.length, question);
        return event.faces.length / 6;
    }
    if ((m = /^Beutel: (\d+) ([a-zäöü]+)e, (\d+) ([a-zäöü]+)e Kugeln\. Du ziehst eine\.  P\(([a-zäöü]+)\) = \?$/.exec(plain))) {
        assert.ok(m[2] === m[5] && m[4] !== m[5], question);
        return m[1] / (Number(m[1]) + Number(m[3]));
    }
    return undefined;
}

// (x + 3)² and the like: the one choice that is the same term, tried at two places.
const termAt = (term, x) => Function('x', `return ${term.replace(/−/g, '-').replace(/\)²/g, ')**2').replace(/(\d)x/g, '$1*x').replace(/x²/g, '(x*x)').replace(/ · /g, '*')}`)(x);
function assertBinomial(task) {
    const question = task.question.replace(' = ?', '');
    const right = task.choices.filter((choice) => [3, 7].every((x) => termAt(choice, x) === termAt(question, x)));
    assert.deepEqual(right, [task.answer], task.question);
}

function assertRemainder(task) {
    const [, number, divisor] = /^(\d+) : (\d+) = \?$/.exec(task.question).map(Number);
    const right = task.choices.filter((choice) => {
        const [, whole, rest] = /^(\d+) Rest (\d+)$/.exec(choice).map(Number);
        return whole * divisor + rest === number && rest < divisor;
    });
    assert.deepEqual(right, [task.answer], task.question);
    assert.ok(!task.answer.endsWith('Rest 0'), task.question);
}

function assertTask(task) {
    const text = `${task.question} -> ${task.answer}`;
    if (task.input === 'number') {
        assert.deepEqual(Object.keys(task).filter((key) => !['figure', 'hint', 'fact'].includes(key)).sort(), ['answer', 'chapter', 'entry', 'input', 'question', 'why'], text);
        assert.match(task.answer, /^\d{1,5}$/, `${text}: must fit the number pad`);
        if (isMiddle(task)) return assertMiddle(task);
        assert.ok(same(solve(task.question), Number(task.answer)), text);
        return;
    }
    assert.deepEqual(Object.keys(task).filter((key) => !['figure', 'hint', 'fact'].includes(key)).sort(), ['answer', 'chapter', 'choices', 'entry', 'input', 'question', 'why'], text);
    assert.equal(task.input, 'choice', text);
    assert.equal(task.choices.length, 3, text);
    assert.equal(new Set(task.choices).size, 3, `${text}: ${task.choices}`);
    if (isMiddle(task)) return assertMiddle(task);
    if (isQuantity(task)) return assertQuantity(task);
    assert.ok(/( = \?|\.)$/.test(task.question), `${text}: a tapped question is shown as it is`);
    if (task.answer.includes('Rest')) return assertRemainder(task);
    if (/^\(\d?x /.test(task.question)) return assertBinomial(task);
    const result = solve(task.question);
    const right = task.choices.filter((choice) => same(value(choice), result));
    assert.deepEqual(right, [task.answer], `${text}: exactly one choice may be right (${task.choices})`);
    if (task.question.startsWith('Kürze')) {
        const [top, bottom] = task.answer.split('/').map(Number);
        assert.equal(gcd(top, bottom), 1, text);
    }
}

function tasks(grade, count = 600, subject = 'math') {
    const random = seeded(grade * 100 + 7);
    return Array.from({ length: count }, () => newTask({ subject, grade, random }));
}

test('every grade gets right maths tasks that the screens can ask', () => {
    for (const grade of GRADES) for (const task of tasks(grade)) assertTask(task);
});

test('an unknown or missing subject gets maths', () => {
    for (const subject of ['something-new', undefined]) for (const task of tasks(4, 50, subject)) assertTask(task);
});

const PICKED = /^(Welche Zahl ist |Was passt|Im Beutel: )|Das ist …$/;
test('grades 1 to 3 stay in their number range and type every answer but the remainder, those with a unit and what is a sign or a word', () => {
    for (const [grade, max] of [[1, 20], [2, 100], [3, 1000]]) {
        for (const task of tasks(grade)) {
            if (task.answer.includes('Rest') || isQuantity(task) || task.question.startsWith('Rechteck')) continue;
            assert.equal(task.input, PICKED.test(task.question) ? 'choice' : 'number', task.question);
            const numbers = [...task.question.matchAll(/\d+/g)].map(Number);
            if (/[+−]/.test(task.question)) assert.ok(Math.max(...numbers, Number(task.answer) || 0) <= max, `grade ${grade}: ${task.question}`);
            assert.ok(task.input === 'choice' || Number(task.answer) >= 1, task.question);
        }
    }
    assert.ok(tasks(1).filter((task) => !isMiddle(task)).every((task) => /^\d+ [+−] (\d+|\? = [12]0)$/.test(task.question)));
    assert.ok(tasks(2).some((task) => task.question.includes('·')));
    assert.ok(tasks(3).some((task) => Number(task.answer) > 100));
});

test('class 1 reckons to 10 first, then to 20 without going over the ten, then over it', () => {
    const asked = (closed) => { const random = seeded(11); return Array.from({ length: 500 }, () => newTask({ subject: 'maths', grade: 1, random, closed })); };
    const numbers = ({ question, answer }) => [...question.matchAll(/\d+/g)].map(Number).concat(Number(answer) || 0);
    const over = ({ question, answer, chapter }) => { if (!['plus', 'minus', 'overTen'].includes(chapter.slice(5))) return false; const [a, b] = numbers({ question, answer }); return question.includes('−') ? a > 10 && a % 10 > 0 && a % 10 < b % 10 : !question.includes('?') && (a % 10) + (b % 10) > 10; };
    assert.ok(asked(['math:range', 'math:overTen']).every((task) => Math.max(...numbers(task)) <= 10));
    const apart = asked(['math:overTen']);
    assert.ok(apart.some((task) => Math.max(...numbers(task)) > 10) && !apart.some(over), apart.find(over)?.question);
    const all = asked([]);
    assert.ok(all.some(over) && all.filter(({ chapter }) => chapter === 'math:overTen').every(over));
});

test('times tables and plus/minus stay the larger part in grades 2 to 4', () => {
    for (const grade of [2, 3, 4]) {
        const all = tasks(grade, 1000);
        const core = all.filter((task) => CORE.test(task.question) && !/0 · /.test(task.question));
        assert.ok(core.length > all.length / 2, `grade ${grade}: ${core.length} of ${all.length}`);
    }
});

test('in grades 1 to 4 most tasks are number pairs, times tables and dividing under 100', () => {
    const basics = [/^\d+ \+ \? = 10*$|^\d+ \+ \? = 20$/, /^\d{1,2} · \d{1,2}$/, /^\d{1,3} : \d{1,2}$|^\d{1,2} · \? = \d+$/];
    for (const [grade, least] of [[1, 0.4], [2, 0.5], [3, 0.5], [4, 0.45]]) {
        const all = tasks(grade, 1000), counts = basics.map((basic) => all.filter((task) => basic.test(task.question)).length);
        assert.ok(counts.reduce((sum, count) => sum + count) > all.length * least, `grade ${grade}: ${counts}`);
        assert.ok(counts.slice(0, grade === 1 ? 1 : 3).every((count) => count >= 60), `grade ${grade}: ${counts}`);
    }
});

test('each topic first appears in its grade', () => {
    const firstGrade = (pattern) => GRADES.find((grade) => tasks(grade).some((task) => !isQuantity(task) && !isMiddle(task) && pattern.test(task.question)));
    assert.equal(firstGrade(/ : \d+$/), 2, 'division');
    assert.equal(firstGrade(/ : \d+ = \?$/), 3, 'division with remainder');
    assert.equal(firstGrade(/^[2-9]0 · [2-9]$/), 3, 'tens times a table number');
    assert.equal(firstGrade(/^[2-9]0 · [2-9]0$/), 4, 'tens times tens');
    assert.equal(firstGrade(/\s000/), 4, 'large numbers');
    assert.equal(firstGrade(/−\d/), 5, 'negative numbers');
    assert.equal(firstGrade(/[²³⁴⁵⁶]/), 5, 'powers');
    assert.equal(firstGrade(/\//), 6, 'fractions');
    assert.equal(firstGrade(/,\d/), 6, 'decimals');
    assert.equal(firstGrade(/%/), 6, 'percent');
    assert.equal(firstGrade(/x/), 7, 'equations');
    assert.equal(firstGrade(/f\(/), 8, 'functions');
});

test('sign tasks always have something negative in them', () => {
    for (const task of tasks(7, 2000)) {
        const signs = /^\(?[−\d]+\)? [+−·] \(?[−\d]+\)? = \?$/.test(task.question);
        if (signs) assert.ok(/−\d/.test(task.question) || task.answer.startsWith('−'), task.question);
    }
});

test('the same draws give the same task', () => {
    for (const grade of GRADES) {
        assert.deepEqual(newTask({ subject: 'math', grade, random: seeded(42) }), newTask({ subject: 'math', grade, random: seeded(42) }));
    }
});

test('chance comes only from the injected random', (t) => {
    t.mock.method(Math, 'random', () => {
        throw new Error('Math.random must not be used');
    });
    t.mock.method(Date, 'now', () => {
        throw new Error('Date.now must not be used');
    });
    for (const grade of GRADES) for (const task of tasks(grade, 50)) assertTask(task);
});

test('the edges of random give right tasks too', () => {
    for (const grade of GRADES) {
        for (let step = 0; step <= 40; step++) assertTask(newTask({ subject: 'math', grade, random: () => step / 40 }));
        assertTask(newTask({ subject: 'math', grade, random: () => 0.999999 }));
    }
});

test('a missing or odd grade still gives a task', () => {
    const easy = (task) => isMiddle(task) || /^\d+ [+−] (\d+|\? = [12]0)$/.test(task.question) && Number(task.answer) <= 20;
    for (const grade of [undefined, null, '', 'abc', 0, -3]) assert.ok(easy(newTask({ subject: 'math', grade, random: seeded(3) })), String(grade));
    assertTask(newTask({ subject: 'math', grade: '2', random: seeded(3) }));
    assertTask(newTask({ subject: 'math', grade: 99, random: seeded(3) }));
});

test('check accepts what a child types and rejects the rest without throwing', () => {
    const task = { question: '7 · 8', answer: '56', input: 'number' };
    for (const right of ['56', 56, ' 56 ', '056']) assert.equal(check(task, right), true);
    for (const wrong of ['55', 57, '', '   ', null, undefined, 'abc', '5 6', '56a', '-56', '56.0', NaN, {}]) {
        assert.equal(check(task, wrong), false);
    }
});

test('grade 2 divides only inside the core rows 1, 2, 5 and 10, and turns the squares round', () => {
    const divisions = tasks(2, 3000).filter((task) => task.question.includes(' : '));
    assert.ok(divisions.length > 100);
    assert.ok(divisions.some(({ question }) => question === '49 : 7'));
    for (const task of divisions) {
        const [number, divisor] = task.question.split(' : ').map(Number);
        assert.ok(number === divisor ** 2 || [divisor, number / divisor].some((each) => [1, 2, 5, 10].includes(each)) && divisor > 1 || number === divisor, task.question);
        assert.ok(number <= 100, task.question);
    }
    assert.ok(tasks(3, 1000).every((task) => !/^[2-9]0 · [2-9]0$/.test(task.question)));
});

test('the Gymnasium topics come in the grade the plan names', () => {
    const firstGrade = (pattern) => GRADES.find((grade) => tasks(grade, 1500).some((task) => !isQuantity(task) && !isMiddle(task) && pattern.test(task.question)));
    assert.equal(firstGrade(/^\d+\/\d+ [·:] /), 6, 'fractions times and by');
    assert.equal(firstGrade(/^\d+,\d+ [·:] /), 6, 'decimals times and by');
    assert.equal(firstGrade(/^\(x /), 7, 'binomial formulas');
    assert.equal(firstGrade(/P\(/), 8, 'Laplace');
    assert.equal(firstGrade(/√/), 9, 'square roots');
    assert.equal(firstGrade(/Dreieck/), 9, 'Pythagoras');
    assert.equal(firstGrade(/α/), 9, 'sin, cos, tan at the triangle');
    assert.equal(firstGrade(/^log/), 10, 'logarithm');
    assert.equal(firstGrade(/°/), 10, 'sine and cosine function');
    assert.equal(firstGrade(/f′/), 11, 'derivative');
    assert.equal(firstGrade(/∘/), 12, 'dot product');
    assert.equal(firstGrade(/∫/), 13, 'integral');
    for (const grade of [9, 10, 11, 12, 13]) assert.ok(new Set(tasks(grade, 3000).map((task) => task.question)).size >= 150, `grade ${grade}`);
});

test('one x is written x, not 1x, and a scalar product has something to reckon', () => {
    const random = seeded(5);
    for (const kind of ['quadraticValue', 'derivative', 'dotProduct']) {
        for (let n = 0; n < 2000; n++) {
            const { question } = MATHS_GENERATORS[kind](random);
            assert.doesNotMatch(question, /(?<!\d)1x|\(0\|0\|0\)/, question);
        }
    }
});

test('lines take turns: every one of a list comes, never one twice in a row, each list by itself', () => {
    const turn = inTurn(seeded(4)), praise = ['a', 'b', 'c'], more = ['x', 'y'], said = Array.from({ length: 9 }, () => { turn(more); return turn(praise); });
    assert.deepEqual([...new Set(said)].sort(), praise);
    assert.ok(said.every((each, i) => each !== said[i - 1]));
    assert.equal(turn(['only']), 'only');
});

// Works out the tasks of src/tasks/maths-linked.js and maths-applied.js on its own: terms by reckoning them, parabolas and unknown numbers by trying, moved graphs and derivatives with a function put in.
import assert from 'node:assert/strict';

const plain = (text) => text.replace(/\u00a0/g, ' ').replaceAll('−', '-').replaceAll('·', '*').replace(/(\d),(?=\d)/g, '$1.');
const LN = 'Math.log', near = (a, b) => Math.abs(a - b) < 1e-4 * Math.max(1, Math.abs(a));
/** What is written, as a function of x and of f. */
const made = (text) => Function('x', 'f', `return ${plain(text).replace(/ für x ≥ 0/, '').replace(/([\d.]+)ˣ/g, '($1)**x').replace(/eˣ/g, 'Math.exp(x)').replace(/√x/g, 'Math.sqrt(x)').replace(/ln\(/g, `${LN}(`).replace(/(sin|cos)\(/g, 'Math.$1(')
    .replace(/(\d)x/g, '$1*x').replace(/x([²³⁴⁵])/g, (_, high) => `x**${'²³⁴⁵'.indexOf(high) + 2}`).replace(/ : /g, ' / ').replace(/-(x|\d+\*x|\d+)\*\*/g, '-1*$1**').replace(/-(\d*\*?)(x\*\*\d)/g, '-1*$1$2')}`);
const slope = (f, x) => (f(x + 1e-6) - f(x - 1e-6)) / 2e-6;
const tried = (task, right) => { const good = task.choices.filter(right); assert.deepEqual(good, [task.answer], `${task.question} ${task.choices.join(' | ')}`); };
const whole = Array.from({ length: 150 }, (_, n) => n + 1), fine = Array.from({ length: 4000 }, (_, n) => (n + 1) / 100);
const area = (f, to, steps = 2000) => Array.from({ length: steps }, (_, n) => f(((n + 0.5) * to) / steps)).reduce((sum, one) => sum + one, 0) * (to / steps);
const only = (list, said) => { assert.equal(list.length, 1, `${said}: ${list}`); return list[0]; }; // one number fits and no other
const SOME = (x) => Math.sin(x) + 0.3 * x * x + 0.7 * x + 4; // a graph that is like no other when moved, stretched or mirrored

export const LINKED_WAYS = {
    linkedTerms(question) {
        const story = /^Von (\d+) Drachen fliegen (\d)\/(\d), und davon singen (\d)\/(\d)/.exec(question), share = /^(\d)\/(\d) von (\d+)$/.exec(question);
        if (story) { const [, all, p, q, r, s] = story.map(Number); return (((all * p) / q) * r) / s; }
        if (share) return (share[1] * share[3]) / share[2];
        return Function(`return ${plain(question).replace(/(\d)\/(\d)/g, '($1/$2)')}`)();
    },
    parabolaUses(question) {
        const line = Array.from({ length: 8000 }, (_, n) => n / 100), most = (f) => Math.max(...line.map(f)), [, fence] = /(\d+) m Zaun/.exec(plain(question)) ?? [];
        if (question.includes('Mauer')) return most((x) => x * (fence - 2 * x));
        if (question.includes('Zaun')) return most((x) => x * (fence / 2 - x));
        if (question.startsWith('Zwei')) { const both = Number(/\d+/.exec(question)[0]); return most((x) => x * (both - x)); }
        if (question.startsWith('Ball')) { const up = Number(/= (\d+)t/.exec(question)[1]), high = (t) => up * t - 5 * t * t; return question.includes('landet') ? line.find((t) => t > 0 && high(t) <= 0) : most(high); }
        if (question.includes('schneiden')) { const right = made(/und y = (.*) schneiden/.exec(question)[1]); return line.find((x) => x > 0 && near(x * x, right(x))); }
        const [left, right] = question.split(';')[0].split(' = ').map(made);
        return line.find((x) => x > 0 && near(left(x), right(x)));
    },
    movedGraph(question, task) {
        const point = /^Wo landet P\((.\d*) \| (\d+)\), wenn aus f\(x\) der Graph (.*) wird/.exec(question.replace(/\u00a0/g, ' ')), [, n] = /(\d)/.exec(question) ?? [];
        if (point) { const x = Number(plain(point[1])), y = Number(point[2]), graph = made(point[3]); return tried(task, (one) => { const [u, v] = plain(one).match(/-?\d+/g).map(Number); return near(graph(u, (at) => y + 7 * (at - x)), v); }); }
        const places = [-2.5, -0.4, 1.3, 3.7], to = question.includes('rechts') ? (x, y) => [x + +n, y] : question.includes('links') ? (x, y) => [x - n, y] : question.includes('höher') ? (x, y) => [x, y + +n] : question.includes('tiefer') ? (x, y) => [x, y - n]
            : question.includes('hoch') ? (x, y) => [x, y * n] : question.includes('breit') ? (x, y) => [x * n, y] : question.includes('schmal') ? (x, y) => [x / n, y] : question.includes('x-Achse') ? (x, y) => [x, -y] : question.includes('y-Achse') ? (x, y) => [-x, y] : (x, y) => [-x, -y];
        return tried(task, (one) => places.every((x) => { const [u, v] = to(x, SOME(x)); return near(made(one)(u, SOME), v); }));
    },
    limits(question, task) {
        const joined = /^f\(x\) = (.*) bis x = (\d), danach x \+ c/.exec(question);
        if (joined) return made(joined[1])(Number(joined[2])) - joined[2];
        if (question.startsWith('Wo ')) { const [, term, side] = /f\(x\) = (.*) hin für x → (.)∞/.exec(question), value = made(term)(side === '+' ? 1e4 : -1e4); assert.ok(Math.abs(value) > 1e4); return tried(task, (one) => one === (value > 0 ? '+∞' : '−∞')); }
        return Math.round(made(/^f\(x\) = (.*);/.exec(question)[1])(1e4) * 100) / 100;
    },
    waveSlope(question, task) {
        const [, term] = /f\(x\) = (.*?)(?:;|\?)/.exec(question), f = made(term);
        return question.startsWith('Welche') ? tried(task, (one) => [0.3, 1.1, 2.2].every((x) => near(made(one)(x), slope(f, x)))) : slope(f, 0);
    },
    threeEquations(question) {
        const text = plain(question), few = Array.from({ length: 41 }, (_, n) => n - 5), asked = /\.\s+(\w)$/.exec(text)[1];
        const parabola = /\+ (\d+) durch P\((-?\d+) \| (-?\d+)\) und Q\((-?\d+) \| (-?\d+)\)/.exec(text);
        if (parabola) { const [, c, u, v, s, t] = parabola.map(Number); return only(few.flatMap((a) => few.filter((b) => a * u * u + b * u + c === v && a * s * s + b * s + c === t).map((b) => ({ a, b })[asked])), text); }
        const left = text.replace(/\.\s+\w$/, '').split(', ').map((one) => Function('x', 'y', 'z', `return ${one.replace(' = ', ' - ')}`)); // each is 0 for the right numbers
        const free = left.map((f) => -f(0, 0, 0)), rows = left.map((f, n) => [f(1, 0, 0), f(0, 1, 0), f(0, 0, 1)].map((one) => one + free[n]));
        const det = ([[a, b, c], [d, e, f], [g, h, i]]) => a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g), column = 'xyz'.indexOf(asked);
        return det(rows.map((row, n) => row.map((one, k) => (k === column ? free[n] : one)))) / det(rows); // Cramer's rule
    },
    foundParameter(question) {
        const text = plain(question), sum = /^∫₀(.) a(\S+) dx = (\d+)/.exec(text), into = (term) => { const f = made(term.replace(/\ba(?=x)/g, 'f[0]*').replace(/\bb(?=x)/g, 'f[1]*').replace(/\ba\b/g, 'f[0]')); return (...numbers) => (x) => f(x, numbers); };
        if (sum) { const to = '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(sum[1]); const one = area(made(sum[2]), to); return only(whole.filter((a) => near(a * one, Number(sum[3]))), text); }
        const both = /^f\(x\) = (.*) mit f\(1\) = (\d+) und f′\(1\) = (\d+)\.\s+(\w)/.exec(text), few = whole.slice(0, 20);
        if (both) { const put = into(both[1]); return only(few.flatMap((a) => few.filter((b) => { const f = put(a, b); return near(f(1), Number(both[2])) && near(slope(f, 1), Number(both[3])); }).map((b) => ({ a, b })[both[4]])), text); }
        const [, term, x, what, steep] = /^f\(x\) = (.*) hat bei x = (\d+) (?:den |die |einen )(\S+?)(?: (\d+))?\.\s+a$/.exec(text), at = Number(x), bent = (f) => (f(at + 1e-3) - 2 * f(at) + f(at - 1e-3)) / 1e-6;
        const put = into(term), fits = { Steigung: (f) => near(slope(f, at), Number(steep)), Wendepunkt: (f) => Math.abs(bent(f)) < 1e-2, Tiefpunkt: (f) => f(at) < f(at + 0.01) && f(at) < f(at - 0.01) }[what];
        return only(whole.filter((a) => fits(put(a))), text);
    },
    calculusUsed(question) {
        const text = plain(question), numbers = text.match(/\d+/g).map(Number), best = (f) => fine.reduce((top, x) => (f(x) > f(top) + 1e-9 ? x : top));
        if (text.startsWith('Pappe')) return best((x) => (2 * x < numbers[0] ? x * (numbers[0] - 2 * x) ** 2 : -1));
        if (text.startsWith('Rechteck')) { const high = made(/y = (.*)\.  /.exec(question)[1]); return best((x) => x * high(x)); }
        if (text.startsWith('Kosten')) { const cost = made(/Stück: (.*)\.  /.exec(question)[1]); return best((x) => -cost(x)); }
        if (text.startsWith('Gewinn')) { const f = made(/€: (.*)\.  /.exec(question)[1]), x = best(f); return text.includes('Größter') ? Math.round(f(x)) : x; }
        if (text.startsWith('Im Fass')) return Math.round(numbers[0] + area((t) => numbers[1] * t, numbers[2]));
        const speed = made(/v\(t\) = (.*) \(in/.exec(question)[1].replace(/t/g, 'x'));
        return Math.round(area(speed, text.includes('bremst') ? fine.find((t) => speed(t) <= 1e-9) : Number(/Weg in (\d+) s/.exec(text)[1])));
    },
    rootsAndLogs(question, task) {
        const [, term] = /f\(x\) = (.*?)(?:;|\?$)/.exec(question), f = made(term);
        if (question.includes('Umkehrfunktion')) return tried(task, (one) => [0.5, 1.2, 2.3].every((x) => near(made(one)(f(x)), x)));
        if (question.includes('Welche Ableitung')) return tried(task, (one) => [0.5, 1.2, 2.3].every((x) => near(made(one)(x), slope(f, x))));
        return slope(f, Number(/f′\((\d+)\)/.exec(question)[1]));
    },
};

const wayOf = (task) => LINKED_WAYS[/^math:(\w+)$/.exec(task.chapter ?? '')?.[1]];
export const isLinked = (task) => Boolean(wayOf(task));
/** The answer is right, and of those to be picked the only right one. */
export function assertLinked(task, way = wayOf(task)) {
    const right = way(task.question.replace(/\s=\s\?$/, ''), task), said = `${task.question} -> ${task.answer} of ${task.choices ?? 'any number'}, reckoned ${right}`;
    if (right !== undefined) assert.deepEqual((task.choices ?? [task.answer]).filter((one) => near(right, Number(plain(one)))), [task.answer], said); // a number to be typed, also as gates of a game
}

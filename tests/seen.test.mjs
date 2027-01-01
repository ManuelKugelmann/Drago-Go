// Tasks about something drawn: the answer is read off the drawing a second time, as a child would.
import test from 'node:test';
import assert from 'node:assert/strict';
import { MATHS_BY_GRADE } from '../src/data/curriculum.js';
import { FOLDS, NETS, NOT_NETS, PURSES, SHAPES } from '../src/data/tasks/maths-seen.js';
import { entryOf, fits } from '../src/tasks/entry.js';
import { MATHS_GENERATORS } from '../src/tasks/maths.js';
import { folded } from '../src/tasks/maths-space.js';
import { SEEN } from '../src/tasks/maths-seen.js';
import { drawnSeen } from '../src/tasks/seen-drawing.js';
import { newTask } from '../src/tasks/tasks.js';
import { seeded } from './seeded.mjs';

const DRAWS = 1200;
const asked = MATHS_BY_GRADE.flatMap((row) => Object.keys(row.kinds).filter((kind) => SEEN.has(kind)).map((kind) => ({ kind, row })));
const count = (svg, what) => svg.split(what).length - 1;
const sum = (numbers) => numbers.reduce((a, b) => a + b, 0);
const angle = (path) => { const [x, y, u, v] = path.match(/-?[\d.]+/g).map(Number); return (Math.atan2(u - x, y - v) * 180 / Math.PI + 360) % 360; };

/** What is asked about the rows of a list, whose names stand in front of them. */
function ofRows(numbers, svg, { question }) {
    const names = [...svg.matchAll(/class="side">([^<]+)</g)].map(([, name]) => name), of = (name) => numbers[names.indexOf(name)], told = names.filter((name) => question.includes(name)).sort((a, b) => question.indexOf(a) - question.indexOf(b));
    assert.ok(names.length === 3 && numbers.length === 3 && new Set(numbers).size === 3, question);
    if (question.includes('meisten')) return names[numbers.indexOf(Math.max(...numbers))];
    return question.includes('mehr') ? of(told[0]) - of(told[1]) : question.includes('zusammen') ? of(told[0]) + of(told[1]) : of(told[0]);
}
/** The corners of a shape drawn with lines (M, L, h, v, l), and how many lines through its middle turn it into itself; the heart has curves and is taken as it is. */
function foldsOf(d) {
    if (d.includes('C')) return 1;
    let at = [0, 0];
    const points = [...d.matchAll(/([MLhvl])([-\d. ]*)/g)].map(([, how, numbers]) => { const [a, b] = numbers.match(/-?[\d.]+/g).map(Number); return (at = how === 'h' ? [at[0] + a, at[1]] : how === 'v' ? [at[0], at[1] + a] : how === 'l' ? [at[0] + a, at[1] + b] : [a, b]); });
    const middle = [0, 1].map((n) => sum(points.map((point) => point[n])) / points.length), same = ([x, y]) => points.some(([u, v]) => Math.abs(u - x) + Math.abs(v - y) < 1.5);
    return Array.from({ length: 360 }, (_, n) => ((n - 20) * Math.PI) / 360).filter((turn) => points.every(([x, y]) => {
        const [u, v] = [x - middle[0], y - middle[1]], [c, s] = [Math.cos(2 * turn), Math.sin(2 * turn)];
        return same([middle[0] + u * c + v * s, middle[1] + u * s - v * c]);
    })).filter((turn, n, all) => !n || turn - all[n - 1] > 0.05).length;
}

/** What a child would write who reads the drawing. */
/** A band of four sides as high as each other, and a lid above and below that is as wide as the side it hangs on and as high as the next one is wide. */
const boxOf = (svg) => {
    const [above, ...rest] = [...svg.matchAll(/class="shape" d="M([\d.]+) ([\d.]+)h([\d.]+)v([\d.]+)/g)].map(([, ...numbers]) => numbers.map(Number)), below = rest.pop(), hangs = ([x, , wide, high]) => { const n = rest.findIndex(([left]) => left === x); return n >= 0 && rest[n][2] === wide && rest[(n + 1) % 4][2] === high; };
    assert.ok(rest.length === 4 && rest.every(([x, y, wide, high], n) => y === rest[0][1] && high === rest[0][3] && wide === rest[(n + 2) % 4][2] && (!n || x === rest[n - 1][0] + rest[n - 1][2])), svg);
    assert.ok(hangs(above) && hangs(below) && above[1] + above[3] === rest[0][1] && below[1] === rest[0][1] + rest[0][3], svg);
    return 'Quader';
};
/** A term as a function of x: "−2x + 1", "−(x − 2)² + 1", "2 · sin(x)". */
const asFunction = (term) => new Function('X', `return ${term.replaceAll('−', '-').replaceAll('·', '*').replace(',', '.').replace(/x/g, 'X').replace(/(\d)X/g, '$1*X').replace(/sin|cos/g, 'Math.$&').replace(/\(([^()]*)\)²/g, '(($1)*($1))')}`);
/** The points of a drawn line, counted from where the axes cross; gaps: between which x it is torn. */
const plotted = (svg, name) => {
    const unit = (([a, b]) => b - a)([.../class="mark" d="([^"]+)"/.exec(svg)[1].matchAll(/M([\d.]+) /g)].map(([, x]) => Number(x))), mx = Number(/d="M([\d.]+) [\d.]+V[^"]*m-4/.exec(svg)[1]), my = Number(/d="M[\d.]+ ([\d.]+)H[^"]*m-6/.exec(svg)[1]);
    const pieces = new RegExp(`class="${name}" d="M([^"]+)"`).exec(svg)[1].split('M').map((piece) => piece.split('L').map((one) => one.split(' ').map(Number)).map(([x, y]) => [(x - mx) / unit, (my - y) / unit]));
    assert.ok(pieces.flat().every(([x, y]) => Math.abs(x) <= 6.01 && Math.abs(y) <= 3.01), svg);
    return pieces;
};
const READ = {
    dots(svg, { question }) { const [there, free] = [count(svg, 'class="first"'), count(svg, 'class="none"')]; return question.includes('fehlen') ? free : there; },
    blocks: (svg) => 100 * count(svg, 'class="shape plate"') + 10 * count(svg, 'class="rod"') + count(svg, 'class="cube"'),
    scale(svg) { // from a number that is written there so many strokes on
        const written = [...svg.matchAll(/<text x="([\d.]+)"[^>]*>(−?\d+(?:,\d+)?)</g)].map(([, x, value]) => [Number(x), Number(value.replace('−', '-').replace(',', '.'))]), [[x0, a], [x1, b]] = [written[0], written.at(-1)], x = Number(/class="pointer" d="M([\d.]+)/.exec(svg)[1]);
        const strokes = count(/<path d="([^"]+)"/.exec(svg)[1], 'M') - 2, stroke = Math.round(((x - x0) / (x1 - x0)) * strokes);
        assert.ok(Math.abs(stroke - ((x - x0) / (x1 - x0)) * strokes) < 0.05 && !written.some(([one]) => Math.abs(one - x) < 1), svg);
        return String(Math.round((a + (stroke * (b - a)) / strokes) * 100) / 100).replace('-', '−').replace('.', ',');
    },
    plane(svg, { question }) {
        const [mark] = /class="mark" d="([^"]+)"/.exec(svg).slice(1), unit = Number(mark.match(/M([\d.]+)/g)[1].slice(1)) - Number(mark.match(/M([\d.]+)/)[1]), middle = [Number(/d="M([\d.]+) [\d.]+V[^"]*m-4/.exec(svg)[1]), Number(/d="M[\d.]+ ([\d.]+)H[^"]*m-6/.exec(svg)[1])];
        const [cx, cy] = /class="spot" cx="([\d.]+)" cy="([\d.]+)"/.exec(svg).slice(1).map(Number); let [x, y] = [(cx - middle[0]) / unit, (middle[1] - cy) / unit];
        if (svg.includes('class="mirror" d="M2 ')) { assert.ok(question.includes('x‑Achse')); y = -y; } else if (svg.includes('class="mirror"')) { assert.ok(question.includes('y‑Achse')); x = -x; } else if (svg.includes('class="origin"')) { assert.ok(question.includes('Ursprung')); [x, y] = [-x, -y]; }
        return `(${x}\u00a0|\u00a0${y})`.replaceAll('-', '−');
    },
    angle(svg) {
        const [leg, other] = ['leg', 'pointer'].map((name) => angle(new RegExp(`class="${name}" d="([^"]+)"`).exec(svg)[1])), between = Math.abs(leg - other);
        return `${Math.round(Math.min(between, 360 - between))}°`;
    },
    share(svg) { const [blue, rest] = [count(svg, 'class="four"'), count(svg, 'class="shape"')], by = [...Array(blue).keys()].map((n) => n + 1).findLast((n) => blue % n === 0 && (blue + rest) % n === 0); return `${blue / by}/${(blue + rest) / by}`; },
    sticks(svg, { question }) {
        const [one, two, three] = [...svg.matchAll(/class="match" d="([^"]+)"/g)].map(([, d]) => { const all = d.split('M').slice(1); assert.equal(new Set(all).size, all.length); return all.length; });
        assert.equal(two - one, three - two);
        return question.startsWith('Welcher Term') ? `${two - one}n + ${one - (two - one)}` : one + (Number(/(\d+)\. Bild/.exec(question)[1]) - 1) * (two - one);
    },
    squares: (svg, { question }) => (question.includes('Hölzchen') ? count(/class="match" d="([^"]+)"/.exec(svg)[1], 'M') : count(/class="four" d="([^"]+)"/.exec(svg)[1], 'M')),
    building(svg, { question }) { // every cube is drawn, those behind first; one behind another stands a little to the right and up, less than half a cube
        const faces = [...svg.matchAll(/class="face" d="M([\d.]+) ([\d.]+)h([\d.]+)/g)].map(([, ...numbers]) => numbers.map(Number)), wide = faces[0][2], [left, ground] = [Math.min(...faces.map(([x]) => x)), Math.max(...faces.map(([, y]) => y))];
        assert.equal(new Set(faces.map(([x, y]) => `${x} ${y}`)).size, faces.length);
        if (question.includes('von oben')) return count(svg, 'class="lid"');
        return question.includes('von vorne') ? new Set(faces.map(([x, y]) => `${Math.floor((x - left) / wide)} ${Math.floor((ground - y) / wide)}`)).size : faces.length;
    },
    net(svg, { question }) { // folded anew, by turning a die over its edges: [below, above, north, south, east, west]
        const cells = [...svg.matchAll(/class="(shape|four)" d="M([\d.]+) ([\d.]+)h([\d.]+)/g)].map(([, name, x, y, wide]) => ({ name, x: Math.round(x / wide), y: Math.round(y / wide) })), at = (x, y) => cells.find((one) => one.x === x && one.y === y), seen = new Map();
        const roll = (cell, [below, above, north, south, east, west]) => {
            if (!cell || seen.has(cell)) return;
            seen.set(cell, below);
            roll(at(cell.x + 1, cell.y), [east, west, north, south, above, below]); roll(at(cell.x - 1, cell.y), [west, east, north, south, below, above]); roll(at(cell.x, cell.y - 1), [north, south, above, below, east, west]); roll(at(cell.x, cell.y + 1), [south, north, below, above, east, west]);
        };
        roll(cells[0], [0, 1, 2, 3, 4, 5]);
        if (new Set([...svg.matchAll(/h([\d.]+)v([\d.]+)/g)].flatMap(([, wide, high]) => [wide, high])).size > 1) return boxOf(svg);
        assert.equal(seen.size, 6);
        if (question.startsWith('Welcher Körper')) return new Set(seen.values()).size === 6 ? 'Würfel' : 'keiner davon';
        const blue = seen.get(cells.find(({ name }) => name === 'four')), letters = [...svg.matchAll(/>([A-E])</g)].map(([, letter]) => letter);
        return letters[cells.filter(({ name }) => name !== 'four').findIndex((cell) => (seen.get(cell) ^ 1) === blue)];
    },
    enlarged(svg, { question }) {
        const [x0, y0, x1, y1] = /class="mirror" d="M([\d.]+) ([\d.]+)L([\d.]+) ([\d.]+)/.exec(svg).slice(1).map(Number), lines = [.../class="mark" d="([^"]+)"/.exec(svg)[1].matchAll(/M([\d.]+) /g)].map(([, x]) => Number(x)), [, to, from] = /(\d):(\d)/.exec(question);
        return ((Math.abs(x1 - x0) + Math.abs(y1 - y0)) / (lines[1] - lines[0])) * (to / from);
    },
    curve(svg, { question, choices }) {
        const pieces = plotted(svg, 'curve'), points = pieces.flat();
        if (question.includes('f′')) {
            const line = plotted(svg, 'pointer').flat(), [[x0, y0], [x1, y1]] = [line[0], line.at(-1)], steep = (y1 - y0) / (x1 - x0), p = Number(/f′\((−?\d)\)/.exec(question)[1].replace('−', '-')), near = points.toSorted((a, b) => Math.abs(a[0] - p) - Math.abs(b[0] - p)).slice(0, 5);
            assert.ok(near.every(([x, y]) => Math.abs(y - (y0 + steep * (x - x0))) < 0.05), `${question} touches`);
            return String(Math.round(steep * 10) / 10).replace('-', '−').replace('.', ',');
        }
        if (question.includes('Asymptote')) {
            const whole = [-4, -3, -2, -1, 0, 1, 2, 3, 4], fits = whole.flatMap((a) => whole.map((b) => [a, b])).filter(([a, b]) => points.every(([x, y]) => Math.abs((y - b) * (x - a) - 1) < 0.06));
            assert.equal(fits.length, 1, question);
            return (question.includes('senkrechte') ? `x = ${fits[0][0]}` : `y = ${fits[0][1]}`).replace('-', '−');
        }
        const said = (number) => String(Math.round(number * 10) / 10).replace('-', '−').replace('.', ','), [first, last] = [points[0], points.at(-1)], steep = (last[1] - first[1]) / (last[0] - first[0]);
        if (question.includes('Steigung')) return said(steep);
        if (question.includes('schneidet')) return said(first[1] - steep * first[0]);
        if (question.includes('Scheitel')) { // as far from it to the left as to the right: the same height; the arms leave the paper above or below it
            const [low, high] = [Math.min, Math.max].map((end) => points.reduce((best, one) => (end(one[1], best[1]) === one[1] ? one : best))), top = Math.abs(high[1]) > Math.abs(low[1]) ? low : high;
            return said(top[question.endsWith('x?') ? 0 : 1]);
        }
        const scale = question.includes('Graphen') ? Math.PI / 2 : 1, fits = choices.filter((term) => points.every(([x, y]) => Math.abs(asFunction(term)(x * scale) - y) < 0.08));
        assert.ok(fits.length === 1 && points.length > 20, `${question} ${choices.join(' | ')}: ${fits.join(' | ')}`);
        return fits[0];
    },
    boxplot(svg, { question }) {
        const [from, , to] = [...svg.matchAll(/<text x="([\d.]+)" y="[\d.]+">(\d+)</g)].map(([, x, value]) => [Number(x), Number(value)]), value = (x) => Math.round(((Number(x) - from[0]) / (to[0] - from[0])) * to[1]);
        const [, low, first, third, high] = /class="reach" d="M([\d.]+) [\d.]+H([\d.]+)M([\d.]+) [\d.]+H([\d.]+)/.exec(svg), [, left, right] = /class="shape" d="M([\d.]+) [\d.]+H([\d.]+)/.exec(svg), [, middle] = /class="pointer" d="M([\d.]+)/.exec(svg);
        assert.deepEqual([left, right], [first, third]);
        return { Median: value(middle), 'untere Quartil': value(left), 'obere Quartil': value(right), Spannweite: value(high) - value(low), Quartilsabstand: value(right) - value(left) }[/Median|untere Quartil|obere Quartil|Spannweite|Quartilsabstand/.exec(question)[0]];
    },
    dial(svg, { question }) {
        const [hour, minute] = ['hour', 'minute'].map((name) => angle(new RegExp(`class="${name}" d="([^"]+)"`).exec(svg)[1])), minutes = Math.round(minute / 6) % 60, passed = Math.round((hour - minutes / 2) / 30) % 12;
        if (question.startsWith('Es ist')) return `${passed + (question.includes('Nachmittag') ? 12 : 0)}:${String(minutes).padStart(2, '0')}\u00a0Uhr`;
        assert.equal(/halb|Viertel nach|Viertel vor/.exec(question)?.[0] ?? '', { 0: '', 15: 'Viertel nach', 30: 'halb', 45: 'Viertel vor' }[minutes], question);
        return ((passed + (minutes > 15 ? 1 : 0)) % 12) || 12;
    },
    tally: (svg, task) => ofRows([...svg.matchAll(/class="tally" d="([^"]+)"/g)].map(([, d]) => count(d, 'M')), svg, task),
    bars(svg, task) { // as far as the bar goes on the scale that is written under it
        const [from, , to] = [...svg.matchAll(/<text x="([\d.]+)" y="[\d.]+">(\d+)</g)].map(([, x, value]) => [Number(x), Number(value)]);
        return ofRows([...svg.matchAll(/class="bar" d="M([\d.]+) [\d.]+h([\d.]+)/g)].map(([, x, wide]) => { assert.equal(Number(x), from[0]); return Math.round((Number(wide) / (to[0] - from[0])) * to[1]); }), svg, task);
    },
    row(svg) { // the shortest piece that comes again and again
        const names = [...svg.matchAll(/class="(round|three|four)"/g)].map(([, name]) => ({ round: 'Kreis', three: 'Dreieck', four: 'Quadrat' }[name])), long = [1, 2, 3, 4].find((many) => names.every((name, n) => name === names[n % many]));
        assert.ok(long > 1 && names.length >= 2 * long, names.join());
        return names[names.length % long];
    },
    half: (svg) => 2 * count(svg, 'class="four"'),
    fold: (svg) => foldsOf(/class="shape" d="([^"]+)"/.exec(svg)[1]),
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
        assert.equal(entry === null, /^Wie heißt|Muster|meisten|^Wo |^Welcher |Welches Feld|Asymptote/.test(task.question), task.question);
        if (entry) assert.ok(fits({ ...task, entry }, entry.numbers));
    }
});

test('no name lies on a graph, on a point or on another name, and none moves when the answer is shown', () => {
    const named = (svg) => [...svg.matchAll(/<text x="([\d.]+)" y="([\d.]+)"[^>]*>([^<]+)</g)].map(([, x, y, words]) => ({ x: Number(x), y: Number(y) - 5, words, half: 4 * words.length }));
    const lines = (svg) => [...svg.matchAll(/class="(?:curve|pointer)" d="M([^"]+)"/g)].flatMap(([, d]) => d.split('M')).flatMap((piece) => { const points = piece.split('L').map((one) => one.split(' ').map(Number)); return points.flatMap(([x, y], n) => { const [u, v] = points[n + 1] ?? [x, y]; return Array.from({ length: 10 }, (_, i) => [x + ((u - x) * i) / 10, y + ((v - y) * i) / 10]); }); });
    for (const kind of ['gridPoint', 'mirroredPoint', 'lineTerm', 'parabolaTerm', 'poleLine', 'waveTerm', 'tangentSlope']) {
        const random = seeded(8);
        for (let n = 0; n < 250; n++) {
            const { seen } = MATHS_GENERATORS[kind](random, { from: 11, max: 1000 }), svg = drawnSeen(seen, true), names = named(svg), spots = [...svg.matchAll(/class="spot[^"]*" cx="([\d.]+)" cy="([\d.]+)"/g)].map(([, x, y]) => [Number(x), Number(y)]), graph = lines(svg), text = JSON.stringify(seen);
            for (const { x, y, words, half } of names) {
                assert.ok(!graph.some(([u, v]) => Math.abs(u - x) < half && Math.abs(v - y) < 5), `${words} on the graph: ${text}`);
                assert.ok(!spots.some(([u, v]) => Math.abs(u - x) < half + 3 && Math.abs(v - y) < 8), `${words} on a point: ${text}`);
            }
            assert.ok(names.every((one, i) => names.every((other, j) => j <= i || Math.abs(one.x - other.x) >= one.half + other.half || Math.abs(one.y - other.y) >= 9)), `two names: ${text}`);
            assert.ok(named(drawnSeen(seen)).every((one) => names.some((other) => other.words === one.words && other.x === one.x && other.y === one.y)), text);
        }
    }
});

test('with the answer the drawing shows it: the next shape, both sides of the mirror, the lines to fold at', () => {
    const random = seeded(6), solved = (kind, row) => { const task = MATHS_GENERATORS[kind](random, row); return { ...task, svg: drawnSeen(task.seen, true) }; };
    for (let n = 0; n < 300; n++) {
        const { svg, answer } = solved('patterns', { from: 2, max: 100 });
        assert.equal({ round: 'Kreis', three: 'Dreieck', four: 'Quadrat' }[/class="solved"><\w+ class="(\w+)"/.exec(svg)[1]], answer);
        const { svg: seen, answer: many, question } = solved('mirrors', { from: 3, max: 1000 });
        assert.equal(question.includes('Kästchen') ? count(seen, 'class="four') : count(/class="fold" d="([^"]+)"/.exec(seen)[1], 'M'), Number(many), question);
    }
});

test('all eleven nets of the cube, none twice; the others bring exactly two squares to one side', () => {
    const cells = (form) => form.split('/').flatMap((row, y) => [...row].flatMap((sign, x) => (sign === '#' ? [[x, y]] : []))), sides = (form) => new Set(folded(cells(form)).map(String)).size;
    const turned = (form) => [0, 1, 2, 3].map((n) => { const rows = form.split('/').map((row) => (n & 1 ? [...row].reverse().join('') : row)); return (n & 2 ? rows.reverse() : rows).join('/'); }).sort()[0];
    assert.equal(new Set(NETS.map(turned)).size, 11);
    assert.ok(NETS.every((form) => sides(form) === 6) && NOT_NETS.every((form) => cells(form).length === 6 && sides(form) === 5));
});

test('no shape is offered a name that is true of it as well', () => {
    assert.ok(Array.from({ length: 300 }, (_, n) => MATHS_GENERATORS.cubeNet(seeded(n), { from: 4 })).every(({ answer, choices }) => answer !== 'Würfel' || !choices.includes('Quader')));
    const also = { Quadrat: ['Rechteck', 'Viereck'], Rechteck: ['Viereck'], Würfel: ['Quader'] };
    for (const { forms: [right, ...wrong] } of SHAPES) assert.ok(!wrong.some((one) => also[right]?.includes(one)), right);
    assert.equal(new Set(FOLDS.map(({ name }) => name)).size, FOLDS.length);
    for (const { piles } of PURSES) for (const { pieces, many, most } of piles) assert.ok(many[1] * Math.min(...pieces) <= most);
});

test('they are asked only where they can be shown, and pairs, rows and dividing stay the most of it', () => {
    const FOCUS = { 1: 0.4, 2: 0.5, 3: 0.5, 4: 0.45 };
    for (const grade of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]) {
        const random = seeded(grade), without = Array.from({ length: 3000 }, () => newTask({ subject: 'math', grade, random }));
        assert.ok(without.every(({ seen, chapter }) => !seen && !SEEN.has(chapter.split(':')[1])));
        const shown = Array.from({ length: 6000 }, () => newTask({ subject: 'math', grade, random, shown: () => false })), part = shown.filter(({ seen }) => seen).length / shown.length;
        assert.ok(part > (grade > 3 ? 0.01 : 0.04) && part < 0.2, `class ${grade}: ${part}`);
        if (!FOCUS[grade]) continue;
        const focus = shown.filter(({ chapter, question }) => ['math:numberPairs', 'math:times', 'math:divide'].includes(chapter) || /fehlen bis/.test(question)).length / shown.length;
        assert.ok(focus >= FOCUS[grade], `class ${grade}: ${focus}`);
    }
    const only = { id: 'math:clock', subject: 'math', kind: 'clock' }, random = seeded(9);
    assert.ok(Array.from({ length: 200 }, () => newTask({ subject: 'math', grade: 2, random, only })).every(({ seen }) => !seen), 'a chapter that cannot be shown gives way');
    assert.ok(Array.from({ length: 200 }, () => newTask({ subject: 'math', grade: 2, random, only, shown: () => false })).every(({ seen }) => seen.kind === 'dial'));
});

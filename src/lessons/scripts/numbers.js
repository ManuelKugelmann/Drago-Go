// Lessons about reckoning in the first classes. A script draws its own numbers and gives the steps in which a dragon shows it (plan.js: round). Pure.
import { MINUS, whole } from '../../tasks/notation.js';
import { integer, pick } from '../../tasks/chance.js';

const field = (of, there, rest = {}) => ({ figure: { kind: 'field', of, there, ...rest } });
const rows = (of, groups, says, rest = {}) => ({ figure: { kind: 'rows', of, groups, says, ...rest } });
const jumps = (from, steps, rest = {}) => ({ figure: { kind: 'line', from, jumps: steps, ...rest } });

/** Two numbers that make ten; from class 2 on the tens that make a hundred. */
export function pairOfTen(random, grade) {
    const a = pick(random, [2, 3, 4, 6, 7, 8]), b = 10 - a; // no 5: turned round it stays the same
    return {
        key: `${a}`,
        steps: [
            { say: `Zehn Plätze gibt es. Auf ${a} davon liegt schon eine Beere. Wie viele sind noch leer?`, draw: field(10, a), line: `${a} + _ = 10`, answer: b, help: 'Zähl die kleinen leeren Kreise.' },
            { say: `${a} und ${b} sind verliebt: Sie sind zusammen 10. Dreh sie einmal um!`, draw: field(10, b), line: `${b} + _ = 10`, answer: a, help: 'Es sind dieselben zwei Zahlen, nur vertauscht.' },
            ...(grade > 1 ? [{ say: 'Mit Zehnern geht es genauso, nur mit einer Null dahinter.', draw: null, line: `${a}0 + _ = 100`, answer: `${b}0`, help: `Denk an ${a} + ? = 10 und häng eine Null an.` }] : []),
        ],
        alone: grade > 1 && random() < 0.5 ? { line: `${a}0 + _ = 100`, answer: `${b}0`, help: 'Lass die Nullen weg: Welche Zahl fehlt dann bis 10?' } : { line: `${a} + _ = 10`, answer: b, help: 'Zähl die leeren Plätze.', helped: field(10, a) },
    };
}

/** 8 + 5: first the ten is filled, then comes the rest. In class 2 with tens before it. */
export function overTheTen(random, grade) {
    const a = integer(random, 7, 9), gap = 10 - a, b = integer(random, gap + 1, 9), rest = b - gap, tens = grade > 1 ? integer(random, 1, 7) * 10 : 0, [from, ten, to] = [tens + a, tens + 10, tens + a + b];
    const seen = (more) => (tens ? { figure: { kind: 'line', from, jumps: more > gap ? [gap, rest] : [gap], ...(more ? more > gap && { asked: 'end' } : { asked: 'way' }) } } : field(20, a, more ? { more } : {}));
    return {
        key: `${from}+${b}`,
        given: `${from} + ${b}`,
        steps: [
            { say: tens ? `Du stehst auf der ${from} und gehst ${b} weiter. Der nächste Zehner ist die ${ten}.` : `${a} Beeren liegen da, und ${b} kommen dazu.`, draw: seen(0), once: true },
            { say: tens ? `Geh erst bis ${ten}. Wie weit ist das?` : 'Mach erst die obere Reihe voll. Wie viele passen noch hinein?', draw: seen(0), line: `${from} + _ = ${ten}`, answer: gap, help: tens ? `Wie viele fehlen von ${a} bis 10?` : 'Zähl die leeren Plätze in der oberen Reihe.' },
            { say: `${gap} von den ${b} ${gap === 1 ? 'ist' : 'sind'} weg. Wie viele sind noch übrig?`, draw: seen(gap), line: `${b} ${MINUS} ${gap} = _`, answer: rest, help: `Nimm von ${b} die ${gap} weg, die du schon gebraucht hast.` },
            { say: 'Der Rest kommt jetzt dazu. Wie viele sind es zusammen?', draw: seen(b), line: `${ten} + ${rest} = _`, answer: to, help: `Von ${ten} ist es leicht: Die ${rest} kommt auf den Platz der Null.` },
        ],
        alone: { line: `${from} + ${b} = _`, answer: to, help: `Erst bis ${ten}, dann der Rest.` },
    };
}

/** 13 − 5: first back to the ten, then the rest. */
export function backOverTheTen(random, grade) {
    const over = integer(random, 1, 6), b = integer(random, over + 1, 9), rest = b - over, tens = grade > 1 ? integer(random, 1, 8) * 10 : 10, from = tens + over, to = from - b;
    const seen = (...jumps) => ({ figure: { kind: 'line', from, jumps, asked: jumps.length > 1 ? undefined : 'way' } });
    return {
        key: `${from}-${b}`,
        given: `${from} ${MINUS} ${b}`,
        steps: [
            { say: `Du stehst auf der ${from} und gehst ${b} zurück. Der Zehner davor ist die ${tens}.`, draw: seen(-over), once: true },
            { say: `Geh erst zurück bis ${tens}. Wie weit ist das?`, draw: seen(-over), line: `${from} ${MINUS} _ = ${tens}`, answer: over, help: `Schau auf die letzte Ziffer von ${from}.` },
            { say: `${over} von den ${b} ${over === 1 ? 'ist' : 'sind'} weg. Wie viele musst du noch zurück?`, line: `${b} ${MINUS} ${over} = _`, answer: rest, help: `Nimm von ${b} die ${over} weg, die du schon gegangen bist.` },
            { say: 'Geh jetzt noch den Rest zurück. Wo kommst du an?', draw: { figure: { kind: 'line', from, jumps: [-over, -rest], asked: 'end' } }, line: `${tens} ${MINUS} ${rest} = _`, answer: to, help: grade > 1 ? `Der letzte Schritt geht unter die ${tens}. Zähl von ${tens} aus ${rest} zurück.` : `Welche Zahl fehlt von ${rest} bis 10?` },
        ],
        alone: { line: `${from} ${MINUS} ${b} = _`, answer: to, help: `Erst zurück bis ${tens}, dann der Rest.` },
    };
}

/** What "mal" means: rows that are all alike. */
export function alikeRows(random) {
    const a = integer(random, 3, 5), b = pick(random, [2, 3, 4, 5, 6].filter((one) => one !== a)), added = Array(a).fill(b).join(' + ');
    return {
        key: `${a}·${b}`,
        steps: [
            { say: 'Hier liegen Beeren in Reihen. Wie viele Reihen sind es?', draw: rows(b, [a], ['?']), answer: a, line: '_ Reihen', help: 'Zähl von oben nach unten.' },
            { say: 'Und wie viele Beeren liegen in jeder Reihe?', draw: rows(b, [a], [`${a} Reihen`]), answer: b, line: `${a} Reihen mit je _ Beeren`, help: 'Zähl eine Reihe von links nach rechts.' },
            { say: `${a} Reihen mit je ${b}: Das schreibt man ${a} · ${b}. Zähl die Reihen zusammen!`, line: `${added} = _`, answer: a * b, help: `Zähl in Schritten: ${b}, ${2 * b} und so weiter.` },
        ],
        alone: { line: `${a} · ${b} = _`, answer: a * b, help: `Das sind ${a} Reihen mit je ${b}.`, helped: rows(b, [a], [`${a} Reihen`]) },
    };
}

/** 7 · 6 out of 5 · 6 and 2 · 6. */
export function fromFive(random) {
    const more = integer(random, 1, 3), a = 5 + more, b = pick(random, [3, 4, 6, 7, 8, 9]);
    return {
        key: `${a}·${b}`,
        given: `${a} · ${b}`,
        steps: [
            { say: `${a} · ${b} kannst du aufteilen: erst 5 Reihen, dann noch ${more}.`, draw: rows(b, [5, more], [`5 · ${b}`, `${more} · ${b}`]), once: true },
            { say: `Mal 5 ist leicht. Wie viel ist 5 · ${b}?`, draw: rows(b, [5, more], ['?', '']), line: `5 · ${b} = _`, answer: 5 * b, help: `Mal 5 ist die Hälfte von mal 10. 10 · ${b} ist ${10 * b}.` },
            { say: `${more === 1 ? 'Eine Reihe fehlt' : `${more} Reihen fehlen`} noch. Wie viele Beeren sind das?`, draw: rows(b, [5, more], [`${5 * b}`, '?']), line: `${more} · ${b} = _`, answer: more * b, help: more === 1 ? 'Einmal bleibt die Zahl, wie sie ist.' : `Zähl ${more}-mal die ${b} zusammen.` },
            { say: 'Und nun beides zusammen!', draw: rows(b, [5, more], [`${5 * b}`, `${more * b}`]), line: `${5 * b} + ${more * b} = _`, answer: a * b, help: 'Erst die Zehner, dann die Einer.' },
        ],
        alone: { line: `${a} · ${b} = _`, answer: a * b, help: `Denk an 5 · ${b} und noch ${more} · ${b}.`, helped: rows(b, [5, more], ['', '']) },
    };
}

/** 12 : 3: shared out fairly, with the times table turned round; class 2 has the reversals of the rows of 2 and 5 only (data/curriculum.js: rows). */
export function sharedOut(random, grade) {
    const by = grade < 3 ? pick(random, [2, 5]) : integer(random, 3, 7), each = pick(random, [2, 3, 4, 5, 6, 7, 8].filter((one) => one !== by)), all = by * each, open = rows(each, [by], [`${by} Reihen`]);
    return {
        key: `${all}:${by}`,
        given: `${all} : ${by}`,
        steps: [
            { say: `${by} Drachen teilen sich ${all} Beeren. Alle bekommen gleich viele. Jede Reihe ist für einen.`, draw: open, once: true },
            { say: `Denk an das Einmaleins: ${by} mal wie viel ist ${all}?`, draw: open, line: `${by} · _ = ${all}`, answer: each, help: `Zähl in ${by}er-Schritten bis ${all}. Wie viele Schritte brauchst du?` },
            { say: 'Dann weißt du auch, wie viele jeder bekommt.', line: `${all} : ${by} = _`, answer: each, help: 'Es ist dieselbe Zahl wie eben.' },
        ],
        alone: { line: `${all} : ${by} = _`, answer: each, help: `${by} mal wie viel ist ${all}?`, helped: open },
    };
}

/** From the larger number on; from class 2 on place by place. */
export function plusInParts(random, grade) {
    if (grade < 2) {
        const few = integer(random, 2, 3), most = integer(random, few + 3, 9);
        return {
            key: `${few}+${most}`,
            steps: [
                { say: `${few} + ${most}: Fang mit der größeren Zahl an, dann musst du weniger zählen. Welche ist es?`, draw: null, line: `_ + ${few}`, answer: most, help: 'Welche der beiden Zahlen kommt beim Zählen später?' },
                { say: `Zähl jetzt von ${most} aus ${few} weiter.`, draw: jumps(most, Array(few).fill(1), { asked: 'end' }), line: `${most} + ${few} = _`, answer: most + few, help: 'Jeder Bogen ist ein Schritt.' },
            ],
            alone: { line: `${few} + ${most} = _`, answer: most + few, help: `Fang bei ${most} an.` },
        };
    }
    return inParts(random, grade, 1);
}

const PLACES = [['Hunderter', 'Hundertern', 100], ['Zehner', 'Zehnern', 10], ['Einer', 'Einern', 1]];
/** What the second number is made of comes or goes piece by piece: tens and ones in class 2, hundreds and tens in class 3, all three from class 4 on. way: 1 or -1 */
function inParts(random, grade, way) {
    const places = grade < 3 ? PLACES.slice(1) : grade < 4 ? PLACES.slice(0, 2) : PLACES, up = way > 0, sign = up ? '+' : MINUS, unit = places.at(-1)[2], top = places[0][2];
    const parts = places.map(([, , size], n) => integer(random, n ? 2 : 1, n ? 9 : 3) * size), b = parts.reduce((all, one) => all + one, 0), tail = () => places.slice(1).reduce((all, [, , size]) => all + integer(random, size > unit ? 0 : 1, 9) * size, 0), a = integer(random, up ? 2 : 5, up ? 5 : 9) * top + tail();
    const stands = parts.map((_, n) => a + way * parts.slice(0, n).reduce((all, one) => all + one, 0)), to = a + way * b;
    /** How far that piece goes over the next round number. */
    const over = (n) => { const size = 10 * places[n][2], within = stands[n] % size; return up ? within + parts[n] - size : parts[n] - within; };
    return {
        key: `${a}${sign}${b}`,
        given: `${a} ${sign} ${b}`,
        steps: parts.map((part, n) => ({
            say: n ? (n < parts.length - 1 ? `Jetzt die ${places[n][0]}.` : `Und jetzt die ${places[n][0]}.`) : `Nimm die ${b} auseinander. Erst ${up ? `kommen die ${places[n][0]} dazu` : `gehen die ${places[n][0]} weg`}.`,
            draw: jumps(a, parts.slice(0, n + 1).map((one) => way * one), { asked: 'end' }), line: `${stands[n]} ${sign} ${part} = _`, answer: stands[n] + way * part,
            help: over(n) > 0 ? 'Hier geht es über eine runde Zahl. Geh erst bis dorthin, dann weiter.' : up && over(n) === 0 ? 'Diesmal landest du genau auf einer runden Zahl.' : `Nur die Stelle mit den ${places[n][1]} ändert sich.`,
        })),
        alone: { line: `${a} ${sign} ${b} = _`, answer: to, help: `${parts.map((part, n) => `${n ? 'dann' : 'Erst'} ${sign} ${part}`).join(', ')}.` },
    };
}

export function minusInParts(random, grade) {
    if (grade < 2) {
        const all = integer(random, 6, 10), gone = integer(random, 2, 4), left = all - gone, berries = field(all > 10 ? 20 : 10, all, { off: gone });
        return {
            key: `${all}-${gone}`,
            steps: [
                { say: `Hier lagen ${all} Beeren. ${gone} davon hat ein Drache gefressen. Wie viele sind noch da?`, draw: berries, line: `${all} ${MINUS} ${gone} = _`, answer: left, help: 'Zähl nur die roten.' },
                { say: `Prüf es mit Plus: Leg die ${gone} wieder dazu. Wie viele sind es dann?`, line: `${left} + ${gone} = _`, answer: all, help: 'So viele Beeren lagen am Anfang da.' },
            ],
            alone: { line: `${all} ${MINUS} ${gone} = _`, answer: left, help: `Zähl von ${all} aus ${gone} zurück.` },
        };
    }
    return inParts(random, grade, -1);
}

/** Twice, and half of it again. */
export function twiceAndHalf(random, grade) {
    if (grade < 2) {
        const one = integer(random, 2, 9);
        return {
            key: `${one}`,
            steps: [
                { say: `Verdoppeln heißt: noch einmal dasselbe. Oben liegen ${one}, unten auch. Wie viele sind es?`, draw: rows(one, [1, 1], [`${one}`, `${one}`]), line: `${one} + ${one} = _`, answer: 2 * one, help: `Zähl von ${one} aus weiter.` },
                { say: 'Halbieren geht zurück: Alle liegen in zwei gleichen Reihen. Wie viele sind in einer?', draw: rows(one, [1, 1], ['', '']), line: `Hälfte von ${2 * one}: _`, answer: one, help: 'Zähl nur die obere Reihe.' },
            ],
            alone: { line: `${one} + ${one} = _`, answer: 2 * one, help: 'Stell dir zwei gleiche Reihen vor.', helped: rows(one, [1, 1], ['', '']) },
        };
    }
    const tens = integer(random, 1, 4) * 10, ones = integer(random, 2, 9), one = tens + ones;
    return {
        key: `${one}`,
        steps: [
            { say: `Verdopple ${one} in Stücken. Erst die Zehner!`, line: `${tens} + ${tens} = _`, answer: 2 * tens, help: `Denk an ${tens / 10} + ${tens / 10}.` },
            { say: 'Dann die Einer.', line: `${ones} + ${ones} = _`, answer: 2 * ones, help: `Zweimal ${ones}.` },
            { say: 'Und beides zusammen!', line: `${2 * tens} + ${2 * ones} = _`, answer: 2 * one, help: 'Erst die Zehner, dann die Einer.' },
            { say: `Jetzt zurück: Wovon ist ${2 * one} das Doppelte?`, line: `Hälfte von ${2 * one}: _`, answer: one, help: 'Mit dieser Zahl hast du angefangen.' },
        ],
        alone: { line: `Das Doppelte von ${one}: _`, answer: 2 * one, help: 'Erst die Zehner verdoppeln, dann die Einer.' },
    };
}

/** What stands before and behind a number; from class 2 on the tens, too. */
export function nextDoor(random, grade) {
    const n = grade < 2 ? integer(random, 3, 18) : integer(random, 2, 9) * 10 + integer(random, 2, 8), under = Math.floor(n / 10) * 10;
    return {
        key: `${n}`,
        steps: [
            { say: `Jede Zahl hat zwei Nachbarn. Welche Zahl kommt gleich nach der ${n}?`, draw: jumps(n - 1, [1, 1], { asked: 'end' }), line: `nach ${n} kommt _`, answer: n + 1, help: 'Zähl eins weiter.' },
            { say: 'Und welche steht gleich davor?', draw: null, line: `vor ${n} steht _`, answer: n - 1, help: 'Zähl eins zurück.' },
            ...(grade < 2 ? [] : [
                { say: `Nachbarzehner haben hinten eine Null. Welcher kommt nach der ${n}?`, draw: jumps(n, [under + 10 - n], { asked: 'end' }), line: `Zehner danach: _`, answer: under + 10, help: 'Zähl weiter, bis hinten eine Null steht.' },
                { say: 'Und welcher Zehner liegt davor?', draw: null, line: `Zehner davor: _`, answer: under, help: `Mach aus der ${n % 10} hinten eine Null.` },
            ]),
        ],
        alone: grade < 2 ? { line: `vor ${n} steht _`, answer: n - 1, help: 'Zähl eins zurück.', helped: null } : { line: `Zehner nach ${n}: _`, answer: under + 10, help: 'Zähl weiter, bis hinten eine Null steht.' },
    };
}

/** What every place of a number says. */
export function placesOf(random, grade) {
    const three = grade > 2, [h, t, o] = [three ? integer(random, 1, 5) : 0, integer(random, 2, 9), integer(random, 1, 9)], n = 100 * h + 10 * t + o;
    return {
        key: `${n}`,
        steps: [
            { say: `Schau dir die ${n} an. ${three ? 'Die erste Stelle sagt die Hunderter.' : 'Die erste Stelle sagt die Zehner.'} Wie viele sind es?`, draw: { seen: { kind: 'blocks', hundreds: h, tens: t, ones: o, turned: false }, solved: false }, line: `${three ? 'Hunderter' : 'Zehner'}: _`, answer: three ? h : t, help: 'Schau auf die Ziffer ganz vorn.' },
            ...(three ? [{ say: 'In der Mitte stehen die Zehner. Wie viele sind es?', line: 'Zehner: _', answer: t, help: 'Zähl die Stangen.' }] : []),
            { say: `Ein Zehner sind 10 Einer. Wie viel sind dann ${t} Zehner?`, line: `${t} Zehner = _`, answer: 10 * t, help: 'Zähl für jeden Zehner 10 weiter.' },
            { say: 'Ganz hinten stehen die Einer. Setz die Zahl wieder zusammen!', line: `${[...(three ? [100 * h] : []), 10 * t, o].join(' + ')} = _`, answer: n, help: three ? 'Jede Ziffer an ihren Platz: vorn die Hunderter, dann die Zehner, hinten die Einer.' : `Von ${10 * t} ist es leicht: Die ${o} kommt auf den Platz der Null.` },
        ],
        alone: { line: `${three ? `${h} Hunderter, ` : ''}${t} Zehner, ${o} Einer: _`, answer: n, help: `Fang vorn mit den ${three ? 'Hunderter' : 'Zehner'}n an.` },
    };
}

/** Division that does not come out even. */
export function leftOver(random) {
    const by = integer(random, 3, 6), each = integer(random, 2, 6), rest = integer(random, 1, by - 1), fit = by * each, all = fit + rest;
    return {
        key: `${all}:${by}`,
        steps: [
            { say: `${all} Beeren, immer ${by} in einen Korb. Wie weit kommst du in der ${by}er-Reihe, ohne über ${all} zu gehen?`, draw: rows(by, [each], [''], { rest, says: ['', 'Rest'] }), line: `höchstens ${all}: _`, answer: fit, help: `Zähl in Schritten, aber nicht weiter als ${all}.` },
            { say: 'Wie viele Körbe werden voll?', line: `${fit} : ${by} = _`, answer: each, help: 'Zähl die vollen Reihen.' },
            { say: 'Und wie viele Beeren bleiben übrig?', line: `${all} ${MINUS} ${fit} = _`, answer: rest, help: 'Zähl die Beeren, die keine volle Reihe haben.' },
        ],
        alone: { line: `${all} : ${by} = _`, answer: `${each} Rest ${rest}`, help: `Welche Zahl der ${by}er-Reihe passt gerade noch in ${all}?`, helped: rows(by, [each], [''], { rest, says: ['', 'Rest'] }) },
    };
}

/** 6 · 40 without its nought, and with it again. */
export function noughtAway(random, grade) {
    const a = integer(random, 3, 9), b = pick(random, [3, 4, 6, 7, 8, 9].filter((one) => one !== a)), size = grade > 3 && random() < 0.5 ? 100 : 10, noughts = size > 10 ? 'Nullen' : 'Null';
    return {
        key: `${a}·${b * size}`,
        given: `${a} · ${b * size}`,
        steps: [
            { say: `Das sieht groß aus. Deck die ${noughts} zu, dann ist es leicht.`, line: `${a} · ${b} = _`, answer: a * b, help: a > 5 ? `Denk an 5 · ${b} und zähl von dort weiter.` : `Zähl ${a}-mal die ${b} zusammen.` },
            { say: `Jetzt ${size > 10 ? 'kommen die Nullen' : 'kommt die Null'} wieder dazu.`, line: `${a} · ${b * size} = _`, answer: whole(a * b * size), help: `Häng ${size > 10 ? 'zwei Nullen' : 'eine Null'} an die ${a * b}.` },
        ],
        alone: { line: `${a} · ${b * size} = _`, answer: whole(a * b * size), help: `Rechne erst ${a} · ${b}.` },
    };
}

/** What happens from one number to the next. */
export function goesOn(random, grade) {
    const step = integer(random, 2, grade < 2 ? 3 : 9), down = grade > 1 && random() < 0.4, from = down ? integer(random, 5 * step, 90) : integer(random, 1, grade < 2 ? 6 : 40), by = down ? -step : step, all = [0, 1, 2, 3].map((n) => from + n * by), sign = down ? MINUS : '+';
    return {
        key: all.join(),
        steps: [
            { say: `${all.slice(0, 3).join(', ')} … Was passiert von der ersten Zahl zur zweiten?`, draw: jumps(all[0], [by], { asked: 'way' }), line: `${all[0]} ${sign} _ = ${all[1]}`, answer: step, help: down ? 'Die Zahlen werden kleiner. Wie viel geht weg?' : 'Wie viel kommt dazu?' },
            { say: 'Prüf es an der nächsten Stelle. Ist es dort genauso?', draw: jumps(all[0], [by, by], { asked: 1 }), line: `${all[1]} ${sign} _ = ${all[2]}`, answer: step, help: 'Es ist wieder derselbe Schritt.' },
            { say: 'Es ist immer derselbe Schritt. Wie heißt also die nächste Zahl?', draw: jumps(all[0], [by, by, by], { asked: 'end' }), line: `${all.slice(0, 3).join(', ')}, _`, answer: all[3], help: `Rechne ${all[2]} ${sign} ${step}.` },
        ],
        alone: { line: `${all.slice(0, 3).join(', ')}, _`, answer: all[3], help: 'Was passiert von Zahl zu Zahl?' },
    };
}

/** < and >: which one is more, and where the open side looks; then with something to be reckoned first. */
export function openSide(random, grade) {
    const top = { 1: 20, 2: 99 }[grade] ?? 999, a = integer(random, 3, top - 1), up = Math.min(9, top - a), b = pick(random, [a + integer(random, 1, up), Math.max(1, a - integer(random, 1, 9))]), signOf = (one, other) => (one < other ? '<' : one > other ? '>' : '='), without = (sign) => ['<', '>', '='].filter((one) => one !== sign);
    const drawn = () => {
        const [one, more] = grade < 2 ? [integer(random, 2, 6), integer(random, 1, 4)] : grade < 3 ? [10 * integer(random, 2, 8) + integer(random, 1, 4), integer(random, 2, 5)] : [100 * integer(random, 1, 7) + 10 * integer(random, 1, 4), 10 * integer(random, 2, 5)], sum = one + more, other = sum + pick(random, [-1, 0, 1]) * (grade > 2 ? 10 : 1);
        return { sum, said: `${one} + ${more}`, other, sign: signOf(sum, other) };
    }, it = drawn(), last = drawn();
    return {
        key: `${a}?${b},${it.said}`,
        steps: [
            { say: `Welche Zahl ist größer?${grade > 1 ? ' Zähl erst die Stellen. Sind es gleich viele, vergleich von vorn.' : ''}`, line: `${a} oder ${b}: _`, answer: Math.max(a, b), wrong: [Math.min(a, b)], help: 'Welche kommt beim Zählen später?' },
            { say: 'Die offene Seite schaut zur größeren Zahl, die Spitze zur kleineren. Welches Zeichen passt?', line: `${a} _ ${b}`, answer: signOf(a, b), wrong: without(signOf(a, b)), help: `Die offene Seite gehört zur ${Math.max(a, b)}.` },
            { say: 'Steht links eine Rechnung, dann rechne sie zuerst aus.', line: `${it.said} = _`, answer: it.sum, help: grade > 2 ? 'Nur die Zehner ändern sich.' : 'Zähl von der ersten Zahl aus weiter.' },
            { say: 'Jetzt vergleich das Ergebnis mit der Zahl rechts. Sind beide gleich, kommt =.', line: `${it.said} _ ${it.other}`, answer: it.sign, wrong: without(it.sign), help: `Links sind es ${it.sum}, rechts ${it.other}.` },
        ],
        alone: { line: `${last.said} _ ${last.other}`, answer: last.sign, wrong: without(last.sign), help: 'Rechne erst die linke Seite aus.' },
    };
}

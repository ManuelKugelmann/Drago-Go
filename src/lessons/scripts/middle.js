// Lessons for classes 5 to 10: factors, signs, areas, fractions, decimals, terms, functions. A script draws its own numbers and gives the steps in which a dragon shows it (plan.js: round). Pure.
import { cornersFigure, flatFigure, partOfPartFigure } from '../../tasks/shape-figures.js';
import { hintOf } from '../../tasks/figures.js';
import { belowFigure } from '../../tasks/written-figures.js';
import { MINUS, whole } from '../../tasks/notation.js';
import { integer, pick, shuffled } from '../../tasks/chance.js';

const signed = (number) => String(number).replace('-', MINUS);

/** 60 = 2 · 2 · 3 · 5: one factor after the other, the smallest first. */
export function pulledApart(random) {
    const factors = pick(random, [[2, 2, 7], [2, 3, 5], [2, 3, 7], [2, 2, 3, 5], [3, 3, 5], [2, 5, 7], [2, 2, 11], [2, 3, 11], [3, 5, 7]]), all = factors.reduce((product, one) => product * one, 1), left = [all];
    for (const one of factors.slice(0, -1)) left.push(left.at(-1) / one);
    const names = { 2: 'Die Zahl ist gerade, also geht die 2.', 3: 'Die 2 geht nicht. Die nächste Primzahl ist die 3.', 5: 'Die 2 und die 3 gehen nicht. Die nächste Primzahl ist die 5.' };
    return {
        key: `${all}`,
        steps: [
            { say: 'Eine Primzahl hat genau zwei Teiler: 1 und sich selbst. Welche ist eine?', line: 'Primzahl: _', answer: pick(random, [7, 11, 13, 17]), wrong: shuffled(random, [9, 15, 21]).slice(0, 2), help: 'Steht eine Zahl, die größer als 3 ist, in der 3er-Reihe? Dann ist sie keine Primzahl.', once: true },
            ...factors.slice(0, -1).map((one, n) => ({ say: `${n ? 'Weiter so!' : `Zerlege die ${all}.`} ${names[one]}`, line: `${left[n]} = ${one} · _`, answer: left[n + 1], help: `${one} mal wie viel ist ${left[n]}?` })),
        ],
        alone: { line: `${all} = ${factors.slice(0, -1).join(' · ')} · _`, answer: factors.at(-1), help: 'Teile der Reihe nach durch jede Zahl, die schon dasteht.' },
    };
}

/** Three times minus four; and what a second minus does. */
export function minusTimes(random) {
    const a = integer(random, 2, 4), b = integer(random, 5, 9), both = random() < 0.5, one = (n) => `(${MINUS}${n})`;
    return {
        key: `${a},${b}`,
        steps: [
            { say: `${a} · ${one(b)} heißt: ${a}-mal ${MINUS}${b}. So viele Schritte geht es unter die Null.`, line: `${a} · ${one(b)} = _`, answer: `${MINUS}${a * b}`, signs: [MINUS], help: `Rechne erst ${a} · ${b}. Es geht unter die Null.` },
            { say: 'Drehst du bei einer der beiden Zahlen das Zeichen um, dreht es sich auch beim Ergebnis um.', line: `${one(a)} · ${one(b)} = _`, answer: a * b, signs: [MINUS], help: 'Eben war das Ergebnis unter der Null. Jetzt ist es darüber.' },
            { say: 'Merk dir fürs Malnehmen: Gleiche Zeichen geben Plus, verschiedene geben Minus.', line: `${one(a)} · ${b} = _`, answer: `${MINUS}${a * b}`, signs: [MINUS], help: 'Vergleich die Zeichen: Sind sie gleich oder verschieden?' },
        ],
        alone: both ? { line: `${one(a)} · ${one(b)} = _`, answer: a * b, signs: [MINUS], help: 'Beim Malnehmen geben gleiche Zeichen Plus.' } : { line: `${one(a)} · ${b} = _`, answer: `${MINUS}${a * b}`, signs: [MINUS], help: 'Beim Malnehmen geben verschiedene Zeichen Minus.' },
    };
}

/** Rows of squares; and back from the area to a side. */
export function squaresInside(random) {
    const h = integer(random, 2, 6), a = integer(random, h + 1, 10), back = random() < 0.5, box = (says) => ({ figure: flatFigure('rectangle', { a, h }, says) });
    return {
        key: `${a}x${h}`,
        steps: [
            { say: `In eine Reihe passen ${a} Quadrate von 1\u00a0cm². Wie viele Reihen passen übereinander?`, draw: box({ a: `${a} cm`, h: `${h} cm` }), line: '_ Reihen', answer: h, help: 'Schau auf die Höhe des Rechtecks.' },
            { say: 'Der Flächeninhalt ist also Länge mal Breite.', line: `${a} cm · ${h} cm = _ cm²`, answer: a * h, help: `Rechne ${h} Reihen mit je ${a}.` },
            { say: 'Und umgekehrt: Kennst du die Fläche und eine Seite, dann teile.', draw: box({ a: `${a} cm`, h: '? cm' }), line: `${a * h} cm² : ${a} cm = _ cm`, answer: h, help: `${a} mal wie viel ist ${a * h}?` },
        ],
        alone: back ? { say: `Und jetzt ganz allein! Ein Rechteck ist ${a * h} cm² groß und ${a} cm lang.`, line: 'Breite: _ cm', answer: h, help: 'Teile die Fläche durch die Länge.', helped: box({ a: `${a} cm`, h: '? cm' }) } : { say: 'Und jetzt ganz allein! Wie groß ist die Fläche?', draw: box({ a: `${a} cm`, h: `${h} cm` }), line: 'Flächeninhalt: _ cm²', answer: a * h, help: 'Rechne Länge mal Breite.' },
    };
}

/** A triangle is half of a rectangle. */
export function halfOfIt(random) {
    const a = 2 * integer(random, 2, 6), h = integer(random, 3, 9), says = { a: `${a} cm`, h: `${h} cm` };
    return {
        key: `${a}x${h}`,
        steps: [
            { say: 'Rechne erst so, als wäre es ein ganzes Rechteck: Grundseite mal Höhe.', draw: { figure: flatFigure('triangle', { a, h }, says) }, line: `${a} · ${h} = _`, answer: a * h, help: 'Beide Zahlen stehen an der Zeichnung.' },
            { say: 'Das Dreieck ist genau die Hälfte davon.', line: `${a * h} : 2 = _`, answer: (a * h) / 2, help: 'Halbiere erst die Zehner, dann die Einer.' },
        ],
        alone: { say: 'Und jetzt ganz allein! Wie groß ist das Dreieck?', draw: { figure: flatFigure('triangle', { a, h }, says) }, line: 'Flächeninhalt: _ cm²', answer: (a * h) / 2, help: 'Grundseite mal Höhe, und davon die Hälfte.' },
    };
}

/** 12/18: through the same number at the top and at the bottom. */
export function sameButCoarser(random) {
    const [top, bottom] = pick(random, [[1, 2], [2, 3], [3, 4], [2, 5], [3, 5], [5, 6], [4, 7], [3, 8]]), by = integer(random, 2, 5), [a, b] = [top * by, bottom * by], rows = [{ of: b, first: a, says: `${a}/${b}` }];
    return {
        key: `${a}/${b}`,
        steps: [
            { say: `${a}/${b}: Such eine möglichst große Zahl, durch die du oben und unten teilen kannst.`, draw: { figure: { kind: 'parts', rows } }, line: `${a} und ${b} teilen durch _`, answer: by, help: `In welchen Reihen stehen ${a} und ${b} beide? Nimm die größte.` },
            { say: 'Teile zuerst oben.', line: `${a} : ${by} = _`, answer: top, help: `${by} mal wie viel ist ${a}?` },
            { say: 'Und jetzt unten durch dieselbe Zahl.', line: `${b} : ${by} = _`, answer: bottom, help: `${by} mal wie viel ist ${b}?` },
            { say: 'Gleich viel, nur in größeren Stücken! Schau auf die beiden Streifen.', draw: { figure: { kind: 'parts', rows: [...rows, { of: bottom, first: top, says: `${top}/${bottom}` }] } }, line: `${a}/${b} = ${top}/${bottom}`, once: true },
        ],
        alone: { line: `${a}/${b} = _/${bottom}`, answer: top, help: `Durch welche Zahl wird aus der ${b} unten eine ${bottom}? Teile oben genauso.`, helped: { figure: { kind: 'parts', rows: [...rows, { of: bottom, first: top, says: `?/${bottom}` }] } } },
    };
}

/** Comma under comma, noughts at the end, then as if there were no comma. */
export function commaUnderComma(random) {
    const up = random() < 0.5, tenths = 10 * integer(random, 2, 7) + integer(random, 1, 9), other = 10 * integer(random, 1, 9) + integer(random, 1, 9), [a, b] = [tenths * 10, other], sum = up ? a + b : a - b, sign = up ? '+' : MINUS;
    const two = (hundredths) => `${Math.floor(hundredths / 100)},${String(hundredths % 100).padStart(2, '0')}`, short = `${Math.floor(tenths / 10)},${tenths % 10}`;
    return {
        key: `${a}${sign}${b}`,
        given: `${short} ${sign} ${two(b)}`,
        steps: [
            { say: 'Beide sollen gleich viele Stellen hinter dem Komma haben. Häng hinten eine Null an.', line: `${short} = _`, answer: two(a), wrong: [`${short.replace(',', ',0')}`, `${tenths},0`], help: 'Die Null kommt ganz nach hinten. So ändert sich der Wert nicht.' },
            { say: 'Schreib sie untereinander, Komma unter Komma. Denk dir das Komma weg und rechne.', draw: { figure: hintOf(belowFigure(two(a), two(b), two(sum), up)) }, line: `${a} ${sign} ${b} = _`, answer: sum, help: 'Rechne wie mit ganzen Zahlen, Stelle für Stelle.' },
            { say: 'Jetzt kommt das Komma zurück: Zwei Stellen bleiben dahinter.', line: `${two(a)} ${sign} ${two(b)} = _`, answer: two(sum), signs: [','], help: `Zähl bei der ${sum} von hinten zwei Stellen ab.` },
        ],
        alone: { line: `${short} ${sign} ${two(b)} = _`, answer: two(sum), signs: [','], help: 'Mach zuerst beide Zahlen gleich lang.' },
    };
}

/** 0,3 · 0,4: without the commas, then the places are counted. */
export function placesTogether(random) {
    const a = integer(random, 2, 9), b = pick(random, [2, 3, 4, 5, 6, 7, 8, 9].filter((one) => (a * one) % 10)), product = a * b, small = random() < 0.5, right = small ? `0,${String(product).padStart(2, '0')}` : `${Math.floor(product / 10)},${product % 10}`, first = small ? `0,${a}` : `${a}`;
    return {
        key: `${first}·${b}`,
        given: `${first} · 0,${b}`,
        steps: [
            { say: `Rechne zuerst so, als gäbe es kein Komma.`, line: `${a} · ${b} = _`, answer: product, help: `Denk an die ${b}er-Reihe.` },
            { say: 'Zähl jetzt, wie viele Ziffern bei beiden Zahlen zusammen hinter dem Komma stehen.', line: 'Stellen hinter dem Komma: _', answer: small ? 2 : 1, help: 'Sieh dir beide Zahlen an und zähl zusammen.' },
            { say: 'Genauso viele Stellen hat das Ergebnis hinter dem Komma.', line: `${first} · 0,${b} = _`, answer: right, signs: [','], help: `Zähl bei der ${product} so viele Stellen von hinten ab${small && product < 10 ? '. Fehlt eine, schreib eine Null' : ''}.` },
        ],
        alone: { line: `${first} · 0,${b} = _`, answer: right, signs: [','], help: 'Erst ohne Komma, dann die Stellen zählen.' },
    };
}

const FRACTIONS = [[1, 2], [1, 3], [2, 3], [3, 4], [2, 5], [3, 5], [4, 5]];
const divisor = (a, b) => (b ? divisor(b, a % b) : a);
/** The last step where a result can still be cancelled, none where it cannot. */
function cancelled(top, bottom) {
    const by = divisor(top, bottom), [a, b] = [top / by, bottom / by];
    return by < 2 ? [] : [{ say: `Oben und unten lassen sich durch ${by} teilen. Kürze das Ergebnis!`, line: `${top}/${bottom} = _`, answer: b === 1 ? `${a}` : `${a}/${b}`, help: b === 1 ? `Wie oft passt die ${bottom} in die ${top}?` : `Teile beide Zahlen durch ${by}.`, once: true }];
}
/** Top times top, bottom times bottom. */
export function topAndBottom(random) {
    const [[a, b], [c, d]] = shuffled(random, FRACTIONS);
    return {
        key: `${a}/${b}·${c}/${d}`,
        steps: [
            { say: `${a}/${b} von ${c}/${d}: Die Fläche zeigt, wie viel das ist. Rechne oben mal oben.`, draw: { figure: hintOf(partOfPartFigure(a, b, c, d)) }, line: `${a} · ${c} = _`, answer: a * c, help: 'Nimm die beiden Zahlen über den Strichen.' },
            { say: 'Und unten mal unten.', line: `${b} · ${d} = _`, answer: b * d, help: 'Nimm die beiden Zahlen unter den Strichen.' },
            { say: 'Setz den neuen Bruch zusammen.', line: `${a}/${b} · ${c}/${d} = _`, answer: `${a * c}/${b * d}`, wrong: [`${a + c}/${b + d}`, `${a * c}/${Math.max(b, d)}`], help: 'Dein erstes Ergebnis gehört nach oben, dein zweites nach unten.' },
            ...cancelled(a * c, b * d),
        ],
        alone: { line: `${a}/${b} · ${c}/${d} = _/${b * d}`, answer: a * c, help: 'Oben mal oben.' },
    };
}
/** Dividing by a fraction: turned over, then times. */
export function turnedOver(random) {
    const [[a, b], [c, d]] = shuffled(random, FRACTIONS);
    return {
        key: `${a}/${b}:${c}/${d}`,
        steps: [
            { say: `${a}/${b} : ${c}/${d}: Aus Geteilt wird Mal, wenn du den zweiten Bruch umdrehst.`, line: `${a}/${b} : ${c}/${d} = ${a}/${b} · _`, answer: `${d}/${c}`, wrong: [`${c}/${d}`, `${b}/${a}`], help: 'Nur der zweite Bruch wird auf den Kopf gestellt.' },
            { say: 'Jetzt wie beim Malnehmen: oben mal oben.', line: `${a} · ${d} = _`, answer: a * d, help: 'Nimm die beiden Zahlen über den Strichen.' },
            { say: 'Und unten mal unten.', line: `${b} · ${c} = _`, answer: b * c, help: 'Nimm die beiden Zahlen unter den Strichen.' },
            ...cancelled(a * d, b * c),
        ],
        alone: { line: `${a}/${b} : ${c}/${d} = _/${b * c}`, answer: a * d, help: 'Dreh erst den zweiten Bruch um.' },
    };
}

/** All together, then the same for everybody. */
export function evenedOut(random) {
    const many = integer(random, 3, 4), mean = integer(random, 4, 12), off = shuffled(random, many === 3 ? pick(random, [[-2, -1, 3], [-3, 1, 2], [-1, -1, 2]]) : pick(random, [[-3, -1, 1, 3], [-2, -1, 0, 3], [-3, 0, 1, 2]])), numbers = off.map((one) => mean + one), sum = mean * many;
    return {
        key: numbers.join(),
        steps: [
            { say: 'Der Mittelwert sagt: So viel hätte jeder, wenn alle gleich viel hätten. Leg erst alles zusammen.', line: `${numbers.join(' + ')} = _`, answer: sum, help: 'Zähl eine Zahl nach der anderen dazu.' },
            { say: 'Wie viele Zahlen waren es?', line: 'Anzahl: _', answer: many, help: 'Zähl die Zahlen in der Rechnung.' },
            { say: 'Verteil die Summe jetzt gleich auf alle.', line: `${sum} : ${many} = _`, answer: mean, help: `${many} mal wie viel ist ${sum}?` },
        ],
        alone: { line: `Mittelwert von ${numbers.join(', ')}: _`, answer: mean, help: 'Erst alles zusammenzählen, dann durch die Anzahl teilen.' },
    };
}

/** 3 · (x + 4): the number in front meets both. */
export function forBoth(random) {
    const times = integer(random, 2, 9), add = integer(random, 2, 9), up = random() < 0.5, sign = up ? '+' : MINUS, right = `${times}x ${sign} ${times * add}`;
    return {
        key: `${times}(x${sign}${add})`,
        given: `${times} · (x ${sign} ${add})`,
        steps: [
            { say: `Die ${times} gehört zu allem in der Klammer. Nimm sie erst mal x.`, line: `${times} · x = _`, answer: `${times}x`, wrong: [`x + ${times}`, 'x'], help: 'Zwischen Zahl und Buchstabe lässt man das Malzeichen weg.' },
            { say: `Und jetzt mal die ${add}.`, line: `${times} · ${add} = _`, answer: times * add, help: `Denk an die ${times}er-Reihe.` },
            { say: `Die ${times} ist positiv, also bleibt das Zeichen aus der Klammer dazwischen stehen.`, line: `${times} · (x ${sign} ${add}) = _`, answer: right, wrong: [`${times}x ${sign} ${add}`, `x ${sign} ${times * add}`], help: `Die ${times} muss bei beiden Teilen angekommen sein.` },
        ],
        alone: { line: `${times} · (x ${sign} ${add}) = _`, answer: right, wrong: [`${times}x ${sign} ${add}`, `x ${sign} ${times * add}`], help: 'Nimm beide Teile der Klammer mal die Zahl davor.' },
    };
}

/** (x + 3)²: two squares and twice the rectangle between them. */
export function squareOfSum(random) {
    const a = integer(random, 2, 9), up = random() < 0.5, sign = up ? '+' : MINUS, right = `x² ${sign} ${2 * a}x + ${a * a}`, wrong = [`x² ${sign} ${a * a}`, `x² ${sign} ${a}x + ${a * a}`];
    return {
        key: `x${sign}${a}`,
        given: `(x ${sign} ${a})²`,
        steps: [
            { say: `Das heißt: die Klammer mal sich selbst. Vorn steht x mal x, also x².`, line: `(x ${sign} ${a}) · (x ${sign} ${a}) = x² …`, once: true },
            { say: `In der Mitte trifft das x zweimal die ${a}. Wie viele x sind das zusammen?`, line: `2 · ${a}x = _x`, answer: 2 * a, help: `Verdopple die ${a}.` },
            { say: `Hinten steht ${a} mal ${a}.`, line: `${a}² = _`, answer: a * a, help: `Rechne ${a} · ${a}.` },
            { say: 'Setz die drei Teile zusammen. Die Mitte hat das Zeichen aus der Klammer, hinten steht immer Plus.', line: `(x ${sign} ${a})² = _`, answer: right, wrong, help: 'Es müssen drei Teile sein: vorn, in der Mitte und hinten.' },
        ],
        alone: { line: `(x ${sign} ${a})² = _`, answer: right, wrong, help: 'Vergiss den Teil in der Mitte nicht, und nimm ihn doppelt.' },
    };
}

/** What is left of 180 degrees. */
export function lastCorner(random) {
    const a = 5 * integer(random, 7, 16), b = 5 * integer(random, 6, 15), c = 180 - a - b, draw = { figure: hintOf(cornersFigure([a, b, c])) };
    return {
        key: `${a},${b}`,
        steps: [
            { say: 'Die drei Winkel in jedem Dreieck sind zusammen 180°. Zähl erst die beiden zusammen, die du kennst.', draw, line: `${a}° + ${b}° = _°`, answer: a + b, help: 'Erst die Zehner, dann die Einer.' },
            { say: 'Der Rest bis 180° ist der dritte Winkel.', line: `180° ${MINUS} ${a + b}° = _°`, answer: c, help: `Wie viel fehlt von ${a + b} bis 180?` },
        ],
        alone: { say: 'Und jetzt ganz allein! Wie groß ist der dritte Winkel?', draw, line: 'Dritter Winkel: _°', answer: c, help: 'Zieh beide Winkel von 180° ab.' },
    };
}

/** f(3): the number goes in where the x stands. */
export function putIn(random) {
    const m = integer(random, 2, 6), t = integer(random, 1, 9), x = integer(random, m > 2 ? 2 : 3, 6), up = random() < 0.6, sign = up ? '+' : MINUS, value = m * x + (up ? t : -t);
    return {
        key: `${m}x${sign}${t},${x}`,
        given: `f(x) = ${m}x ${sign} ${t}`,
        steps: [
            { say: `Das ist eine Regel für jedes x. Bei f(${x}) kommt die ${x} dorthin, wo x steht.`, line: `f(${x}) = _ ${sign} ${t}`, answer: `${m} · ${x}`, wrong: [`${m} + ${x}`, `${m}${x}`], help: `${m}x heißt ${m} mal x.` },
            { say: 'Mal kommt zuerst.', line: `${m} · ${x} = _`, answer: m * x, help: `Denk an die ${m}er-Reihe.` },
            { say: up ? 'Und jetzt noch dazuzählen.' : 'Und jetzt noch abziehen.', line: `f(${x}) = ${m * x} ${sign} ${t} = _`, answer: signed(value), signs: [MINUS], help: `Rechne von der ${m * x} aus.` },
        ],
        alone: { line: `f(x) = ${m}x ${sign} ${t}\nf(${x}) = _`, answer: signed(value), signs: [MINUS], help: `Setz für x die ${x} ein.` },
    };
}

/** How far up for one step to the right. */
export function upPerStep(random) {
    const m = integer(random, 2, 5), run = integer(random, 2, 4), x = integer(random, 1, 4), y = integer(random, 1, 5), [x2, y2] = [x + run, y + m * run];
    return {
        key: `${x},${y},${x2},${y2}`,
        given: `(${x}|${y}) und (${x2}|${y2})`,
        steps: [
            { say: `Eine Gerade geht durch diese beiden Punkte. Wie weit geht es nach oben? Nimm die hinteren Zahlen.`, line: `${y2} ${MINUS} ${y} = _`, answer: y2 - y, help: 'Hinten im Punkt steht, wie hoch er liegt.' },
            { say: 'Und wie weit nach rechts? Das sagen die vorderen Zahlen.', line: `${x2} ${MINUS} ${x} = _`, answer: run, help: 'Vorn im Punkt steht, wie weit rechts er liegt.' },
            { say: 'Die Steigung ist: nach oben geteilt durch nach rechts.', line: `${y2 - y} : ${run} = _`, answer: m, help: `${run} mal wie viel ist ${y2 - y}?` },
        ],
        alone: { line: `durch (${x}|${y}) und (${x2}|${y2})\nSteigung: _`, answer: m, help: 'Erst nach oben, dann nach rechts, dann teilen.' },
    };
}

/** log₂ 8: which small number belongs up there. */
export function whichPower(random) {
    const [base, power] = pick(random, [[2, 3], [2, 4], [2, 5], [3, 3], [3, 4], [5, 3], [4, 3], [10, 3], [10, 4]]), all = base ** power, low = String(base).replace(/\d/g, (digit) => '₀₁₂₃₄₅₆₇₈₉'[digit]);
    return {
        key: `${base}^${power}`,
        given: `log${low} ${whole(all)}`,
        steps: [
            { say: `Das fragt: ${base} hoch wie viel ist ${whole(all)}? Fang vorn an.`, line: `${base} · ${base} = _`, answer: base * base, help: `Zähl ${base}-mal die ${base}.` },
            ...Array.from({ length: power - 2 }, (_, n) => ({ say: n ? `Und noch einmal mal ${base}.` : `Das ist ${base} hoch 2. Nimm noch einmal mal ${base}.`, line: `${whole(base ** (n + 2))} · ${base} = _`, answer: whole(base ** (n + 3)), help: `Rechne ${base} mal ${whole(base ** (n + 2))}.` })),
            { say: `${whole(all)} = ${Array(power).fill(base).join(' · ')}. Wie oft steht die ${base} da?`, line: `log${low} ${whole(all)} = _`, answer: power, help: 'So oft sie malgenommen dasteht, so groß ist die Hochzahl.' },
        ],
        alone: { line: `log${low} ${whole(all)} = _`, answer: power, help: `Schreib ${base} · ${base} · … auf, bis ${whole(all)} herauskommt. Wie oft steht die ${base} da?` },
    };
}

/** What suits, out of everything that can come. */
export function whatSuits(random) {
    const [first, second] = shuffled(random, ['rote', 'blaue', 'grüne', 'gelbe']), [a, b] = pick(random, [[2, 3], [3, 2], [2, 5], [5, 2], [3, 4], [4, 3], [5, 3], [3, 5], [4, 5], [5, 4], [7, 2], [3, 7], [7, 3], [5, 6]]), all = a + b; // nothing to shorten
    return {
        key: `${a}${first}${b}`,
        given: `${a} ${first}, ${b} ${second} Kugeln`,
        steps: [
            { say: 'Diese Kugeln sind im Beutel. Wie viele kannst du überhaupt ziehen?', line: 'alle Kugeln: _', answer: all, help: 'Zähl beide Farben zusammen.' },
            { say: `Du möchtest eine ${first}. Wie viele passen dazu?`, line: `${first} Kugeln: _`, answer: a, help: 'Das steht schon in der Aufgabe.' },
            { say: 'Die Wahrscheinlichkeit ist ein Bruch: oben, was passt, und unten alle.', line: `P(${first.slice(0, -1)}) = _`, answer: `${a}/${all}`, wrong: [`${a}/${b}`, `${b}/${all}`], help: 'Unten steht nicht die andere Farbe, sondern alles zusammen.' },
        ],
        alone: { say: 'Und jetzt ganz allein! Diese Kugeln sind im Beutel.', line: `P(${first.slice(0, -1)}) = _`, answer: `${a}/${all}`, wrong: [`${a}/${b}`, `${b}/${all}`], help: 'Oben steht, was passt, unten alle.' },
    };
}

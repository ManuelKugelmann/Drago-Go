// Lessons for classes 8 to 12: equations, roots, noughts of lines and parabolas, growth, logarithms. A script draws its own numbers and gives the steps in which a dragon shows it (plan.js: round). Pure.
import { meetingFigure, vertexFigure, zerosFigure } from '../../tasks/graph-figures.js';
import { hintOf } from '../../tasks/figures.js';
import { MINUS, decimal, whole } from '../../tasks/notation.js';
import { integer, pick } from '../../tasks/chance.js';

const signed = (number) => String(number).replace('-', MINUS), inBrackets = (number) => (number < 0 ? `(${signed(number)})` : `${number}`), signs = [MINUS];
const plus = (number) => `${number < 0 ? MINUS : '+'} ${Math.abs(number)}`;

/** 6x − 1 = −25: as every equation, with an eye on the signs. */
export function signsToo(random) {
    const a = integer(random, 2, 6), x = -integer(random, 2, 9), b = integer(random, 1, 9), all = a * x - b;
    return {
        key: `${a}x-${b}=${all}`,
        steps: [
            { say: `x soll allein stehen. Zuerst muss links die ${MINUS} ${b} weg. Was tust du auf beiden Seiten?`, line: `${a}x ${MINUS} ${b} = ${signed(all)} | _`, answer: `+ ${b}`, wrong: [`${MINUS} ${b}`, `: ${a}`], help: 'Minus hebst du mit dem Gegenteil auf.' },
            { say: `Rechne die rechte Seite aus: ${signed(all)} + ${b}.`, line: `${a}x = _`, answer: signed(a * x), signs, help: 'Geh auf der Zahlengeraden nach rechts. Die Null erreichst du noch nicht.' },
            { say: `Teile durch ${a}. Eine negative Zahl geteilt durch eine positive bleibt negativ.`, line: 'x = _', answer: signed(x), signs, help: `Rechne ${-a * x} : ${a} und denk an das Vorzeichen.` },
            { say: 'Mach die Probe: Setz deine Zahl ein.', line: `${a} · ${inBrackets(x)} ${MINUS} ${b} = _`, answer: signed(all), signs, help: 'Es muss die rechte Seite vom Anfang herauskommen.', once: true },
        ],
        alone: { line: `${a}x ${MINUS} ${b} = ${signed(all)}\nx = _`, answer: signed(x), signs, help: `Erst + ${b} auf beiden Seiten, dann : ${a}.` },
    };
}

/** x + y = 9 and x − y = 1: one of the two falls out. */
export function oneFallsOut(random) {
    const y = integer(random, 2, 8), x = y + integer(random, 1, 7), sum = x + y, less = x - y;
    return {
        key: `${sum},${less}`,
        given: `x + y = ${sum}, x ${MINUS} y = ${less}`,
        steps: [
            { say: `Zähl beide Gleichungen zusammen. Was wird aus + y und ${MINUS} y?`, line: `+ y ${MINUS} y = _`, answer: 0, help: 'Erst kommt eins dazu, dann geht eins weg.' },
            { say: 'Das y ist weg. Links bleiben zwei x. Und rechts?', line: `2x = ${sum} + ${less} = _`, answer: sum + less, help: 'Zähl die beiden rechten Seiten zusammen.' },
            { say: 'Teile durch 2.', line: 'x = _', answer: x, help: `Die Hälfte von ${sum + less}.` },
            { say: `Setz das in die erste Gleichung ein: ${x} + y = ${sum}.`, line: 'y = _', answer: y, help: `Was fehlt von ${x} bis ${sum}?` },
            { say: 'Mach die Probe mit der zweiten Gleichung.', line: `${x} ${MINUS} ${y} = _`, answer: less, help: `Es muss herauskommen, was bei x ${MINUS} y stand.`, once: true },
        ],
        alone: { say: 'Und jetzt ganz allein! Wie groß ist x?', line: 'x = _', answer: x, help: 'Zähl beide Gleichungen zusammen, dann fällt y weg.' },
    };
}

/** Where a line meets the axis, and where two lines meet. */
export function sameHeight(random) {
    const m = integer(random, 2, 6), x = integer(random, 2, 7), t = m * x, k = integer(random, 2, 4), at = integer(random, 2, 6), low = integer(random, 1, 5), high = (k - 1) * at + low;
    return {
        key: `${m}x-${t}`,
        given: `f(x) = ${m}x ${MINUS} ${t}`,
        steps: [
            { say: `An der Nullstelle trifft die Gerade die x-Achse. Welchen Wert hat y dort?`, draw: { figure: hintOf(meetingFigure([[-t, m]], x)) }, line: 'y = _', answer: 0, help: 'Wie hoch liegt die x-Achse selbst?' },
            { say: `Setz das ein: 0 = ${m}x ${MINUS} ${t}. Bring die ${t} auf die andere Seite.`, line: `${m}x = _`, answer: t, help: `Rechne auf beiden Seiten + ${t}.` },
            { say: `Teile durch ${m}.`, line: 'x = _', answer: x, help: `${m} mal wie viel ist ${t}?` },
            { say: `Zwei Geraden treffen sich, wo beide gleich hoch sind: ${k}x + ${low} = x + ${high}. Nimm auf beiden Seiten x weg.`, draw: { figure: hintOf(meetingFigure([[low, k], [high, 1]], at)) }, line: `${k - 1 === 1 ? '' : k - 1}x + ${low} = _`, answer: high, help: 'Rechts bleibt nur die Zahl stehen.', once: true },
            { say: 'Rechne zu Ende. Dort treffen sie sich.', line: 'x = _', answer: at, help: `Erst ${MINUS} ${low} auf beiden Seiten${k > 2 ? `, dann : ${k - 1}` : ''}.`, once: true },
        ],
        alone: { line: `f(x) = ${m}x ${MINUS} ${t}\nNullstelle: x = _`, answer: x, help: 'Setz für f(x) die 0 ein.' },
    };
}

/** −3x > −12: divided by a negative number, the sign turns round. */
export function signTurns(random) {
    const a = integer(random, 2, 6), x = integer(random, 2, 9), more = random() < 0.5, [sign, turned] = more ? ['>', '<'] : ['<', '>'], small = integer(random, 2, 4), large = small + integer(random, 1, 4), all = `${MINUS}${a * x}`;
    return {
        key: `${a},${x}${sign}`,
        steps: [
            { say: `${small} < ${large} stimmt. Nimm beide Zahlen mal ${MINUS}1. Was gilt jetzt?`, line: `${MINUS}${small} _ ${MINUS}${large}`, answer: '>', wrong: ['<'], help: 'Weiter rechts auf der Zahlengeraden ist größer.', once: true },
            { say: `${MINUS}${a}x ${sign} ${all}. x soll allein stehen. Durch welche Zahl teilst du?`, line: `${MINUS}${a}x ${sign} ${all}   | : _`, answer: `(${MINUS}${a})`, wrong: [`${a}`, `(${all})`], help: 'Durch genau das, was vor dem x steht, mit Vorzeichen.' },
            { say: 'Rechne die rechte Seite aus.', line: `${all} : (${MINUS}${a}) = _`, answer: x, help: 'Minus geteilt durch Minus ist Plus.' },
            { say: 'Du hast durch eine negative Zahl geteilt. Dabei dreht sich das Zeichen um.', line: `x _ ${x}`, answer: turned, wrong: [sign], help: `Vorher stand ${sign} da.` },
        ],
        alone: { line: `${MINUS}${a}x ${sign} ${all}\n_`, answer: `x ${turned} ${x}`, wrong: [`x ${sign} ${x}`, `x ${turned} ${MINUS}${x}`], help: `Teile durch ${MINUS}${a}. Was passiert dabei mit dem Zeichen?` },
    };
}

/** √169: closer step by step. */
export function closerAndCloser(random) {
    const small = integer(random, 3, 9), n = integer(random, 12, 15), all = n * n;
    return {
        key: `${all},${small}`,
        steps: [
            { say: `√${small * small} fragt: Welche Zahl über 0 ergibt mit sich selbst malgenommen ${small * small}?`, line: `√${small * small} = _`, answer: small, help: 'Probier es der Reihe nach: 2 · 2, 3 · 3 und so weiter.', once: true },
            { say: `Jetzt √${all}. Fang bei der 10 an.`, line: '10 · 10 = _', answer: 100, help: 'Zehn Zehner.' },
            { say: `Das ist kleiner als ${all}. Probier eine größere Zahl.`, line: `${n - 1} · ${n - 1} = _`, answer: (n - 1) ** 2, help: `Rechne ${n - 1} · 10 und ${n - 1} · ${n - 11}, dann zusammen.` },
            { say: 'Immer noch zu klein, aber ganz knapp. Welche Zahl ist es?', line: `√${all} = _`, answer: n, help: 'Geh nur einen Schritt weiter.' },
        ],
        alone: { line: `√${all} = _`, answer: n, help: `Rechne zuerst ${n - 1} · ${n - 1}.` },
    };
}

/** x² = 16: one solution above nought and one below. */
export function twoSolutions(random) {
    const a = integer(random, 2, 5), x = integer(random, 2, 9), square = x * x;
    return {
        key: `${a}x²=${a * square}`,
        given: `${a}x² = ${a * square}`,
        steps: [
            { say: `Zuerst soll x² allein stehen. Teile durch ${a}.`, line: 'x² = _', answer: square, help: `${a} mal wie viel ist ${a * square}?` },
            { say: 'Zieh die Wurzel. Welche Zahl über 0 passt?', line: 'x = _', answer: x, help: `Welche Zahl mit sich selbst malgenommen ergibt ${square}?` },
            { say: 'Rechne nach, was mit der Zahl unter 0 herauskommt. Minus mal Minus ist Plus.', line: `(${MINUS}${x}) · (${MINUS}${x}) = _`, answer: square, help: 'Rechne ohne Vorzeichen und denk dann an Minus mal Minus.' },
            { say: 'Dasselbe! Es gibt also zwei Lösungen.', line: `x = ${x} oder x = _`, answer: signed(-x), signs, help: 'Dieselbe Zahl auf der anderen Seite der Null.' },
        ],
        alone: { line: `x² = ${square}\nx = ${x} oder x = _`, answer: signed(-x), signs, help: 'Die zweite Lösung liegt unter 0.' },
    };
}

/** f(x) = x² + 6x at a place below nought: brackets round it. */
export function squareFirst(random) {
    const b = integer(random, 2, 9), n = pick(random, [2, 3, 4, 5, 6].filter((one) => one !== b)), y = n * n - b * n, up = integer(random, 2, 6);
    return {
        key: `${b},${n}`,
        given: `f(x) = x² + ${b}x`,
        steps: [
            { say: `Setz x = ${up} ein. Zuerst kommt das Quadrat.`, line: `${up}² = _`, answer: up * up, help: `Rechne ${up} · ${up}.`, once: true },
            { say: 'Dann das zweite Stück, und zusammenzählen.', line: `${up * up} + ${b} · ${up} = _`, answer: up * up + b * up, help: 'Mal kommt vor Plus.', once: true },
            { say: `Setz x = ${MINUS}${n} ein. Mit Klammern, damit das Minus mitkommt!`, line: `(${MINUS}${n})² = _`, answer: n * n, signs, help: 'Minus mal Minus ist Plus.' },
            { say: 'Und das zweite Stück.', line: `${b} · (${MINUS}${n}) = _`, answer: signed(-b * n), signs, help: 'Plus mal Minus ist Minus.' },
            { say: 'Jetzt beides zusammen.', line: `${n * n} ${MINUS} ${b * n} = _`, answer: signed(y), signs, help: y < 0 ? 'Du kommst unter die Null.' : 'Zieh einfach ab.' },
        ],
        alone: { line: `f(x) = x² + ${b}x\nf(${MINUS}${n}) = _`, answer: signed(y), signs, help: `Setz (${MINUS}${n}) mit Klammern ein.` },
    };
}

/** y = (x − 3)² + 2: where the bracket is nought. */
export function wherePitLies(random) {
    const x = integer(random, 2, 6) * (random() < 0.5 ? -1 : 1), y = pick(random, [1, 2, 3, 4, 5, 6].filter((one) => one !== Math.abs(x))), term = `(x ${plus(-x)})²`, point = (a, b) => `(${signed(a)} | ${signed(b)})`;
    return {
        key: `${x},${y}`,
        given: `y = ${term} + ${y}`,
        steps: [
            { say: `Für welches x wird die Klammer zu 0?`, line: `x ${plus(-x)} = 0, also x = _`, answer: signed(x), signs, help: `Rechne auf beiden Seiten ${plus(x)}.` },
            { say: 'Ein Quadrat ist nie kleiner als 0. Dort liegt also der tiefste Punkt. Wie groß ist y?', line: `y = 0² + ${y} = _`, answer: y, help: 'Die Klammer fällt weg. Was bleibt?' },
            { say: 'Dieser Punkt heißt Scheitel. Zuerst kommt x, dann y.', line: 'Scheitel _', answer: point(x, y), wrong: [point(-x, y), point(y, x)], help: 'Achte auf das Vorzeichen: In der Klammer steht es andersherum.' },
            { say: 'Schau es dir an: Hier liegt er.', draw: { figure: vertexFigure(x, y, point(x, y)) }, line: `y = ${term} + ${y}`, once: true },
        ],
        alone: { line: `y = ${term} + ${y}\nScheitel _`, answer: point(x, y), wrong: [point(-x, y), point(y, x)], help: 'Wann wird die Klammer zu 0?', helped: null },
    };
}

/** 8 to the power of ⅔: the root first. */
export function rootOnTop(random) {
    const base = integer(random, 2, 5), cube = base ** 3, side = integer(random, 4, 12), two = random() < 0.6;
    return {
        key: `${cube},${side}`,
        steps: [
            { say: `Hoch ½ ist ein anderes Wort für die Wurzel. Was ist ${side * side} hoch ½?`, line: `√${side * side} = _`, answer: side, help: 'Welche Zahl mit sich selbst malgenommen passt?' },
            { say: `Hoch ⅓ ist die dritte Wurzel: Dreimal dieselbe Zahl malgenommen ergibt ${cube}. Welche Zahl ist das?`, line: `${cube} hoch ⅓ = _`, answer: base, help: 'Probier der Reihe nach: 2 · 2 · 2, dann 3 · 3 · 3.' },
            { say: `Bei ${cube} hoch ⅔ kommt nach der dritten Wurzel noch hoch 2.`, line: `${base}² = _`, answer: base * base, help: `Rechne ${base} · ${base}.` },
        ],
        alone: two ? { line: `${cube} hoch ⅔ = _`, answer: base * base, help: 'Erst die dritte Wurzel, dann hoch 2.' } : { line: `${side * side} hoch ½ = _`, answer: side, help: 'Hoch ½ ist die Wurzel.' },
    };
}

/** x² − 5x = x · (x − 5): a product is nought if one factor is. */
export function noughtTimes(random) {
    const a = integer(random, 2, 9), b = integer(random, 2, 9);
    return {
        key: `${a}`,
        steps: [
            { say: `f(x) = x² ${MINUS} ${a}x. In beiden Teilen steckt ein x. Klammere es aus!`, line: `x² ${MINUS} ${a}x = x · _`, answer: `(x ${MINUS} ${a})`, wrong: [`(x + ${a})`, `(x² ${MINUS} ${a})`], help: `Nimm zur Probe wieder mal: Kommt x² ${MINUS} ${a}x heraus?` },
            { say: 'Ein Produkt ist 0, wenn ein Faktor 0 ist. Der erste Faktor ist x selbst.', line: 'Nullstelle 1: x = _', answer: 0, help: 'Der erste Faktor heißt nur x. Welche Zahl muss x dann sein?' },
            { say: `Und wann ist die Klammer x ${MINUS} ${a} gleich 0?`, line: 'Nullstelle 2: x = _', answer: a, help: `Von welcher Zahl kannst du ${a} abziehen, sodass nichts bleibt?` },
            { say: `Genauso bei (x ${MINUS} 1) · (x + ${b}). Wann ist die zweite Klammer 0?`, line: `x + ${b} = 0, also x = _`, answer: signed(-b), signs, help: 'Diese Zahl liegt unter 0.', once: true },
        ],
        alone: { draw: { figure: hintOf(zerosFigure(0, a)) }, line: `f(x) = x² ${MINUS} ${a}x\ngrößte Nullstelle: x = _`, answer: a, help: 'Klammere zuerst ein x aus.' },
    };
}

/** Times the same number again and again. */
export function timesOver(random) {
    const start = integer(random, 2, 7), by = integer(random, 2, 4), hours = integer(random, 4, 8), more = 10 * integer(random, 1, 5), three = start * by ** 3, up = '³';
    return {
        key: `${start}·${by}`,
        given: `Start: ${start}, jede Stunde · ${by}`,
        steps: [
            { say: `Am Anfang sind es ${start}. Jede Stunde werden es ${by}-mal so viele. Und nach einer Stunde?`, line: `${start} · ${by} = _`, answer: start * by, help: 'Nur einmal malnehmen.' },
            { say: 'Nach zwei Stunden?', line: `${start * by} · ${by} = _`, answer: start * by * by, help: 'Nimm wieder mal, nicht plus.' },
            { say: `Kurz heißt das ${start} · ${by}². Welche Hochzahl steht nach ${hours} Stunden da?`, line: `${start} · ${by} hoch _`, answer: hours, help: 'Die Hochzahl zählt, wie oft du malgenommen hast.' },
            { say: `Und bei ${more} % mehr in jedem Jahr? Dann sind es danach ${100 + more} %. Mit welcher Zahl nimmst du mal?`, line: 'Faktor = _', answer: decimal(100 + more), help: `${100 + more} % heißt ${100 + more} von 100.`, once: true },
        ],
        alone: { say: 'Und jetzt ganz allein! Wie viele sind es nach 3 Stunden?', line: `${start} · ${by}${up} = _`, answer: three, help: `Nimm die ${start} dreimal mal ${by}.` },
    };
}

/** ln turns times into plus. */
export function timesBecomesPlus(random) {
    const a = integer(random, 2, 6), b = pick(random, [2, 3, 5, 7].filter((n) => n !== a)), c = integer(random, 2, 4), power = pick(random, [2, 3]), kind = integer(random, 0, 2);
    return {
        key: `${a},${b},${c},${power}`,
        steps: [
            { say: 'Der Logarithmus macht aus Mal ein Plus. Rückwärts wird aus Plus wieder Mal.', line: `ln ${a} + ln ${b} = ln _`, answer: a * b, help: `Nimm ${a} und ${b} mal.` },
            { say: 'Aus Minus wird Geteilt.', line: `ln ${a * b} ${MINUS} ln ${b} = ln _`, answer: a, help: `Rechne ${a * b} : ${b}.` },
            { say: 'Eine Zahl vor dem ln darf als Hochzahl nach oben.', line: `${power} · ln ${c} = ln _`, answer: c ** power, help: `Rechne ${Array(power).fill(c).join(' · ')}.` },
            { say: 'ln und e heben sich auf.', line: `ln e${{ 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶' }[a]} = _`, answer: a, help: 'ln fragt: e hoch wie viel?', once: true },
        ],
        alone: [{ line: `ln ${a} + ln ${b} = ln _`, answer: a * b, help: 'Aus Plus wird Mal.' }, { line: `ln ${a * b} ${MINUS} ln ${b} = ln _`, answer: a, help: 'Aus Minus wird Geteilt.' }, { line: `${power} · ln ${c} = ln _`, answer: whole(c ** power), help: 'Die Zahl vorn wird zur Hochzahl.' }][kind],
    };
}

/** (x + 10)/x = 3: get the x from below. */
export function upFromBelow(random) {
    const k = integer(random, 3, 7), at = integer(random, 2, 9), more = (k - 1) * at, left = `(x + ${more})/x`;
    return {
        key: `${left}=${k}`,
        given: `${left} = ${k}`,
        steps: [
            { say: `Unten stört das x. Nimm beide Seiten mal x. Was steht dann rechts?`, line: `x + ${more} = _`, answer: `${k}x`, wrong: [`${k}`, `x + ${k}`], help: 'Auch die rechte Seite wird mal x genommen.' },
            { say: 'Zieh auf beiden Seiten ein x ab.', line: `${more} = _`, answer: `${k - 1}x`, wrong: [`${k + 1}x`, `${k}x`], help: `Von ${k} x geht eins weg.` },
            { say: 'Jetzt teilst du wie immer.', line: 'x = _', answer: at, help: `Rechne ${more} : ${k - 1}.` },
            { say: 'Mach die Probe. Es muss die Zahl von rechts herauskommen.', line: `(${at} + ${more}) : ${at} = _`, answer: k, help: `Rechne ${at + more} : ${at}.`, once: true },
        ],
        alone: { line: `${left} = ${k}\nx = _`, answer: at, help: 'Nimm zuerst beide Seiten mal x.' },
    };
}

/** Three unknowns, one of them told already. */
export function whatYouKnowGoesIn(random) {
    const z = integer(random, 1, 9), y = integer(random, 1, 9), apart = integer(random, 1, 8), x = y + apart, all = x + y + z, two = x + y, asked = pick(random, ['x', 'y']), three = `x + y + z = ${all}, z = ${z}, x ${MINUS} y = ${apart}`;
    return {
        key: three,
        given: three,
        steps: [
            { say: `Setz zuerst ein, was du schon weißt.`, line: `x + y = _`, answer: two, help: `Zieh ${z} von ${all} ab.` },
            { say: `Zähl x + y = ${two} und x ${MINUS} y = ${apart} zusammen. Das y fällt weg.`, line: '2x = _', answer: two + apart, help: `Rechne ${two} + ${apart}.` },
            { say: 'Rechne x aus.', line: 'x = _', answer: x, help: 'Nimm die Hälfte.' },
            { say: `Setz das in x + y = ${two} ein.`, line: 'y = _', answer: y, help: `Was fehlt von x bis ${two}?` },
        ],
        alone: { line: `${three}\n${asked} = _`, answer: { x, y }[asked], help: 'Erst z einsetzen, dann zwei Zeilen zusammenzählen.' },
    };
}

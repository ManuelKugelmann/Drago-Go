// Lessons about what one finds out by looking closely: what can come out of a bag, corners and edges, the names of quadrilaterals, whether a triangle can be, the unit circle, a test and its errors. Pure.
import { ANGLE_VALUES } from '../../data/maths-upper.js';
import { CHOICES, COLOURS } from '../../data/tasks/maths-chance.js';
import { hintOf } from '../../tasks/figures.js';
import { integer, pick, shuffled } from '../../tasks/chance.js';
import { turnFigure } from '../../tasks/graph-figures.js';
import { MINUS, decimal } from '../../tasks/notation.js';

const YES = 'ja', NO = 'nein', either = (is) => ({ answer: is ? YES : NO, wrong: [is ? NO : YES] });
const shown = (seen) => ({ seen, solved: false });
const SURE = ['unmöglich', 'möglich', 'sicher'], one = (right) => ({ answer: right, wrong: SURE.filter((other) => other !== right) });

/** Classes 2 to 4: what is in the bag, what can come out, what comes sooner. */
export function lookIntoTheBag(random) {
    const [[some, first], [others, second], [, missing]] = shuffled(random, COLOURS), [a, b] = shuffled(random, [2, 3, 4, 5, 6, 7, 8]), c = integer(random, 1, 8), d = integer(random, 0, 2) ? integer(random, 1, 8) : c, big = (word) => word[0].toUpperCase() + word.slice(1), LIKE = 'beides gleich';
    const sooner = (n, m) => (n === m ? LIKE : n > m ? first : second), rest = (right) => [first, second, LIKE].filter((other) => other !== right);
    return {
        key: `${a}${first}${b}${second}`,
        given: `im Beutel: ${a} ${some}, ${b} ${others}`,
        steps: [
            { say: `Du greifst in den Beutel, ohne hinzuschauen. Kann eine ${missing}e Kugel herauskommen?`, line: `${big(missing)} ist _`, ...one('unmöglich'), help: 'Was nicht drin ist, kann auch nicht herauskommen.' },
            { say: `Und eine ${first}e?`, line: `${big(first)} ist _`, ...one('möglich'), help: 'Es sind welche drin, aber auch noch andere.' },
            { say: `Jetzt sagst du: „Sie ist ${first} oder ${second}.“`, line: 'Das ist _', ...one('sicher'), help: 'Gibt es im Beutel noch eine andere Farbe?' },
            { say: 'Beide Farben sind möglich. Welche kommt eher?', line: 'eher _', answer: sooner(a, b), wrong: rest(sooner(a, b)), help: 'Von welcher Farbe liegen mehr Kugeln im Beutel?' },
        ],
        alone: { given: `im Beutel: ${c} ${some}, ${d} ${others}`, say: 'Und jetzt ganz allein! Welche Farbe ziehst du eher?', line: 'eher _', answer: sooner(c, d), wrong: rest(sooner(c, d)), help: 'Vergleich, wie viele von jeder Farbe da sind.' },
    };
}

/** From class 3 on: every one goes with every other. */
export function everyWithEvery(random) {
    const [[what, ...things], [next, ...others]] = shuffled(random, CHOICES), [a, b] = [integer(random, 3, 5), integer(random, 2, 4)], [c, d] = [integer(random, 2, 6), integer(random, 2, 5)];
    return {
        key: `${what}${a},${b}`,
        given: `${what}: ${a} ${things[0]}, ${b} ${things[1]}`,
        steps: [
            { say: `Nimm von jedem eines. Bei den ${things[0]}${things[0].endsWith('n') ? '' : 'n'} ist es Nummer 1. Wie viele ${things[1]} passen dazu?`, line: 'mit Nummer 1: _', answer: b, help: `Du darfst jedes Mal alle ${things[1]} durchprobieren.` },
            { say: 'Mit Nummer 2 sind es noch einmal so viele.', line: `${b} + ${b} = _`, answer: 2 * b, help: 'Das ist das Doppelte.' },
            { say: `So geht es weiter, ${a}-mal. Dafür gibt es das Malnehmen!`, line: `${a} · ${b} = _`, answer: a * b, help: `Zähl in ${b}er-Schritten.` },
        ],
        alone: { given: `${next}: ${c} ${others[0]}, ${d} ${others[1]}`, say: 'Und jetzt ganz allein! Wie viele Möglichkeiten gibt es?', line: 'Möglichkeiten: _', answer: c * d, help: 'Jedes passt zu jedem. Hier hilft das Malnehmen.' },
    };
}

const SOLIDS = { cube: ['Würfel', 'der Würfel', 4], box: ['Quader', 'der Quader', 4], pyramid: ['Pyramide', 'die Pyramide', 1] };
/** Corners, edges and faces, counted from below to above, so none is forgotten. */
export function fromBelowToAbove(random) {
    const [name, other] = shuffled(random, Object.keys(SOLIDS)), [, the, top] = SOLIDS[name], point = top === 1, [last, , above] = SOLIDS[other];
    return {
        key: name,
        steps: [
            { say: `Eine Ecke ist da, wo sich Kanten treffen. Wie viele Ecken hat ${the} unten?`, draw: shown({ kind: 'shape', name, turn: 0 }), line: 'Ecken unten: _', answer: 4, help: 'Auch die hintere zählt, die du nicht siehst.' },
            { say: point ? 'Oben treffen sich alle schrägen Kanten in einer Spitze. Die ist auch eine Ecke.' : 'Oben sieht es genauso aus wie unten.', line: `Ecken: 4 + ${top} = _`, answer: 4 + top, help: 'Zähl von der 4 aus weiter.' },
            { say: point ? 'Jetzt die Kanten: vier unten, und von jeder Ecke läuft eine zur Spitze.' : 'Jetzt die Kanten: vier unten, vier oben und vier, die aufrecht stehen.', line: point ? 'Kanten: 4 + 4 = _' : 'Kanten: 4 + 4 + 4 = _', answer: point ? 8 : 12, help: point ? 'Verdopple die 4.' : 'Rechne erst zwei davon zusammen.' },
            { say: point ? 'Und die Flächen: eine unten, vier rundherum.' : 'Und die Flächen: eine unten, eine oben, vier rundherum.', line: point ? 'Flächen: 1 + 4 = _' : 'Flächen: 1 + 1 + 4 = _', answer: point ? 5 : 6, help: 'Geh in Gedanken einmal außen herum.' },
        ],
        alone: { given: last, say: 'Und jetzt ganz allein! Wie viele Ecken sind es?', draw: shown({ kind: 'shape', name: other, turn: 0 }), line: 'Ecken: _', answer: 4 + above, help: 'Erst unten zählen, dann oben.' },
    };
}

/** Class 2: a metre and what is missing up to it. */
export function whatIsLeftOfAMetre(random) {
    const [a, b] = shuffled(random, [15, 25, 35, 45, 55, 65, 75]), tens = a - 5;
    return {
        key: `${a}`,
        given: `1 m ${MINUS} ${a} cm`,
        steps: [
            { say: 'Ein Meter ist so lang wie ein ganz großer Schritt. Wie viele Zentimeter hat er?', line: '1 m = _ cm', answer: 100, help: 'Schau auf ein Maßband: Der Meter endet bei einer großen, runden Zahl.' },
            { say: 'Jetzt sind beide Längen in Zentimetern. Nimm zuerst die Zehner weg.', line: `100 ${MINUS} ${tens} = _`, answer: 100 - tens, help: `Rechne 10 ${MINUS} ${tens / 10} und häng eine Null an.` },
            { say: 'Und dann noch die Einer.', line: `${100 - tens} ${MINUS} 5 = _`, answer: 100 - a, help: 'Fünf Schritte zurück.' },
        ],
        alone: { line: `1 m ${MINUS} ${b} cm = _ cm`, answer: 100 - b, help: 'Mach aus dem Meter zuerst Zentimeter.' },
    };
}

/** Points in px, name -> [corners, four right angles, four equal sides, pairs of parallel sides]. */
const FOUR = {
    Quadrat: [[[-33, 33], [33, 33], [33, -33], [-33, -33]], true, true, 2], Rechteck: [[[-50, 27], [50, 27], [50, -27], [-50, -27]], true, false, 2], Raute: [[[-46, 0], [0, 30], [46, 0], [0, -30]], false, true, 2],
    Parallelogramm: [[[-52, 22], [28, 22], [52, -22], [-28, -22]], false, false, 2], Trapez: [[[-50, 28], [50, 28], [22, -28], [-32, -28]], false, false, 1], Drachenviereck: [[[0, 38], [26, -10], [0, -34], [-26, -10]], false, false, 0],
};
const NEAR = { Quadrat: ['Raute', 'Trapez'], Rechteck: ['Quadrat', 'Trapez'], Raute: ['Quadrat', 'Rechteck'], Parallelogramm: ['Rechteck', 'Trapez'], Trapez: ['Parallelogramm', 'Drachenviereck'], Drachenviereck: ['Raute', 'Trapez'] };
const cornersOf = (name) => shown({ kind: 'corners', points: FOUR[name][0].map(([x, y]) => [x / 52, y / 42]) });
/** Class 5: three questions, and the quadrilateral has its name. */
export function threeQuestions(random) {
    const [name, other] = shuffled(random, Object.keys(FOUR)), [, right, alike, pairs] = FOUR[name];
    return {
        key: name,
        keep: 3,
        steps: [
            { say: 'Drei Fragen verraten den Namen. Die erste: Hat das Viereck lauter rechte Winkel?', draw: cornersOf(name), line: 'vier rechte Winkel: _', ...either(right), help: 'Denk an die Ecke eines Blattes. Passt sie überall genau?' },
            { say: 'Die zweite: Sind alle vier Seiten gleich lang?', line: 'vier gleiche Seiten: _', ...either(alike), help: 'Vergleich eine Seite mit der nächsten.' },
            { say: 'Die dritte: Wie viele Paare paralleler Seiten hat es? Parallel heißt: überall gleich weit auseinander.', line: 'Paare: _', answer: pairs, help: 'Verlängere zwei Seiten, die sich gegenüberliegen. Treffen sie sich irgendwann?' },
            { say: 'Jetzt weißt du alles. Welcher Name passt am genauesten?', line: 'genauester Name: _', answer: name, wrong: NEAR[name], help: { 2: right ? 'Lauter rechte Winkel: Jetzt entscheiden die Seiten.' : 'Schief, mit zwei Paaren: Jetzt entscheiden die Seiten.', 1: 'Nur ein Paar ist parallel.', 0: 'Dreh es: So sieht es aus, wenn es am Himmel an einer Schnur hängt.' }[pairs] },
        ],
        alone: { draw: cornersOf(other), line: 'genauester Name: _', answer: other, wrong: NEAR[other], help: 'Winkel, Seiten, parallele Paare: Frag der Reihe nach.' },
    };
}

/** Class 7: the two shorter sides have to reach further than the longest. */
export function doTheyMeet(random) {
    const draw = () => { const a = integer(random, 3, 9), b = integer(random, 3, 9), fits = integer(random, 0, 1) === 1, c = fits ? integer(random, Math.max(a, b) + 1, a + b - 1) : a + b + integer(random, 0, 3); return { a, b, c, fits, said: shuffled(random, [a, b, c]).map((side) => `${side} cm`).join(', ') }; }, { a, b, c, fits, said } = draw(), last = draw();
    return {
        key: said,
        given: said,
        steps: [
            { say: 'Gibt es ein Dreieck mit diesen drei Seiten? Such zuerst die längste.', line: 'die längste: _ cm', answer: c, help: 'Welche der drei Zahlen ist am größten?' },
            { say: 'Leg sie auf den Tisch und an jedes Ende eine der beiden anderen. Wie weit reichen die zusammen?', line: `${a} + ${b} = _`, answer: a + b, help: 'Zähl die beiden kürzeren zusammen.' },
            { say: 'Nur wenn sie weiter reichen als die längste, treffen sie sich darüber. Geht es hier?', line: 'Dreieck möglich: _', ...either(fits), help: `Vergleich ${a + b} mit ${c}.${a + b === c ? ' Bei gleich viel liegen sie flach aufeinander.' : ''}` },
        ],
        alone: { given: last.said, say: 'Und jetzt ganz allein! Gibt es dieses Dreieck?', line: 'Dreieck möglich: _', ...either(last.fits), help: 'Zähl die beiden kürzeren zusammen und vergleich mit der längsten.' },
    };
}

const BETWEEN = 'Fahr am Dreieck entlang: Was liegt zwischen den beiden anderen Stücken?', KNOWN = [['drei Seiten', 3, 'SSS', ['SWS', 'WSW'], 'Gleiches neben Gleichem: nur Seiten.'], ['zwei Seiten und der Winkel dazwischen', 2, 'SWS', ['SSS', 'WSW'], BETWEEN], ['eine Seite und die Winkel an ihren Enden', 1, 'WSW', ['SWS', 'SSS'], BETWEEN]];
export function inTheirOrder(random) {
    const [[given, sides, right, wrong, help], last] = shuffled(random, KNOWN);
    return {
        key: right,
        given,
        steps: [
            { say: 'Manchmal reichen drei Stücke, und zwei Dreiecke sind sicher kongruent. Wie viele sind hier Seiten?', line: 'Seiten: _', answer: sides, help: 'Lies oben nach: Was ist gegeben?' },
            { say: 'Und wie viele sind Winkel?', line: 'Winkel: _', answer: 3 - sides, help: 'Drei Stücke sind es immer.' },
            { say: 'S heißt Seite, W heißt Winkel. Schreib sie so auf, wie sie am Dreieck nebeneinander liegen.', line: 'Kongruenzsatz: _', answer: right, wrong, help },
        ],
        alone: { given: last[0], say: 'Und jetzt ganz allein! Welcher Satz passt?', line: 'Kongruenzsatz: _', answer: last[2], wrong: last[3], help: last[4] },
    };
}

const halves = (value) => (value < 0 ? MINUS : '') + decimal(Math.abs(value) * 50);
/** From class 10 on: sine is how high, cosine how far to the side. */
export function heightAndSide(random) {
    const [[name, degrees, value], [other, turn, end]] = shuffled(random, ANGLE_VALUES.filter(([, , half]) => half)), sine = name === 'sin', far = decimal(Math.abs(value) * 50), draw = (...of) => ({ figure: hintOf(turnFigure(...of)) });
    return {
        key: `${name}${degrees}`,
        given: `${name} ${degrees}°`,
        keep: 1,
        steps: [
            { say: 'Der Punkt läuft im Einheitskreis vom rechten Rand aus herum. Der Sinus ist seine Höhe. Und der Kosinus?', draw: draw(degrees, name, halves(value)), line: 'cos: der _', answer: 'x‑Wert', wrong: ['y‑Wert'], help: 'Die Höhe ist der y‑Wert. Was bleibt übrig?', once: true },
            { say: sine ? 'Du suchst den Sinus, also die Höhe. Liegt der Punkt über oder unter der x‑Achse?' : 'Du suchst den Kosinus. Liegt der Punkt rechts oder links von der y‑Achse?', line: 'Er liegt _', answer: sine ? (value > 0 ? 'darüber' : 'darunter') : value > 0 ? 'rechts' : 'links', wrong: [sine ? (value > 0 ? 'darunter' : 'darüber') : value > 0 ? 'links' : 'rechts'], help: 'Dreh vom rechten Rand aus gegen den Uhrzeigersinn. Bei 90° bist du ganz oben, bei 180° ganz links.' },
            { say: 'Wie weit ist er von dieser Achse weg? Der Kreis hat den Radius 1.', line: 'Abstand: _', answer: far, wrong: ['0', '0,5', '1'].filter((one) => one !== far), help: Math.abs(value) > 1 ? 'Weiter weg geht es nicht: Der Abstand ist so lang wie der Radius.' : 'Der Abstand ist genau halb so lang wie der Radius.' },
            { say: 'Oben und rechts zählt plus, unten und links minus.', line: `${name} ${degrees}° = _`, answer: halves(value), signs: [MINUS], help: 'Setz das Vorzeichen vor den Abstand.' },
        ],
        alone: { draw: draw(turn, other, halves(end)), line: `${other} ${turn}° = _`, answer: halves(end), signs: [MINUS], help: other === 'sin' ? 'Wie hoch steht der Punkt?' : 'Wie weit steht er rechts oder links?' },
    };
}

const KEEP = 'behalten', DROP = 'ablehnen', CASES = [[true, true], [true, false], [false, true], [false, false]], KINDS = ['1. Art', '2. Art', 'keiner'];
/** Class 12: true and dropped, false and kept. */
export function rightOrWrong(random) {
    const draw = ([holds, dropped]) => ({ said: `H₀ ${holds ? 'stimmt' : 'ist falsch'} und wird ${dropped ? 'abgelehnt' : 'behalten'}`, best: holds ? KEEP : DROP, error: holds === dropped, kind: holds !== dropped ? KINDS[2] : holds ? KINDS[0] : KINDS[1] }), [first, last] = shuffled(random, CASES).map(draw);
    return {
        key: first.said,
        given: first.said,
        steps: [
            { say: 'Ein Test prüft eine Annahme, die Nullhypothese H₀. Was wäre hier richtig: behalten oder ablehnen?', line: 'richtig wäre: _', answer: first.best, wrong: [first.best === KEEP ? DROP : KEEP], help: 'Was stimmt, soll man behalten, was falsch ist, ablehnen.' },
            { say: 'Vergleich mit dem, was der Test tut. Irrt er sich?', line: 'ein Irrtum: _', ...either(first.error), help: 'Lies oben noch einmal nach, was geschieht.' },
            { say: 'Etwas Wahres abzulehnen ist der Fehler 1. Art. Etwas Falsches zu behalten ist der Fehler 2. Art.', line: 'Fehler: _', answer: first.kind, wrong: KINDS.filter((one) => one !== first.kind), help: 'Stimmt H₀ hier? Und was geschieht mit ihr?' },
        ],
        alone: { given: last.said, say: 'Und jetzt ganz allein! Welcher Fehler ist das?', line: 'Fehler: _', answer: last.kind, wrong: KINDS.filter((one) => one !== last.kind), help: 'Frag zuerst, was richtig gewesen wäre.' },
    };
}
export function onlyByChance(random) {
    const level = pick(random, [2, 5, 10]), [tests, more] = shuffled(random, [200, 300, 400, 500, 600, 800]);
    return {
        key: `${level},${tests}`,
        given: `α = ${level} %, ${tests} Tests`,
        steps: [
            { say: 'Auch wenn H₀ stimmt, wird sie manchmal abgelehnt: im Schnitt höchstens so oft, wie α sagt.', line: `1 % von ${tests} = _`, answer: tests / 100, help: 'Teil durch hundert.' },
            { say: `Bei α = ${level} % sind es ${level}-mal so viele.`, line: `${level} · ${tests / 100} = _`, answer: (level * tests) / 100, help: `Nimm die ${tests / 100} aus dem Schritt davor ${level}-mal.` },
        ],
        alone: { given: `α = ${level} %, ${more} Tests`, say: 'Und jetzt ganz allein! H₀ stimmt immer. Wie viele Fehler sind es höchstens im Mittel?', line: 'Fehler: _', answer: (level * more) / 100, help: 'Rechne erst 1 % aus, dann nimm es mal α.' },
    };
}

/** Class 12: the derivative of a root, with a square put in. */
export function rootBelow(random) {
    const draw = () => { const r = integer(random, 2, 6), k = integer(random, 1, 6); return { r, k, a: 2 * r * k }; }, { r, k, a } = draw(), last = draw();
    return {
        key: `${a},${r}`,
        given: `f(x) = ${a} · √x`,
        steps: [
            { say: `Aus √x wird beim Ableiten 1 : (2 · √x). Die Wurzel wandert nach unten. Du suchst f′(${r * r}).`, line: `√${r * r} = _`, answer: r, help: `Welche Zahl mal sich selbst gibt ${r * r}?` },
            { say: 'Davor steht unten noch die 2.', line: `2 · ${r} = _`, answer: 2 * r, help: 'Verdopple die Wurzel.' },
            { say: `Die ${a} bleibt oben stehen.`, line: `f′(${r * r}) = ${a} : ${2 * r} = _`, answer: k, help: `Wie oft passt ${2 * r} in ${a}?` },
        ],
        alone: { line: `f(x) = ${last.a} · √x\nf′(${last.r ** 2}) = _`, answer: last.k, help: 'Zieh erst die Wurzel, verdopple sie und teile dann.' },
    };
}
export function oneOverX(random) {
    const draw = () => { const x = integer(random, 2, 9), k = integer(random, 2, 9), c = integer(random, 2, 9); return { x, k, c, n: x * k }; }, { x, k, c, n } = draw(), last = draw();
    return {
        key: `${c},${n},${x}`,
        given: `f(x) = ${c}x + ${n} · ln(x)`,
        steps: [
            { say: 'Aus ln(x) wird beim Ableiten 1 : x. Der Faktor davor bleibt. Wie heißt die Ableitung?', line: 'f′(x) = _', answer: `${c} + ${n} : x`, wrong: [`${c} + ${n} · x`, `${c}x + ${n} : x`], help: `Aus ${c}x wird die Zahl vor dem x, und bei ln(x) wird geteilt.` },
            { say: `Setz x = ${x} ein. Geteilt kommt vor Plus.`, line: `${n} : ${x} = _`, answer: k, help: `Denk an die ${x}er-Reihe.` },
            { say: 'Jetzt der Rest.', line: `f′(${x}) = ${c} + ${k} = _`, answer: c + k, help: 'Zähl zusammen.' },
        ],
        alone: { line: `f(x) = ${last.c}x + ${last.n} · ln(x)\nf′(${last.x}) = _`, answer: last.c + last.k, help: 'Leite zuerst ab, dann setz ein.' },
    };
}

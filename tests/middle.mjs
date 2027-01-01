// Works out the tasks of src/tasks/maths-middle.js, maths-shares.js, maths-algebra.js, maths-10-11.js, maths-12-13.js, maths-10-13.js, maths-data.js and maths-numbers.js (classes 1 to 4) on its own, without looking at how they are made.
import { EVENTS } from '../src/data/tasks/maths-chance.js';
import { CHARTS, CONGRUENT, QUADRILATERALS, TRIANGLE_RULES } from '../src/data/tasks/maths-forms.js';
import { SIGNIFICANCE } from '../src/data/tasks/maths-significance.js';
import assert from 'node:assert/strict';
import { assertLinked, isLinked } from './linked.mjs';

const plain = (text) => text.replaceAll('\u00ad', '').replace(/\u00a0/g, ' ').replace(/(\d) (?=\d{3}\b)/g, '$1').replaceAll('−', '-').replace(/(\d),(?=\d)/g, '$1.');
const all = (text) => text.match(/\d+/g).map(Number), sum = (numbers) => numbers.reduce((a, b) => a + b, 0);
const numbersIn = (text) => text.match(/-?\d+/g).map(Number);
const isPrime = (one) => one > 1 && Array.from({ length: one - 2 }, (_, i) => i + 2).every((by) => one % by);
const middle = (numbers) => numbers.sort((a, b) => a - b)[(numbers.length - 1) / 2];

const MANY = { Doppelte: 2, Dreifache: 3, Vierfache: 4, 'Fünffache': 5, Sechsfache: 6, 'die Hälfte': 2, 'ein Drittel': 3, 'ein Viertel': 4, 'ein Fünftel': 5 };
/** 3(x + 4), x : 2 - 5 or a whole equation with a number for x. */
const withX = (text, x) => Function('x', `return ${text.replaceAll('·', '*').replaceAll(':', '/').replace(/(\d)(?=[x(])/g, '$1*').replace('=', '===')}`)(x);
/** What is said about x -> what it is worth. */
const SAID = [
    [/^das (\S+) von x, (vermehrt|vermindert) um (\d+)$/, (m, x) => MANY[m[1]] * x + (m[2] === 'vermehrt' ? +m[3] : -m[3])],
    [/^das (\S+) der (Summe|Differenz) aus x und (\d+)$/, (m, x) => MANY[m[1]] * (x + (m[2] === 'Summe' ? +m[3] : -m[3]))],
    [/^(\d+) weniger als das (\S+) von x$/, (m, x) => MANY[m[2]] * x - m[1]],
    [/^(\S+ \S+) von x, vermehrt um (\d+)$/, (m, x) => x / MANY[m[1]] + +m[2]],
    [/^(\S+ \S+) der Summe aus x und (\d+)$/, (m, x) => (x + +m[2]) / MANY[m[1]]],
];
/** A short story -> the number looked for, reckoned backwards. */
const LOOKED_FOR = [
    [/^Das (\S+) einer Zahl, (vermehrt|vermindert) um (\d+), ist (\d+)$/, (m) => (m[2] === 'vermehrt' ? m[4] - m[3] : +m[4] + +m[3]) / MANY[m[1]]],
    [/^Eine Zahl plus (\d+), das Ganze mal (\d+), ist (\d+)$/, (m) => m[3] / m[2] - m[1]],
    [/^Das (\S+) einer Zahl ist um (\d+) größer als sie$/, (m) => m[2] / (MANY[m[1]] - 1)],
    [/^Drei Zahlen hintereinander sind zusammen (\d+)$/, (m) => m[1] / 3 - 1],
    [/^Zwei Drachen sind zusammen (\d+), einer (\d+) Jahre älter$/, (m) => (m[1] - m[2]) / 2],
    [/^Buch und Stift kosten (\d+) €, das Buch (\d+) € mehr$/, (m) => (m[1] - m[2]) / 2],
    [/^Rechteck: (\d+) cm länger als breit, Umfang (\d+) cm$/, (m) => (m[2] / 2 - m[1]) / 2],
    [/^Gleichschenkliges Dreieck: Basis (\d+) cm, Umfang (\d+) cm$/, (m) => (m[2] - m[1]) / 2],
    [/^Eine Fahrt: (\d+) € und dazu (\d+) € je km, zusammen (\d+) €$/, (m) => (m[3] - m[1]) / m[2]],
];
const found = (list, text, ...rest) => { for (const [says, way] of list) { const m = text.match(says); if (m) return way(m, ...rest); } return assert.fail(`nobody knows: ${text}`); };

/** What goes with what, sorted by hand. */
const TOGETHER = {
    direkt: /^(Zahl der Brezen|Fahrzeit|Seitenlänge und Umfang|Menge Benzin|Arbeitsstunden|Umdrehungen|Blätter|Länge auf der Karte|Gewicht|Betrag)/,
    indirekt: /^(Tempo|Gleich schnelle|Zahl der (Gäste|Pumpen|Drachen)|Länge und Breite|Schrittlänge|Fläche|Ausgaben|Preis für)/,
    'weder noch': /^(Alter|Seitenlänge und Fläche|Weg und Preis|Dein Alter|Zahl der (Eier|Sänger)|Brenndauer|Uhrzeit|Schuhgröße|Gespräch)/,
};
const howTogether = (xs, ys) => (new Set(xs.map((x, i) => ys[i] / x)).size === 1 ? 'direkt' : new Set(xs.map((x, i) => x * ys[i])).size === 1 ? 'indirekt' : 'weder noch');
const STEPS = { Hundertstel: 0.01, Zehntel: 0.1, Einer: 1, Zehner: 10, Hunderter: 100, Tausender: 1000, Zehntausender: 10000 }, countdown = (from) => Array.from({ length: from }, (_, i) => from - i);
/** From the right: a letter smaller than the largest one behind it is taken away. */
const romanWorth = (text) => [...text].reverse().map((letter) => ({ I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 })[letter]).reduce(({ value, most }, one) => ({ value: value + (one < most ? -one : one), most: Math.max(most, one) }), { value: 0, most: 0 }).value;
const handsOf = (all, few) => Array.from({ length: 2 ** all }, (_, set) => [...set.toString(2)].filter((one) => one === '1').length).filter((many) => many === few).length;
const raised = (text) => Number([...text].map((one) => '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(one)).join(''));
/** 3 * (x - 4) + 2x and the like at two places: equal terms are equal there, however they are written. */
const termAt = (text) => [3, 7.5].map((x) => Function('x', `return ${text.replaceAll('·', '*').replace(/(\d)x/g, '$1*x').replaceAll('x²', '(x*x)')}`)(x)).join('|');
const once = (n, all, m) => (all / n) * m, sharedOut = (n, time, m) => (n * time) / m;

const CORNERS = { 'Fünfeck': 5, Sechseck: 6, Achteck: 8, Neuneck: 9, Zehneck: 10, 'Zwölfeck': 12 };
const byAngles = (three) => { const largest = Math.max(...three); return { word: largest < 90 ? 'spitzwinklig' : largest > 90 ? 'stumpfwinklig' : 'rechtwinklig' }; };

/** The question in a pattern -> what is right: a number, or for a thing to be picked a function of the choice. */
const WAYS = [
    [/^([\d+·:() -]+) = \?$/, (m) => (/\d [-+·:] .*[-+·:] /.test(m[1]) ? Function(`return ${m[1].replaceAll('·', '*').replaceAll(':', '/')}`)() : undefined)],
    [/^(\d+) = ([\d ·]+) · \?$/, (m) => m[1] / all(m[2]).reduce((a, b) => a * b)],
    [/^Welche Zahl ist eine Primzahl\?$/, () => isPrime],
    [/^Welche Zahl ist durch (\d+) teilbar\?$/, (m) => (one) => one % m[1] === 0],
    [/^([\d.]+) auf (\S+) gerundet = \?$/, (m) => +(Math.round(m[1] / STEPS[m[2]] + 1e-9) * STEPS[m[2]]).toFixed(3)],
    [/^Welche Zahl wird auf (\S+) gerundet zu (\d+)\?$/, (m) => ({ one: (choice) => Math.round(plain(choice) / STEPS[m[1]]) * STEPS[m[1]] === +m[2] })],
    [/^Welches Ergebnis passt zu (\d+) ([-+·]) (\d+)\?$/, (m) => ({ one: (choice) => +plain(choice) === { '+': +m[1] + +m[3], '-': m[1] - m[3], '·': m[1] * m[3] }[m[2]] })],
    [/^([IVXLCDM]+) = \?$/, (m) => romanWorth(m[1])],
    [/^Welche Zahl ist (\d+)\?$/, (m) => ({ one: (choice) => romanWorth(choice) === +m[1] })],
    [/^Größter gemeinsamer Teiler von (\d+) und (\d+)$/, (m) => countdown(+m[1]).find((one) => m[1] % one === 0 && m[2] % one === 0)],
    [/^Zehnersystem (\d+)\. {2}Zweiersystem = \?$/, (m) => IN_BITS.find((one) => fromBits(one) === +m[1])],
    [/^Zweiersystem: Nach ([01]+) kommt \?$/, (m) => IN_BITS.find((one) => fromBits(one) === fromBits(m[1]) + 1)],
    [/^Zweiersystem ([01]+)\. {2}Zehnersystem = \?$/, (m) => fromBits(m[1])],
    [/^Welche Dezimalzahl ist (\d+)\/(\d+)\?$/, (m) => ({ one: (choice) => endless(choice) === longhand(m[1], m[2]) })],
    [/^Welcher Bruch ist ([\d.]+)…\?$/, (m) => ({ one: (choice) => longhand(...choice.split('/')) === endless(`${m[1]}…`) })],
    [/^\d+\/\d+ = ([\d.]+)… {2}Die (\d+)\. Stelle nach dem Komma = \?$/, (m) => +endless(`${m[1]}…`)[1 + +m[2]]],
    [/^(\d+)\/(\d+) auf Hundertstel gerundet = \?$/, (m) => Math.round((100 * m[1]) / m[2]) / 100],
    [/^Welcher Bruch gibt eine Dezimalzahl, die nie aufhört\?$/, () => ({ one: (choice) => { const [top, bottom] = choice.split('/'); return (top * 10 ** 9) % bottom > 0; } })],
    [/^(?:Raute|Drachenviereck): Diagonalen (\d+) cm und (\d+) cm\. {2}Flächeninhalt = \?$/, (m) => [2 * (m[1] / 2) * (m[2] / 2), 'cm²']],
    [/^(?:Raute|Drachenviereck): (\d+) cm² groß, eine Diagonale (\d+) cm\. {2}Die andere = \?$/, (m) => [m[1] / (m[2] / 2), 'cm']],
    [/^Raute: Seite (\d+) cm, Höhe (\d+) cm\. {2}Flächeninhalt = \?$/, (m) => [m[1] * m[2], 'cm²']],
    [/^Raute: Seite (\d+) cm\. {2}Umfang = \?$/, (m) => [m[1] * 4, 'cm']],
    [/^Drachenviereck: Seiten (\d+) cm und (\d+) cm\. {2}Umfang = \?$/, (m) => [+m[1] + +m[1] + +m[2] + +m[2], 'cm']],
    [/^Kreisring: außen (\d+) cm, innen (\d+) cm Radius\. {2}Fläche = \? · π cm²$/, (m) => (+m[1] + +m[2]) * (m[1] - m[2])],
    [/^Kreisbogen: Radius (\d+) cm, Winkel (\d+)°\. {2}Länge = \? · π cm$/, (m) => (m[1] * m[2]) / 180],
    [/^Kreisausschnitt: Radius (\d+) cm, Winkel (\d+)°\. {2}Fläche = \? · π cm²$/, (m) => (m[1] ** 2 * m[2]) / 360],
    [/^Kreisausschnitt: Radius (\d+) cm, Fläche (\d+) · π cm²\. {2}Winkel = \?$/, (m) => [(360 * m[2]) / m[1] ** 2, '°']],
    [/^Kegel: Radius (\d+) cm, Mantellinie (\d+) cm\. {2}Mantelfläche = \? · π cm²$/, (m) => m[1] * m[2]],
    [/^Kegel: Radius (\d+) cm, Mantellinie (\d+) cm\. {2}Oberfläche = \? · π cm²$/, (m) => m[1] * (+m[1] + +m[2])],
    [/^Kegel: Radius (\d+) cm, Höhe (\d+) cm\. {2}Mantellinie = \?$/, (m) => [Math.hypot(m[1], m[2]), 'cm']],
    [/^Kugel: Oberfläche (\d+) · π cm²\. {2}Radius in cm$/, (m) => Math.sqrt(m[1]) / 2],
    [/^Quadratische Pyramide: a = (\d+) cm, Seitenhöhe (\d+) cm\. {2}(Mantel|Oberfläche) = \?$/, (m) => [2 * m[1] * m[2] + (m[3] === 'Mantel' ? 0 : m[1] ** 2), 'cm²']],
    [/^A\((-?\d+)\|(-?\d+)\) und B\((-?\d+)\|(-?\d+)\)\. {2}Abstand = (√?)\?$/, (m) => (m[5] ? (m[3] - m[1]) ** 2 + (m[4] - m[2]) ** 2 : Math.hypot(m[3] - m[1], m[4] - m[2]))],
    [/^Senkrecht zu einer Geraden mit Steigung (-?[\d.]+)(?:\/(\d+))?\. {2}Steigung = \?$/, (m) => -1 / (m[1] / (m[2] ?? 1))],
    [/^Welche Gerade ist parallel zu y = (.*)x ([-+]) (\d+)\?$/, (m) => ({ one: (choice) => steepness(choice) === steepness(`y = ${m[1]}x`) })],
    [/^Welche Gerade steht senkrecht auf y = (.*)x ([-+]) (\d+)\?$/, (m) => ({ one: (choice) => Math.abs(steepness(choice) * steepness(`y = ${m[1]}x`) + 1) < 1e-9 })],
    [/^(\d*)x² ([-+]) (\d*)x ([-+]) (\d+) = 0\. {2}b² - 4ac = \?$/, (m) => under(m)],
    [/^Wie viele Lösungen hat (\d*)x² ([-+]) (\d*)x ([-+]) (\d+) = 0\?$/, (m) => 1 + Math.sign(under(m))],
    [/^Wie viele Lösungen hat \(x [-+] \d+\)² = (-?\d+)\?$/, (m) => 1 + Math.sign(m[1])],
    [/^x² [-+] (\d+)x \+ c = 0 hat genau eine Lösung\. {2}c = \?$/, (m) => m[1] ** 2 / 4],
    [/^(\d+) kg zu (?:je )?(\d+) € und (\d+) kg zu (?:je )?(\d+) € gemischt\. {2}Preis für 1 kg = \?$/, (m) => [(m[1] * m[2] + m[3] * m[4]) / (+m[1] + +m[3]), '€']],
    [/^(\d+) kg zu (?:je )?(\d+) € und \? kg zu je (\d+) €\. {2}1 kg kostet dann (\d+) €$/, (m) => (m[1] * m[4] - m[1] * m[2]) / (m[3] - m[4])],
    [/^(\S+) und (\S+) (\d+) : (\d+), zusammen (\d+) ml\. {2}(\S+) = \?$/, (m) => [(m[5] / (+m[3] + +m[4])) * (m[6] === m[1] ? m[3] : m[4]), 'ml']],
    [/^(\S+) und (\S+) (\d+) : (\d+), davon sind (\d+) ml (\S+)\. {2}(\S+) = \?$/, (m) => { assert.notEqual(m[6], m[7]); return [m[7] === m[1] ? (m[5] / m[4]) * m[3] : (m[5] / m[3]) * m[4], 'ml']; }],
    [/^Brutto (\d+) kg, Tara (\d+) kg\. {2}Netto = \?$/, (m) => [m[1] - m[2], 'kg']],
    [/^Netto (\d+) kg, Tara (\d+) kg\. {2}Brutto = \?$/, (m) => [+m[1] + +m[2], 'kg']],
    [/^Brutto (\d+) kg, Netto (\d+) kg\. {2}Tara = \?$/, (m) => [m[1] - m[2], 'kg']],
    [/^(\d+) Kisten, jede mit brutto (\d+) kg und Tara (\d+) kg\. {2}Netto zusammen = \?$/, (m) => [m[1] * m[2] - m[1] * m[3], 'kg']],
    [/^Brutto (\d+) kg, Tara (\d+) %\. {2}Netto = \?$/, (m) => [(m[1] * (100 - m[2])) / 100, 'kg']],
    [/^Brutto (\d+) kg, Netto (\d+) kg\. {2}Tara in Prozent = \?$/, (m) => [100 - (100 * m[2]) / m[1], '%']],
    [/^Kleinstes gemeinsames Vielfaches von (\d+) und (\d+)$/, (m) => countdown(m[1] * m[2]).reverse().find((one) => one % m[1] === 0 && one % m[2] === 0)],
    [/^Welche Zahl teilt (\d+) und (\d+)\?$/, (m) => ({ one: (choice) => m[1] % choice === 0 && m[2] % choice === 0 })],
    [/^Welche Zahl ist durch 2 und durch 3 teilbar\?$/, () => (one) => one % 6 === 0],
    [/^Rechteck: (\d+) (\w+) lang, (\d+) \2 breit\. {2}Flächeninhalt = \?$/, (m) => [m[1] * m[3], `${m[2]}²`]],
    [/^Rechteck: (\d+) (\w+) lang, (\d+) \2 breit\. {2}Umfang = \?$/, (m) => [2 * m[1] + 2 * m[3], m[2]]],
    [/^Rechteck: (\d+) (\w+)² groß, (\d+) \2 lang\. {2}Breite = \?$/, (m) => [m[1] / m[3], m[2]]],
    [/^Quadrat: (\d+) (\w+) Umfang\. {2}Flächeninhalt = \?$/, (m) => [(m[1] / 4) ** 2, `${m[2]}²`]],
    [/^Dreieck: Grundseite (\d+) (\w+), Höhe (\d+) \2\. {2}Flächeninhalt = \?$/, (m) => [(m[1] * m[3]) / 2, `${m[2]}²`]],
    [/^Dreieck: (\d+) (\w+)² groß, Grundseite (\d+) \2\. {2}Höhe = \?$/, (m) => [(2 * m[1]) / m[3], m[2]]],
    [/^Parallelogramm: Grundseite (\d+) (\w+), Höhe (\d+) \2\. {2}Flächeninhalt = \?$/, (m) => [m[1] * m[3], `${m[2]}²`]],
    [/^Trapez: (\d+) (\w+) und (\d+) \2 sind parallel, Höhe (\d+) \2\. {2}Flächeninhalt = \?$/, (m) => [((+m[1] + +m[3]) / 2) * m[4], `${m[2]}²`]],
    [/^Quader: (\d+) cm lang, (\d+) cm breit, (\d+) cm hoch\. {2}Volumen = \?$/, (m) => [m[1] * m[2] * m[3], 'cm³']],
    [/^Würfel: Jede Kante ist (\d+) cm lang\. {2}Volumen = \?$/, (m) => [m[1] ** 3, 'cm³']],
    [/^Würfel: (\d+) cm³ Volumen\. {2}Kante = \?$/, (m) => [Math.round(Math.cbrt(m[1])), 'cm']],
    [/^Quader: (\d+) cm lang, (\d+) cm breit, (\d+) cm hoch\. {2}Oberfläche = \?$/, (m) => [2 * (m[1] * m[2] + m[2] * m[3] + m[1] * m[3]), 'cm²']],
    [/^Kiste ohne Deckel: (\d+) cm lang, (\d+) cm breit, (\d+) cm hoch\. {2}Oberfläche = \?$/, (m) => [m[1] * m[2] + (2 * m[1] + 2 * m[2]) * m[3], 'cm²']],
    [/^Würfel mit der Kante (\d+) cm\. {2}Oberfläche = \?$/, (m) => [6 * m[1] ** 2, 'cm²']],
    [/^Würfel mit der Oberfläche (\d+) cm²\. {2}Kante = \?$/, (m) => [Math.sqrt(m[1] / 6), 'cm']],
    [/^Prisma: Grundfläche (\d+) cm², Umfang (\d+) cm, Höhe (\d+) cm\. {2}Oberfläche = \?$/, (m) => [m[2] * m[3] + 2 * m[1], 'cm²']],
    [/^Zylinder: Radius (\d+) cm, Höhe (\d+) cm\. {2}Oberfläche = \? · π cm²$/, (m) => 2 * m[1] * (+m[1] + +m[2])],
    [/^(Halb|Viertel)kreis: Radius (\d+) cm\. {2}Flächeninhalt = \? · π cm²$/, (m) => m[2] ** 2 / { Halb: 2, Viertel: 4 }[m[1]]],
    [/^Ein Winkel hat (\d+)°\. {2}Wie heißt er\?$/, (m) => ({ word: m[1] < 90 ? 'spitz' : +m[1] === 90 ? 'rechter Winkel' : m[1] < 180 ? 'stumpf' : +m[1] === 180 ? 'gestreckt' : 'überstumpf' })],
    [/^Dreieck mit den Seiten (\d+) cm, (\d+) cm und (\d+) cm\. {2}Es ist …$/, (m) => ({ word: ['', 'gleichseitig', 'gleichschenklig'][new Set(m.slice(1, 4)).size] })],
    [/^Dreieck mit den Winkeln (\d+)°, (\d+)°, (\d+)°\. {2}Es ist …$/, (m) => (sum(m.slice(1, 4).map(Number)) === 180 ? byAngles(m.slice(1, 4)) : undefined)],
    [/^Dreieck: Zwei Winkel haben (\d+)° und (\d+)°\. {2}Es ist …$/, (m) => byAngles([m[1], m[2], 180 - m[1] - m[2]])],
    [/^([A-ZF]\S+eck): alle Winkel innen zusammen = \?$/, (m) => [180 * CORNERS[m[1]] - 360, '°']],
    [/^Regelmäßiges (\S+eck): ein Winkel in der Mitte = \?$/, (m) => [360 / CORNERS[m[1]], '°']],
    [/^Regelmäßiges (\S+eck): ein Winkel innen = \?$/, (m) => [180 - 360 / CORNERS[m[1]], '°']],
    [/^Regelmäßiges (\S+eck): Seite (\d+) cm\. {2}Umfang = \?$/, (m) => [CORNERS[m[1]] * m[2], 'cm']],
    [/^Regelmäßiges (\d+)-Eck: Seite (\d+) cm, Abstand zur Mitte (\d+) cm\. {2}Fläche = \?$/, (m) => [(m[1] * m[2] * m[3]) / 2, 'cm²']],
    [/^Welcher Term passt\? {2}(.+)$/, (m) => ({ one: (choice) => [3, 7.5].every((x) => Math.abs(withX(plain(choice), x) - found(SAID, m[1], x)) < 1e-9) })],
    [/^Welche Gleichung\? {2}(.+)$/, (m) => ({ one: (choice) => withX(plain(choice), found(LOOKED_FOR, m[1])) })],
    [/^(.+)\. {2}(?:Die Zahl|Die kleinste|Der jüngere|Der Stift|Breite|Schenkel|Weg) = \?$/, (m) => (LOOKED_FOR.some(([says]) => says.test(m[1])) ? [found(LOOKED_FOR, m[1]), / € je km/.test(m[1]) ? 'km' : / cm$/.test(m[1]) ? 'cm' : /€/.test(m[1]) ? '€' : /Jahre/.test(m[1]) ? 'Jahre' : ''] : undefined)],
    [/^(?:Von|In) (\d+) .*? (\d+)[- ].*Relative Häufigkeit = \?$/, (m) => [(100 * m[2]) / m[1], '%']],
    [/^An (\d+) von (\d+) Tagen .*Relative Häufigkeit = \?$/, (m) => [(100 * m[1]) / m[2], '%']],
    [/^Wer trifft besser\? {2}Rot: (\d+) von (\d+) Würfen {2}Blau: (\d+) von (\d+) Würfen$/, (m) => ({ word: m[1] * m[4] > m[3] * m[2] ? 'Rot' : m[1] * m[4] < m[3] * m[2] ? 'Blau' : 'beide gleich' })],
    [/^Ein Würfel fällt (\d+)-mal\. .*Sechs\?$/, (m) => m[1] / 6],
    [/^Eine Münze fällt (\d+)-mal\. .*Zahl\?$/, (m) => m[1] / 2],
    [/^Glücksrad, (\d) gleiche Felder, (\d+)-mal gedreht\. .*Rot\?$/, (m) => m[2] / m[1]],
    [/^Von (\d+) .*? (\d+)\D*\. {2}Bei (\d+) etwa \?$/, (m) => (m[2] * m[3]) / m[1]],
    [/^Welche Würfelreihe kommt/, () => [1000, 'Würfe']],
    [/^Welche Reihe von Münzwürfen/, () => [3, 'Würfe']],
    [/^(Die Münze zeigt \S+mal|Zweimal kam|Zehnmal kam|Du würfelst sechsmal)/, (m) => ({ word: /Münze/.test(m[1]) ? 'beides gleich' : /kam/.test(m[1]) ? 'gleich oft' : 'eher nicht' })],
    [/^Proportional\? {2}x: ([\d, ]+) {2}y: ([\d, ]+)$/, (m) => ({ word: howTogether(...m.slice(1, 3).map((list) => list.split(', ').map(Number))) })],
    [/^Proportional\? {2}(\D+\d*\D*)$/, (m) => ({ word: Object.keys(TOGETHER).find((sort) => TOGETHER[sort].test(m[1])) })],
    [/^(Direkt|Indirekt) proportional: Zu (\d+) gehört (\d+)\. {2}Zu (\d+) gehört \?$/, (m) => (m[1] === 'Direkt' ? (m[3] * m[4]) / m[2] : (m[2] * m[3]) / m[4])],
    [/^(?:\d+ (?:Eier kochen|Kinder singen|Hemden trocknen|Drachen fliegen)|Ein Zug mit \d+).*? (\d+) (Minuten|Stunden)/, (m) => [+m[1], m[2]]],
    [/^Du bist (\d+), deine Schwester (\d+)\. Wie alt ist sie, wenn du (\d+) bist\?$/, (m) => [m[2] - m[1] + +m[3], 'Jahre']],
    [/^Taxi: (\d+) € Grundgebühr, dazu (\d+) € für jeden Kilometer\. {2}(\d+) km = \?$/, (m) => [+m[1] + m[2] * m[3], '€']],
    [/^Netto (\d+) €, dazu (\d+) % Steuer\. {2}Brutto = \?$/, (m) => [(m[1] * (100 + +m[2])) / 100, '€']],
    [/^Mit (\d+) % Steuer kostet es (\d+) €\. {2}Ohne Steuer = \?$/, (m) => [(m[2] * 100) / (100 + +m[1]), '€']],
    [/^Rechnung über (\d+) €, (\d+) % Skonto\. {2}Du zahlst = \?$/, (m) => [(m[1] * (100 - m[2])) / 100, '€']],
    [/^Ein Preis (steigt|fällt) um (\d+) %\. {2}Neuer Preis = alter Preis · \?$/, (m) => 1 + (m[1] === 'steigt' ? 1 : -1) * m[2] / 100],
    [/^Nach (\d+) % Rabatt kostet es (\d+) €\. {2}Vorher = \?$/, (m) => [(m[2] * 100) / (100 - m[1]), '€']],
    [/^(\d+) ‰ von (\d+) € = \? €$/, (m) => (m[1] * m[2]) / 1000],
    [/^(\d+) €: erst (\d+) % teurer, dann (\d+) % billiger\. {2}Jetzt = \?$/, (m) => [(m[1] * (100 + +m[2]) * (100 - m[3])) / 10_000, '€']],
    [/^(\d+) € zu (\d+) %\. {2}Zinsen in einem Jahr = \?$/, (m) => [(m[1] * m[2]) / 100, '€']],
    [/^(\d+) € bringen (\d+) € Zinsen im Jahr\. {2}Zinssatz = \?$/, (m) => [(m[2] * 100) / m[1], '%']],
    [/^Bei (\d+) % gibt es (\d+) € Zinsen im Jahr\. {2}Gespart = \?$/, (m) => [(m[2] * 100) / m[1], '€']],
    [/^(\d+) € zu (\d+) %\. {2}Zinsen in (\d+) Monaten = \?$/, (m) => [(m[1] * m[2] * m[3]) / 1200, '€']],
    [/^(\d+) € zu (\d+) %\. {2}Zinsen in (\d+) Tagen = \?$/, (m) => [(m[1] * m[2] * m[3]) / 36_000, '€']],
    [/^(\d+) € zu (\d+) %, die Zinsen bleiben liegen\. {2}Nach 2 Jahren = \?$/, (m) => [(m[1] * (100 + +m[2]) ** 2) / 10_000, '€']],
    [/^([\d.]+) · 10([²³⁴⁵⁶⁷]) = \?$/, (m) => Math.round(m[1] * 10 ** raised(m[2]))],
    [/^(\d+) = ([\d.]+) · 10 hoch \?$/, (m) => Math.round(Math.log10(m[1] / m[2]))],
    [/^(0\.0*\d) = (\d) · 10 hoch \?$/, (m) => Math.round(Math.log10(m[1] / m[2]))],
    [/^10([²³⁴⁵⁶⁷]) · 10([²³⁴⁵⁶⁷]) = 10 hoch \?$/, (m) => raised(m[1]) + raised(m[2])],
    [/^1 (Kilo|Mega|Giga|Tera|Milli|Mikro|Nano)(\w+) = 10 hoch \? (\w+)$/, (m) => (m[2] === m[3].toLowerCase() ? { Kilo: 3, Mega: 6, Giga: 9, Tera: 12, Milli: -3, Mikro: -6, Nano: -9 }[m[1]] : undefined)],
    [/^√(\d+) = \? · √(\d+)$/, (m) => Math.round(Math.sqrt(m[1] / m[2]) * 1e9) / 1e9],
    [/^√(\d+) ([·:]) √(\d+)$/, (m) => Math.round(Math.sqrt(m[2] === '·' ? m[1] * m[3] : m[1] / m[3]) * 1e9) / 1e9],
    [/^(\d+) · √(\d+) \+ (\d+) · √\2 = \? · √\2$/, (m) => +m[1] + +m[3]],
    [/^Becken: (\d+) m lang, (\d+) m breit, (\d+) m³ Wasser\. {2}Tiefe = \?$/, (m) => [m[3] / m[1] / m[2], 'm']],
    [/^(\d+) von (\d+) [A-Z][a-zä]+ [a-z ]+\. Wie viel Prozent sind das\?$/, (m) => [(100 * m[1]) / m[2], '%']],
    [/^Wie groß ist der Mittelwert von ([\d, u]+nd \d+)\?$/, (m) => sum(all(m[1])) / all(m[1]).length],
    [/^Wie groß ist der Median von ([\d, u]+nd \d+)\?$/, (m) => middle(all(m[1]))],
    [/^Wie groß ist der Modalwert von ([\d, u]+nd \d+)\?$/, (m) => { const row = all(m[1]), times = (one) => row.filter((each) => each === one).length; return row.reduce((best, one) => (times(one) > times(best) ? one : best)); }],
    [/^Wie groß ist die Spannweite von ([\d, u]+nd \d+)\?$/, (m) => Math.max(...all(m[1])) - Math.min(...all(m[1]))],
    [/^Dreieck: Zwei Winkel haben (\d+)° und (\d+)°\. {2}Der dritte = \?$/, (m) => [180 - m[1] - m[2], '°']],
    [/^Viereck: Drei Winkel haben (\d+)°, (\d+)° und (\d+)°\. {2}Der vierte = \?$/, (m) => [360 - m[1] - m[2] - m[3], '°']],
    [/^Gleichschenkliges Dreieck: oben (\d+)°\. {2}Ein Winkel unten = \?$/, (m) => [90 - m[1] / 2, '°']],
    [/^Zwei Geraden kreuzen sich\. Ein Winkel hat (\d+)°\. {2}Nebenwinkel = \?$/, (m) => [180 - m[1], '°']],
    [/^Eine Gerade kreuzt zwei Parallelen\. Winkel: (\d+)°\. {2}(?:Stufen|Wechsel|Scheitel)winkel = \?$/, (m) => [+m[1], '°']],
    [/^Thaleskreis über AB, C liegt darauf\. Bei A: (\d+)°\. {2}Bei B = \?$/, (m) => [90 - m[1], '°']],
    [/^Kreis: Radius (\d+) cm\. {2}Umfang = \? · π cm$/, (m) => 2 * m[1]],
    [/^Kreis: Radius (\d+) cm\. {2}Flächeninhalt = \? · π cm²$/, (m) => m[1] ** 2],
    [/^Kreis: Durchmesser (\d+) cm\. {2}Flächeninhalt = \? · π cm²$/, (m) => (m[1] / 2) ** 2],
    [/^Zylinder: Radius (\d+) cm, Höhe (\d+) cm\. {2}Volumen = \? · π cm³$/, (m) => m[1] ** 2 * m[2]],
    [/^x \+ y = (\d+) und x - y = (\d+); {2}x(?: = \?)?$/, (m) => (+m[1] + +m[2]) / 2],
    [/^(\d+) \D+ (?:kosten|wiegen|sind|fassen) (\d+) (€|kg|m|l)(?: lang| Saft)?\. (?:Was|Wie viel|Wie lang) \w+ (\d+)(?: \S+)?\?$/, (m) => [once(m[1], m[2], m[4]), m[3]]],
    [/^Für (\d+) Kuchen braucht man (\d+) g Mehl\. Wie viel für (\d+)\?$/, (m) => [once(m[1], m[2], m[3]), 'g']],
    [/^In (\d+) (?:Stunden|Minuten|Tagen) (?:fährt ein Zug|fliegt ein Drache|laufen|liest du) (\d+) (km|l|Seiten)(?: ins Becken)?\. Wie (?:weit|viele?) in (\d+)(?: Tagen)?\?$/, (m) => [once(m[1], m[2], m[4]), m[3]]],
    [/^(\d+) (?:Drachen|Pumpen|Bagger) .* in (\d+) (Tage|Stunde)n\. Und (\d+) (?:Drachen|Pumpen|Bagger)\?$/, (m) => [sharedOut(m[1], m[2], m[4]), m[3] === 'Tage' ? 'Tage' : 'Stunden']],
    [/^Das Futter reicht (\d+) Drachen (\d+) Tage\. Wie lange (\d+) Drachen\?$/, (m) => [sharedOut(m[1], m[2], m[3]), 'Tage']],
    [/^(\d+) % sind (\d+) (€|kg|m|l)\. Wie viel sind 100 %\?$/, (m) => [(m[2] / m[1]) * 100, m[3]]],
    [/^Eine? [A-Z][a-z]+ kostet (\d+) €\. Es gibt (\d+) % Rabatt\. {2}Neuer Preis = \?$/, (m) => [m[1] * (1 - m[2] / 100), '€']],
    [/^Du sparst (\d+) € und bekommst (\d+) % Zins\. {2}Nach einem Jahr = \?$/, (m) => [m[1] * (1 + m[2] / 100), '€']],
    [/^Von (\d+) € sind (\d+) € ausgegeben\. {2}Anteil = \?$/, (m) => [(m[2] / m[1]) * 100, '%']],
    [/^\((\d+)\/(\d+)\)([²³]) = \?$/, (m) => (m[1] / m[2]) ** raised(m[3])],
    [/^(\d+)⁻([¹²³⁴]) = \?$/, (m) => 1 / m[1] ** raised(m[2])],
    [/^([-+·() \dx]*x[-+·() \dx]*) = \?$/, (m) => ({ term: termAt(m[1]) })],
    [/^f\(x\) = (\d+)x - (\d+); {2}Nullstelle x(?: = \?)?$/, (m) => m[2] / m[1]],
    [/^y = (\d+)x \+ (\d+) und y = (\d*)x \+ (\d+); {2}Schnittpunkt bei x(?: = \?)?$/, (m) => (m[4] - m[2]) / (m[1] - (m[3] || 1))],
    [/^Vergrößert: (\d+) cm werden (\d+) cm\. Wie lang werden (\d+) cm\?$/, (m) => [(m[2] / m[1]) * m[3], 'cm']],
    [/^Ein Stab von (\d+) m wirft (\d+) m Schatten, ein Turm (\d+) m\. {2}Höhe = \?$/, (m) => [(m[1] / m[2]) * m[3], 'm']],
    [/^Alle Seiten werden (\d+)-mal so lang\. Wie groß wird die Fläche\?$/, (m) => [m[1] ** 2, '-mal so groß']],
    [/^Alle Kanten werden (\d+)-mal so lang\. Wie groß wird das Volumen\?$/, (m) => [m[1] ** 3, '-mal so groß']],
    [/^f\(x\) = \((\d)x ([-+]) (\d+)\)([²³]); {2}f′\((\d)\)(?: = \?)?$/, (m) => { const at = (x) => (m[1] * x + (m[2] === '-' ? -1 : 1) * m[3]) ** raised(m[4]), x = +m[5]; return Math.round((at(x + 1e-5) - at(x - 1e-5)) / 2e-5 * 100) / 100; }],
    [/^f\(x\) = (\d+) · e([²³⁴⁵])ˣ; {2}f′\(0\)(?: = \?)?$/, (m) => m[1] * raised(m[2])],
    [/^f\(x\) = \((\d)x \+ (\d)\) · eˣ; {2}f′\(0\)(?: = \?)?$/, (m) => +m[1] + +m[2]],
    [/^f\(x\) = (\d+)x([²³⁴]?)(?: \+ (\d))?; {2}Stammfunktion F\(x\) = \?$/, (m) => ({ rises: (x) => m[1] * x ** raised(m[2] || '¹') + Number(m[3] ?? 0) })],
    [/^ln (\d) \+ ln (\d) = ln \?$/, (m) => m[1] * m[2]],
    [/^ln (\d+) - ln (\d) = ln \?$/, (m) => m[1] / m[2]],
    [/^(\d) · ln (\d) = ln \?$/, (m) => m[2] ** m[1]],
    [/^ln e([⁰-⁹²³])(?: = \?)?$/, (m) => raised(m[1])],
    [/^eˣ = e([⁰-⁹²³]) · e([⁰-⁹²³]); {2}x(?: = \?)?$/, (m) => raised(m[1]) + raised(m[2])],
    [/^(2?)x²(?: ([-+]) (\d+))? = (\d+); {2}x > 0; {2}x$/, (m) => Array.from({ length: 40 }, (_, i) => i + 1).find((x) => (m[1] || 1) * x * x + (m[2] === '-' ? -1 : 1) * (m[3] ?? 0) === +m[4])],
    [/^((?:\d+ · )*\d+) = (\d+) hoch \?$/, (m) => { const value = m[1].split(' · ').reduce((product, one) => product * one, 1); return [1, 2, 3, 4, 5, 6, 7].find((high) => m[2] ** high === value); }],
    [/^(\d+) hoch ([½⅓¼⅕⅔¾]) = \?$/, (m) => { const [top, bottom] = { '½': [1, 2], '⅓': [1, 3], '¼': [1, 4], '⅕': [1, 5], '⅔': [2, 3], '¾': [3, 4] }[m[2]]; return (one) => one > 0 && one ** bottom === m[1] ** top; }],
    [/^(sin|cos) α = (-?0\.5); {2}(\d+)° < α < (\d+)°; {2}α in Grad$/, (m) => { const there = Array.from({ length: 360 }, (_, i) => i).filter((one) => one > m[3] && one < m[4] && Math.abs(Math[m[1]]((one * Math.PI) / 180) - m[2]) < 1e-9); assert.equal(there.length, 1); return there[0]; }],
    [/^tan (\d+)° = \?$/, (m) => Math.round(Math.tan((m[1] * Math.PI) / 180) * 1e6) / 1e6],
    [/^Du ziehst (\d) von (\d+) Karten auf einmal: Wie viele Möglichkeiten\?$/, (m) => handsOf(m[2], +m[1])],
    [/^Rechteck: (\d+) cm breit, (\d+) cm hoch\. Wie viele cm misst die Diagonale\?$/, (m) => Math.hypot(m[1], m[2])],
    [/^Eine Leiter lehnt (\d+) m hoch, unten (\d+) m von der Wand weg\. Länge in m\?$/, (m) => Math.hypot(m[1], m[2])],
    [/^Ein Papierdrachen an (\d+) m Schnur, (\d+) m weit weg: Wie viele m hoch\?$/, (m) => Math.sqrt(m[1] ** 2 - m[2] ** 2)],
    [/^Rechtwinkliges Dreieck: a² = (\d+), b² = (\d+); {2}c²$/, (m) => +m[1] + +m[2]],
    [/^Rechtwinkliges Dreieck: c² = (\d+), a² = (\d+); {2}b²$/, (m) => m[1] - m[2]],
    [/^Seiten: (\d+) cm, (\d+) cm, (\d+) cm\. {2}Das Dreieck ist …$/, (m) => { const [a, b, c] = m.slice(1).map(Number), angle = Math.round((Math.acos((a * a + b * b - c * c) / (2 * a * b)) * 180e6) / Math.PI) / 1e6; return { word: angle < 90 ? 'spitzwinklig' : angle > 90 ? 'stumpfwinklig' : 'rechtwinklig' }; }],
    [/^Zwischen welchen Zahlen liegt √(\d+)\?$/, (m) => ({ word: `${Math.floor(Math.sqrt(m[1]))} und ${Math.ceil(Math.sqrt(m[1]))}` })],
    [/^Was ist mehr: (\d+)([²³⁴⁵⁶]) oder (\d+)([²³⁴⁵⁶])\?$/, (m) => { const [one, other] = [m[1] ** raised(m[2]), m[3] ** raised(m[4])]; return { word: one === other ? 'beides gleich' : one > other ? m[1] + m[2] : m[3] + m[4] }; }],
    [/^(\d+)\/(\d+) = \?\/(\d+)$/, (m) => (m[1] * m[3]) / m[2]],
    [/^(\d+)\/(\d+) = (\d+)\/\?$/, (m) => (m[2] * m[3]) / m[1]],
    [/^Binomialkoeffizient: (\d+) über (\d+)(?: = \?)?$/, (m) => { let row = [1]; for (let n = 0; n < m[1]; n++) row = [1, ...row.slice(1).map((one, i) => one + row[i]), 1]; return row[m[2]]; }],
    [/^Binomialverteilt mit n = (\d+), p = (0\.\d+); {2}(Varianz|Standardabweichung)(?: = \?)?$/, (m) => { const all = m[1] * m[2] * (1 - m[2]); return Math.round((m[3] === 'Varianz' ? all : Math.sqrt(all)) * 1e6) / 1e6; }],
    [/^A(\([-\d|]+\)), B(\([-\d|]+\))\. {2}(Vektor von A nach B|Mitte zwischen A und B) = \?$/, (m) => { const [a, b] = [m[1], m[2]].map(numbersIn); const right = `(${a.map((one, n) => (m[3][0] === 'V' ? b[n] - one : (one + b[n]) / 2)).join('|')})`; return { one: (choice) => plain(choice) === right }; }],
    [/^Parallelogramm ABCD: A(\([-\d|]+\)), B(\([-\d|]+\)), C(\([-\d|]+\))\. {2}D = \?$/, (m) => { const [a, b, c] = m.slice(1).map(numbersIn); const right = `(${c.map((one, n) => one - (b[n] - a[n])).join('|')})`; return { one: (choice) => plain(choice) === right }; }],
    [/^((?=.*\/[(x])[\dx²/()+\-: ]+) = (\?(?: · x|\/[\dx+ ()]+)?)$/, (m) => { const at = (term, x, value) => Function('x', 'u', `return ${term.replaceAll('·', '*').replaceAll(':', '/').replaceAll('?', 'u').replace(/(\d)x/g, '$1*x').replaceAll('x²', '(x*x)')}`)(x, value), found = [3, 7.5].map((x) => { const none = at(m[2], x, 0); return Math.round(((at(m[1], x) - none) / (at(m[2], x, 1) - none)) * 1e6) / 1e6; }); return found[0] === found[1] ? found[0] : undefined; }],
    [/^Nach (\d+) (?:h|min|s) (\d+) (?:km|Liter|m), nach (\d+) (?:h|min|s) (\d+) (?:km|Liter|m)\. {2}Im Mittel je (?:Stunde|Minute|Sekunde)\?$/, (m) => (m[4] - m[2]) / (m[3] - m[1])],
    [/^f\(x\) = (\d?)x²\. Von (\d) bis \2 \+ h im Mittel: (\d+) \+ \1h\. {2}f′\(\2\)(?: = \?)?$/, (m) => { const f = (x) => (m[1] || 1) * x * x, rate = (h) => (f(+m[2] + h) - f(+m[2])) / h; assert.ok(Math.abs(rate(1) - m[3] - (m[1] || 1)) < 1e-9); return Math.round(rate(1e-7) * 1e4) / 1e4; }],
    [/^f\(x\) = (\d?)x²(?: \+ (\d))?; {2}mittlere Änderungsrate von x = (\d+) bis x = (\d+)(?: = \?)?$/, (m) => { const f = (x) => (m[1] || 1) * x * x + +(m[2] ?? 0); return (f(+m[4]) - f(+m[3])) / (m[4] - m[3]); }],
    [/^g: X = (\([-\d|]+\)) \+ r · (\([-\d|]+\))\. {2}Punkt bei r = (\d)\?$/, (m) => { const [a, u] = [m[1], m[2]].map(numbersIn), right = `(${a.map((one, n) => one + m[3] * u[n]).join('|')})`; return { one: (choice) => plain(choice) === right }; }],
    [/^g: X = (\([-\d|]+\)) \+ r · (\([-\d|]+\))\. {2}(\([-\d|]+\)) liegt auf g\. r(?: = \?)?$/, (m) => { const [a, u, p] = m.slice(1).map(numbersIn), all = a.map((one, n) => (p[n] - one) / u[n]); assert.ok(all.every((one) => one === all[0]), m[0]); return all[0]; }],
    [/^g: X = (\([-\d|]+\)) \+ r · (\([-\d|]+\)) trifft x₁ \+ x₂ \+ x₃ = (-?\d+)\. {2}r(?: = \?)?$/, (m) => { const [a, u] = [m[1], m[2]].map(numbersIn); return (m[3] - sum(a)) / sum(u); }],
    [/^Richtungen (\([-\d|]+\)), (\([-\d|]+\)), (P auf beiden|kein Schnittpunkt)\. {2}Wie liegen sie\?$/, (m) => { const [u, v] = [m[1], m[2]].map(numbersIn), same = [0, 1, 2].every((n) => u[n] * v[(n + 1) % 3] === u[(n + 1) % 3] * v[n]), meet = m[3][0] === 'P'; return { word: same ? (meet ? 'identisch' : 'echt parallel') : meet ? 'schneiden sich' : 'windschief' }; }],
    [/^Länge des Vektors \((-?\d+)\|(-?\d+)\|(-?\d+)\)(?: = \?)?$/, (m) => Math.sqrt(m[1] ** 2 + m[2] ** 2 + m[3] ** 2)],
    [/^Ebene: (\d?)x₁ [-+] (\d?)x₂ \+ (\d?)x₃ = (\d+)\. {2}Abstand vom Ursprung(?: = \?)?$/, (m) => m[4] / Math.sqrt((m[1] || 1) ** 2 + (m[2] || 1) ** 2 + (m[3] || 1) ** 2)],
    [/^Normalverteilt: μ = (\d+), σ = (\d)\. {2}Rund (68|95|99\.7) ?% liegen von (\d+) bis \?$/, (m) => { assert.equal((m[1] - m[4]) / m[2], { 68: 1, 95: 2, 99.7: 3 }[m[3]]); return 2 * m[1] - m[4]; }],
    [/^Ein Schloss hat (\d) Räder mit je (\d+) Zeichen\. {2}Einstellungen(?: = \?)?$/, (m) => m[2] ** m[1]],
    [/^(\d+) Drachen, jeder spielt einmal gegen jeden\. {2}Spiele(?: = \?)?$/, (m) => { let games = 0; for (let a = 0; a < +m[1]; a++) for (let b = 0; b < a; b++) games++; return games; }],
    [/^(Zwei|Drei)stellige Zahlen aus den Ziffern 1 bis (\d), keine doppelt\. {2}Anzahl(?: = \?)?$/, (m) => { let found = 0; for (let n = m[1] === 'Zwei' ? 10 : 100; n < (m[1] === 'Zwei' ? 100 : 1000); n++) { const d = [...String(n)]; if (new Set(d).size === d.length && d.every((one) => one >= '1' && one <= m[2])) found++; } return found; }],
    [/^(\d+) Drachen fliegen ein Rennen\. Platz 1 bis (\d): {2}Möglichkeiten(?: = \?)?$/, (m) => (m[2] === '2' ? m[1] * (m[1] - 1) : m[1] * (m[1] - 1) * (m[1] - 2))],
    [/^Kreisdiagramm: Ein Teil ist (\d+) % groß\. Wie viel Grad hat er\?$/, (m) => (360 * m[1]) / 100],
    [/^Kreisdiagramm: Ein Teil hat (\d+)°\. Wie viel Prozent sind das\?$/, (m) => (m[1] * 100) / 360],
    [/^Säulendiagramm: 1 cm steht für (\d+) \S+\. Wie viele sind ([\d.]+) cm\?$/, (m) => m[1] * m[2]],
    [/^Säulendiagramm: 1 cm steht für (\d+) \S+\. Wie viele cm für (\d+)\?$/, (m) => m[2] / m[1]],
    [/^(\d+)\/x(?: \+ (\d+))? = (\d+); {2}x$/, (m) => m[1] / (m[3] - (m[2] ?? 0))],
    [/^(\d+)\/\(x \+ (\d+)\) = (\d+); {2}x$/, (m) => m[1] / m[3] - m[2]],
    [/^\(x \+ (\d+)\)\/x = (\d+); {2}x$/, (m) => m[1] / (m[2] - 1)],
    [/^\d+\/\(x - (\d+)\): Welche Zahl darf man für x nicht einsetzen\?$/, (m) => +m[1]],
    [/^Dreieck: a = (\d+) cm, sin α = ([\d.]+), sin β = ([\d.]+)\. {2}b in cm$/, (m) => Math.round((m[1] * m[3]) / m[2] * 1e6) / 1e6],
    [/^Dreieck: a = (\d+) cm, b = (\d+) cm, γ = (\d+)°\. {2}c in cm$/, (m) => Math.round(Math.sqrt(m[1] ** 2 + m[2] ** 2 - 2 * m[1] * m[2] * Math.cos((m[3] * Math.PI) / 180)) * 1e6) / 1e6],
    [/^Dreieck: a = (\d+) cm, b = (\d+) cm, c = (\d+) cm\. {2}γ = \?$/, (m) => [Math.round((Math.acos((m[1] ** 2 + m[2] ** 2 - m[3] ** 2) / (2 * m[1] * m[2])) * 180) / Math.PI), '°']],
    [/^Ein Anteil (?:fällt|steigt) von (\d+) % auf (\d+) %\. Um wie (viele Prozentpunkte|viel Prozent)\?$/, (m) => { const off = Math.abs(m[2] - m[1]); return m[3] === 'viel Prozent' ? (off / m[1]) * 100 : off; }],
    [/^Geordnet: ([\d, ]+)\. {2}(Quartilsabstand|Oberes Quartil|Unteres Quartil)(?: = \?)?$/, (m) => { const row = m[1].split(', ').map(Number); assert.deepEqual(row, [...row].sort((a, b) => a - b)); const low = row[Math.ceil(row.length * 0.25) - 1], high = row[Math.ceil(row.length * 0.75) - 1]; return { Q: high - low, O: high, U: low }[m[2][0]]; }],
    [/^Boxplot mit \d+, (\d+), \d+, (\d+), \d+\. Wie lang ist die Box\?$/, (m) => m[2] - m[1]],
    [/^Seiten (\d+) cm, (\d+) cm und (\d+) cm: Gibt es so ein Dreieck\?$/, (m) => { const [a, b, c] = m.slice(1).map(Number); return { word: a + b > c && a + c > b && b + c > a ? 'ja' : 'nein' }; }],
    [/^(\d+) Drachen: (\d+) \S+, (\d+) \S+, (\d+) beides\. {2}(Nur|Mindestens eines|Keines).*$/, (m) => { const [all, a, b, both] = m.slice(1, 5).map(Number), some = both + (a - both) + (b - both); assert.ok(both <= Math.min(a, b) && some <= all); return { N: a - both, M: some, K: all - some }[m[5][0]]; }],
    [/^Was gilt für x\? {2}(-?\d*)x(?: \+ (\d+))? ([<>]) (-?\d+)$/, (m) => ({ one: (choice) => { const [, sign, end] = plain(choice).match(/^x ([<>]) (-?\d+)$/), holds = (x, a, s, b) => (s === '<' ? a * x < b : a * x > b), steep = m[1] === '-' ? -1 : +(m[1] || 1); for (let x = -120; x <= 120; x += 0.5) if (holds(x, steep, m[3], m[4] - (m[2] ?? 0)) !== holds(x, 1, sign, +end)) return false; return true; } })],
    [/^y = x² - (\d+)x [-+] \d+; {2}x-Wert des Scheitels(?: = \?)?$/, (m) => m[1] / 2],
    [/^Wo liegt der Scheitel\? {2}y = \(x ([-+]) (\d)\)² ([-+]) (\d)$/, (m) => ({ one: (choice) => plain(choice) === `(${m[1] === '+' ? '-' : ''}${m[2]} | ${m[3] === '-' ? '-' : ''}${m[4]})` })],
    [/^f\(x\) = (\d) · sin\((\d?)x\)(?: \+ (\d))?; {2}größter Wert(?: = \?)?$/, (m) => Math.round(Math.max(...Array.from({ length: 721 }, (_, i) => m[1] * Math.sin((m[2] || 1) * i * Math.PI / 360) + +(m[3] ?? 0))) * 1e6) / 1e6],
    [/^f\(x\) = (\d) · sin\((\d?)x\)(?: \+ (\d))?; {2}kleinster Wert = \?$/, (m) => Math.round(Math.min(...Array.from({ length: 721 }, (_, i) => m[1] * Math.sin((m[2] || 1) * i * Math.PI / 360) + +(m[3] ?? 0))) * 1e6) / 1e6],
    [/^Radius (\d+) cm, Winkel (\d+)°\. {2}Bogen = \? · π cm$/, (m) => (2 * m[1] * m[2]) / 360],
    [/^(\d+) hoch -([½⅓¼⅕]) = \?$/, (m) => 1 / Math.round(m[1] ** (1 / { '½': 2, '⅓': 3, '¼': 4, '⅕': 5 }[m[2]]))],
    [/^f\(x\) = \d · sin\((\d?)x\); {2}Periode = \?$/, (m) => ({ pi: 2 / (m[1] || 1) })],
    [/^Wie ist der Graph symmetrisch\? {2}f\(x\) = (\d?)x([⁴⁵]) ([-+]) (\d)x([²³]) \+ (\d?)(x?)$/, (m) => { const f = (x) => (m[1] || 1) * x ** raised(m[2]) + (m[3] === '-' ? -1 : 1) * m[4] * x ** raised(m[5]) + (m[6] || 1) * (m[7] ? x : 1), all = (test) => [1, 2, 3].every(test); return { word: all((x) => f(-x) === f(x)) ? 'zur y-Achse' : all((x) => f(-x) === -f(x)) ? 'zum Ursprung' : 'weder noch' }; }],
    [/^f\(x\) = (\d?)x²(?: \+ (\d)x)?; {2}Steigung der Tangente bei x = (\d)(?: = \?)?$/, (m) => { const f = (x) => (m[1] || 1) * x * x + (m[2] ?? 0) * x; return (f(+m[3] + 1) - f(m[3] - 1)) / 2; }],
    [/^Die Tangente an f\(x\) = (\d?)x² ist parallel zu y = (\d+)x \+ \d\. {2}Dort ist x$/, (m) => { const f = (x) => (m[1] || 1) * x * x; return [1, 2, 3, 4, 5, 6, 7, 8, 9].find((x) => (f(x + 1) - f(x - 1)) / 2 === +m[2]); }],
    [/^Ein (\d+)-Eck: Wie viele Diagonalen\?$/, (m) => { let many = 0; for (let one = 0; one < m[1]; one++) for (let two = one + 2; two < m[1]; two++) if (two - one !== m[1] - 1) many++; return many; }],
    [/^(\d+) Drachen, (\d) fliegen zusammen los: Wie viele Gruppen sind möglich\?$/, (m) => handsOf(m[1], +m[2])],
    [/^(\d+) Münzwürfe, genau (\d)-mal Kopf: Wie viele Reihenfolgen\?$/, (m) => handsOf(m[1], +m[2])],
    [/^Tangente an f\(x\) = (\d?)x² bei x = (\d): {2}y = (\d+)x - \?$/, (m) => { const f = (x) => (m[1] || 1) * x * x, away = m[3] * m[2] - f(m[2]); assert.ok([1, 2, 3, 7].every((x) => x === +m[2] || f(x) > m[3] * x - away), 'the line touches the curve from below'); return away; }],
    [/^f\(x\) = (\d?)x³ - (\d+)x² \+ (\d?)(x?); {2}Wendestelle bei x(?: = \?)?$/, (m) => { const f = (x) => (m[1] || 1) * x ** 3 - m[2] * x * x + (m[3] || 1) * (m[4] ? x : 1), bend = (x) => f(x + 1) - 2 * f(x) + f(x - 1); return [1, 2, 3, 4, 5, 6].find((x) => bend(x) === 0 && bend(x - 1) < 0 && bend(x + 1) > 0); }],
    [/^P\(A\) = (\d+) %, P\(B\) = (\d+) %, unabhängig\. {2}P\(A ∩ B\) = \? %$/, (m) => (m[1] * m[2]) / 100],
    [/^Sind A und B unabhängig\? {2}P\(A\) = (\d+) %, P\(B\) = (\d+) %, P\(A ∩ B\) = (\d+) %$/, (m) => { const [a, b, both] = m.slice(1).map(Number); assert.ok(both <= Math.min(a, b) && both >= a + b - 100); return { word: a * b === both * 100 ? 'ja' : 'nein' }; }],
    [/^f\(x\) = \((\d)x \+ (\d)\) : \(x \+ (\d)\); {2}f′\(x\) = \? : \(x \+ \3\)²$/, (m) => { const f = (x) => (m[1] * x + +m[2]) / (x + +m[3]), h = 1e-4; return Math.round(((f(1 + h) - f(1 - h)) / (2 * h)) * (1 + +m[3]) ** 2 * 100) / 100; }],
    [/^\((\d)\|(\d)\|(\d)\) × \((\d)\|(\d)\|(\d)\); {2}(Fläche des Parallelogramms|dritte Koordinate)(?: = \?)?$/, (m) => { const [a, b, c, d, e, f] = m.slice(1, 7).map(Number), cross = [b * f - c * e, c * d - a * f, a * e - b * d]; assert.deepEqual([0, 1].map((at) => cross[0] * [a, d][at] + cross[1] * [b, e][at] + cross[2] * [c, f][at]), [0, 0]); return m[7][0] === 'F' ? Math.sqrt(cross.reduce((sum, one) => sum + one * one, 0)) : cross[2]; }],
    [/^Binomialverteilt: Erwartungswert (\d+), p = (0\.\d+); {2}Varianz(?: = \?)?$/, (m) => Math.round(m[1] * (1 - m[2]) * 1e6) / 1e6],
    [/^H₀ wird (ab|bis) (\d+) Treffern? abgelehnt\. Gezählt: (\d+)\. {2}Was gilt\?$/, (m) => ({ word: (m[1] === 'ab' ? +m[3] >= +m[2] : +m[3] <= +m[2]) ? 'H₀ ablehnen' : 'H₀ behalten' })],
    [/^α = (\d+) %, (\d+) Tests, H₀ stimmt immer\. {2}Fehler höchstens im Mittel(?: = \?)?$/, (m) => m[2] / (100 / m[1])],
    [/^Integral über f von (\d+) bis (\d+): (\d+), von (\d+) bis (\d+): (\d+)\. {2}Von (\d+) bis (\d+) = \?$/, (m) => { const [a, b, one, c, d, two, e, g] = m.slice(1).map(Number); if (b === c) { assert.deepEqual([e, g], [a, d]); return one + two; } assert.deepEqual([a, d, b], [c, e, g]); return one - two; }],
    [/^Integral über f von (\d+) bis (\d+): (\d+)\. {2}Integral über (?:(\d) · f|f \+ (\d))(?: = \?)?$/, (m) => { const wide = m[2] - m[1], level = m[3] / wide; return Math.round(wide * (m[4] ? m[4] * level : level + +m[5]) * 1e6) / 1e6; }],
    [/^Normalen zweier Ebenen: \((-?\d)\|(-?\d)\|(-?\d)\), \((-?\d)\|(-?\d)\|(-?\d)\)\. {2}Schnittwinkel = \?$/, (m) => { const [a, b, c, d, e, f] = m.slice(1).map(Number); return [Math.round((Math.acos(Math.abs(a * d + b * e + c * f) / Math.sqrt((a * a + b * b + c * c) * (d * d + e * e + f * f))) * 180) / Math.PI * 1e6) / 1e6, '°']; }],
    [/^Zwischen (\d+) und \d+ liegt \?$/, (m) => +m[1] + 1],
    [/^Die Zahl (nach|vor) (\d+)(?: = \?)?$/, (m) => +m[2] + (m[1] === 'nach' ? 1 : -1)],
    [/^Der (Zehner|Hunderter) (nach|vor) (\d+)(?: = \?)?$/, (m) => { const step = m[1] === 'Zehner' ? 10 : 100; assert.ok(m[3] % step); return Math[m[2] === 'nach' ? 'ceil' : 'floor'](m[3] / step) * step; }],
    [/^(\d+) sind \? Zehner$/, (m) => m[1] / 10],
    [/^(\d)(\d) hat \? (Zehner|Einer)$/, (m) => +m[m[3] === 'Zehner' ? 1 : 2]],
    [/^(?:\d (?:Tausender|Hunderter|Zehner|Einer)(?:, | und |(?: = \?)?$)){2,4}$/, ([said]) => [...said.matchAll(/(\d) (\S)/g)].reduce((all, [, one, place]) => all + one * { T: 1000, H: 100, Z: 10, E: 1 }[place], 0)],
    [/^Das Doppelte von (\d+)(?: = \?)?$/, (m) => 2 * m[1]],
    [/^Die Hälfte von (\d+)(?: = \?)?$/, (m) => m[1] / 2],
    [/^(?:Zähl weiter|Setze fort): {2}([\d, ]+), \?$/, (m) => { const [a, b, c, d] = m[1].split(', ').map(Number); assert.ok(b - a === c - b && c - b === d - c || b / a === c / b && c / b === d / c, m[0]); return b - a === c - b ? 2 * d - c : (d * d) / c; }],
    [/^Ich rechne meine Zahl ([-+·:]) (\d+) und bekomme (\d+)\. {2}Meine Zahl(?: = \?)?$/, (m) => ({ '+': m[3] - m[2], '-': +m[3] + +m[2], '·': m[3] / m[2], ':': m[3] * m[2] })[m[1]]],
    [/^Ich rechne meine Zahl · (\d), dann \+ (\d)\. Das gibt (\d+)\. {2}Meine Zahl(?: = \?)?$/, (m) => (m[3] - m[2]) / m[1]],
    [/^[A-ZÄÖÜ][a-zäöü ]+: (\d) \S+, (\d) \S+?(?:, (\d) \S+?)?\. {2}Möglichkeiten(?: = \?)?$/, (m) => m[1] * m[2] * (m[3] ?? 1)],
    [/^Rechteck: (\d) Reihen mit je (\d) Kästchen\. {2}Kästchen(?: = \?)?$/, (m) => m[1] * m[2]],
    [/^Rechteck: (\d+) Kästchen lang, (\d+) breit\. {2}Umfang(?: = \?)?$/, (m) => 2 * (+m[1] + +m[2])],
    [/^Rechteck: (\d+) Kästchen in (\d) Reihen\. {2}In jeder Reihe(?: = \?)?$/, (m) => m[1] / m[2]],
    [/^Was passt\? {2}(\d+) ([-+·]) (\d+) ___ (\d+)$/, (m) => { const value = { '+': +m[1] + +m[3], '-': m[1] - m[3], '·': m[1] * m[3] }[m[2]]; return { word: value === +m[4] ? '=' : value < m[4] ? '<' : '>' }; }],
    [/^Welche Zahl ist (un)?gerade\?$/, (m) => ({ one: (choice) => choice % 2 === (m[1] ? 1 : 0) })],
    [/^Im Beutel: (\d) (\S+)e und (\d) (?!\2)(\S+)e Kugeln\. {2}Was ziehst du eher\?$/, (m) => ({ word: m[1] === m[3] ? 'beides gleich' : m[1] > m[3] ? m[2] : m[4] })],
    [/^(.+)  Das ist …$/, (m) => ({ word: EVENTS.find(([what]) => what === m[1])[1] })],
    [/^Pyramide: Grundfläche (\d+) cm², Höhe (\d+) cm\. {2}Volumen = \?$/, (m) => [(m[1] * m[2]) / 3, 'cm³']],
    [/^Kegel: Radius (\d+) cm, Höhe (\d+) cm\. {2}Volumen = \? · π cm³$/, (m) => (m[1] ** 2 * m[2]) / 3],
    [/^Kugel: Radius (\d+) cm\. {2}Oberfläche = \? · π cm²$/, (m) => 4 * m[1] ** 2],
    [/^Kugel: Radius (\d+) cm\. {2}Volumen = \? · π cm³$/, (m) => (4 * m[1] ** 3) / 3],
    [/^Beutel: (\d+) (\S+)e, (\d+) (?!\2)\S+e\. Zwei (mit|ohne) Zurücklegen\. {2}P\(beide \2\) = \?$/, (m) => { const all = +m[1] + +m[3], gone = m[4] === 'mit' ? 0 : 1; return (m[1] / all) * ((m[1] - gone) / (all - gone)); }],
    [/^(\d+)° im Bogenmaß = \?$/, (m) => ({ pi: m[1] / 180 })],
    [/^(\d*)π(?:\/(\d))? in Grad = \?$/, (m) => [((m[1] || 1) / (m[2] ?? 1)) * 180, '°']],
    [/^f\(x\) = \(x ([+-]) (\d)\) · \(x ([+-]) (\d)\); {2}größte Nullstelle = \?$/, (m) => Math.max(m[1] === '+' ? -m[2] : +m[2], m[3] === '+' ? -m[4] : +m[4])],
    [/^f\(x\) = (?:x² - (\d+)x|-(\d+)x \+ x²); {2}größte Nullstelle(?: = \?)?$/, (m) => +(m[1] ?? m[2])],
    [/^f\(x\) = (?:x² \+ \d+x|\d+x \+ x²); {2}größte Nullstelle(?: = \?)?$/, () => 0],
    [/^f\(x\) = x([²³⁴]) · \(x - \d\)([²³⁴]); {2}Grad(?: = \?)?$/, (m) => raised(m[1]) + raised(m[2])],
    [/^f\(x\) = \(\d+x \+ \d\) : \((\d?)x - (\d+)\); {2}senkrechte Asymptote bei x(?: = \?)?$/, (m) => m[2] / (m[1] || 1)],
    [/^f\(x\) = \((\d+)x \+ \d\) : \((\d?)x - \d+\); {2}waagrechte Asymptote bei y(?: = \?)?$/, (m) => m[1] / (m[2] || 1)],
    [/^(\d+) von \d+ Drachen [a-z]+, (\d+) davon [a-zü]+\. {2}P\([A-Z][a-zä]+ ist [a-zü]+\) = \?$/, (m) => m[2] / m[1]],
    [/^f\(x\) = (-?)(\d?)x² [-+] (\d+)x \+ \d; {2}(Tief|Hoch)punkt bei x(?: = \?)?$/, (m) => { assert.equal(m[4], m[1] ? 'Hoch' : 'Tief'); return m[3] / (2 * (m[2] || 1)); }],
    [/^y = (\d+)x und x \+ y = (\d+); {2}x(?: = \?)?$/, (m) => m[2] / (1 + +m[1])],
];

const fromBits = (text) => [...String(text)].reduce((all, bit) => 2 * all + +bit, 0);
const IN_BITS = Array.from({ length: 11112 }, (_, n) => n).filter((one) => /^[01]+$/.test(one));
const PLACES_DRAWN = 14;
/** 5/12 divided on paper, place after place: "0.41666666666666" */
const longhand = (top, bottom) => { let rest = +top, text = '0.'; for (let n = 0; n < PLACES_DRAWN; n++) { rest *= 10; text += Math.floor(rest / bottom); rest %= bottom; } return text; };
/** "0.41666…" goes on with the shortest row of digits that stands there at least twice at its end; without the dots it is over. */
const endless = (choice) => {
    const text = plain(choice).replace('…', '');
    if (!choice.includes('…')) return text;
    const digits = text.slice(2), many = [1, 2, 3].find((one) => digits.length >= 2 * one && digits.slice(-one) === digits.slice(-2 * one, -one)), again = digits.slice(-many);
    return `0.${(digits + again.repeat(PLACES_DRAWN)).slice(0, PLACES_DRAWN)}`;
};
/** y = -0.5x + 3 -> -0.5 */
const steepness = (line) => { const [, by] = /^y = (-?[\d.]*)x/.exec(plain(line)); return /\d/.test(by) ? +by : by === '-' ? -1 : 1; };
const under = (m) => { const at = m.length - 5, [a, b, c] = [m[at] || 1, (m[at + 1] === '-' ? -1 : 1) * (m[at + 2] || 1), (m[at + 3] === '-' ? -1 : 1) * m[at + 4]]; return b * b - 4 * a * c; };

function rightOf(question) {
    const known = [...QUADRILATERALS, ...CHARTS, ...CONGRUENT, ...TRIANGLE_RULES, ...SIGNIFICANCE].find(({ text }) => text === question);
    if (known) return { word: known.forms[0] };
    const text = plain(question);
    for (const [pattern, work] of WAYS) { const found = pattern.exec(text); if (found) return work(found); }
    return undefined;
}

export const isMiddle = (task) => isLinked(task) || rightOf(task.question) !== undefined;
export function assertMiddle(task) {
    if (isLinked(task)) return assertLinked(task);
    const right = rightOf(task.question), said = `${task.question} -> ${task.answer} of ${task.choices ?? 'any number'}`;
    if (task.input === 'number') return assert.equal(Number(task.answer), right, said);
    if (right.word) return assert.equal(task.answer, right.word, said);
    if (right.one) return assert.deepEqual(task.choices.filter(right.one), [task.answer], said);
    if (right.rises) return assert.deepEqual(task.choices.filter((choice) => { const at = (x) => choice.split(' + ').reduce((all, part) => { const [, by, letter, high] = /^(\d*)(x?)([²³⁴⁵]?)$/.exec(part); return all + (by || 1) * (letter ? x ** raised(high || '¹') : 1); }, 0); return [1, 2, 3].every((x) => Math.abs((at(x + 1e-4) - at(x - 1e-4)) / 2e-4 - right.rises(x)) < 1e-3); }), [task.answer], said);
    if (right.pi) return assert.deepEqual(task.choices.filter((choice) => { const [, top, bottom] = /^(\d*)π(?:\/(\d))?$/.exec(choice); return Math.abs((top || 1) / (bottom ?? 1) - right.pi) < 1e-9; }), [task.answer], said);
    if (right.term) return assert.deepEqual(task.choices.filter((choice) => termAt(plain(choice)) === right.term), [task.answer], said);
    const [value, unit] = Array.isArray(right) ? right : [right, ''], fits = typeof value === 'function' ? value : (one) => Math.abs(one - value) < 1e-9;
    const parts = task.choices.map((choice) => /^(-?\d+(?:\.\d+|\/\d+)?) ?(\D*)$/.exec(plain(choice)));
    const worth = (text) => { const [top, bottom = 1] = text.split('/').map(Number); return top / bottom; };
    assert.ok(parts.every((part) => part?.[2] === unit), said);
    assert.deepEqual(task.choices.filter((_, i) => fits(worth(parts[i][1]))), [task.answer], said);
}

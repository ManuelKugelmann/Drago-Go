// What is reckoned while something is built in a valley (data/works.js): short stories whose answer is one number, by grade. Rules: src/tasks/workSums.js.
// from: the first grade of a row; the row with the highest one that a child has reached is asked. draw: ranges [least, most, step], or lists of what belongs together; text, right, how: out of the drawn numbers;
// fits: only such numbers; chapter: of data/topics.js, only asked when that is open for the child.
import { LADDERS, RIGHT_ANGLED, range } from './workRanges.js';
import { UPPER_SUMS } from './workSumsUpper.js';
import { WAY_SUMS } from './workSumsWays.js';
import { STONE_SUMS } from './workSumsStone.js';
import { WIND_SUMS } from './workSumsWind.js';

const LOWER_SUMS = {
    ladder: [
        { from: 1, chapter: 'math:minus', draw: { a: range(8, 19), b: range(2, 7) }, text: ({ a, b }) => `Die Leiter hat ${a} Sprossen. ${b} sind schon fest. Wie viele fehlen noch?`, right: ({ a, b }) => a - b, how: ({ a, b }) => `${a} − ${b}` },
        { from: 1, chapter: 'math:plus', draw: { a: range(3, 9), b: range(3, 9) }, text: ({ a, b }) => `Links liegen ${a} Sprossen, rechts liegen ${b}. Wie viele sind das zusammen?`, right: ({ a, b }) => a + b, how: ({ a, b }) => `${a} + ${b}` },
        { from: 2, chapter: 'math:times', draw: { a: range(5, 10), b: [2, 4, 5] }, text: ({ a, b }) => `${a} Sprossen brauchen je ${b} Nägel. Wie viele Nägel sind das?`, right: ({ a, b }) => a * b, how: ({ a, b }) => `${a} · ${b}` },
        { from: 2, draw: { a: range(31, 95), b: range(4, 28) }, text: ({ a, b }) => `Wir haben ${a} Nägel. ${b} davon sind krumm. Wie viele sind gerade?`, right: ({ a, b }) => a - b, how: ({ a, b }) => `${a} − ${b}` },
        { from: 3, chapter: 'math:times', draw: { a: range(6, 9), b: range(30, 60, 10) }, text: ({ a, b }) => `${a} Sprossen sind je ${b} cm lang. Wie viele cm Holz sind das?`, right: ({ a, b }) => a * b, how: ({ a, b }) => `${a} · ${b}` },
        { from: 3, chapter: 'math:divide', draw: { a: range(120, 360, 30), b: [30, 40, 60] }, fits: ({ a, b }) => a % b === 0, text: ({ a, b }) => `Die Leiter wird ${a} cm hoch. Alle ${b} cm kommt eine Sprosse, auch ganz oben. Wie viele Sprossen sind das?`, right: ({ a, b }) => a / b, how: ({ a, b }) => `${a} : ${b}` },
        { from: 5, draw: { a: range(320, 580, 20), b: range(45, 195, 10) }, text: ({ a, b }) => `Ein Balken ist ${a} cm lang. Wir sägen zweimal ${b} cm ab. Wie viele cm bleiben übrig?`, fits: ({ a, b }) => a - 2 * b > 50, right: ({ a, b }) => a - 2 * b, how: ({ a, b }) => `${a} − 2 · ${b}` },
        { from: 5, draw: { a: range(9, 15), b: range(35, 55, 5) }, text: ({ a, b }) => `${a} Sprossen sind je ${b} cm lang. Die zwei Balken sind je 300 cm lang. Wie viele cm Holz sind das zusammen?`, right: ({ a, b }) => a * b + 600, how: ({ a, b }) => `${a} · ${b} + 600` },
        { from: 6, chapter: 'math:decimalSums', draw: { a: range(3.2, 5.8, 0.2), b: range(0.35, 1.95, 0.1) }, text: ({ a, b }, say) => `Ein Balken ist ${say(a)} m lang. Wir sägen ${say(b)} m ab. Wie viele Meter bleiben übrig?`, right: ({ a, b }) => a - b, how: ({ a, b }, say) => `${say(a)} − ${say(b)}` },
        { from: 6, chapter: 'math:decimalTimes', draw: { a: range(6, 12), b: range(0.35, 0.65, 0.05) }, text: ({ a, b }, say) => `${a} Sprossen sind je ${say(b)} m lang. Wie viele Meter Holz sind das?`, right: ({ a, b }) => a * b, how: ({ a, b }, say) => `${a} · ${say(b)}` },
        { from: 7, chapter: 'math:percent', draw: { a: range(40, 240, 20), b: [5, 10, 15, 20, 25, 30, 40] }, text: ({ a, b }) => `Von ${a} Nägeln sind ${b}\u00a0% rostig. Wie viele Nägel sind das?`, fits: ({ a, b }) => (a * b) % 100 === 0, right: ({ a, b }) => (a * b) / 100, how: ({ a, b }) => `${a} : 100 · ${b}` },
        { from: 7, draw: { a: range(8, 18, 2), b: [20, 25, 50] }, text: ({ a, b }) => `Im Plan ist die Leiter ${a} cm lang. Der Maßstab ist 1 : ${b}. Wie viele Meter ist sie in Wirklichkeit lang?`, right: ({ a, b }) => (a * b) / 100, how: ({ a, b }) => `${a} · ${b} : 100` },
        { from: 9, chapter: 'math:pythagoras', draw: { all: LADDERS }, text: ({ all: [c, b] }, say) => `Die Leiter ist ${say(c)} m lang. Unten steht sie ${say(b)} m vom Stamm weg. Wie viele Meter hoch reicht sie?`, right: ({ all: [, , a] }) => a, how: ({ all: [c, b] }, say) => `√(${say(c)}² − ${say(b)}²)` },
        { from: 9, chapter: 'math:percent', draw: { a: range(40, 180, 20), b: [10, 20, 25, 30, 50] }, text: ({ a, b }) => `Ein Balken kostet ${a} €. Er wird ${b}\u00a0% billiger. Wie viele Euro kostet er dann?`, fits: ({ a, b }) => (a * b) % 100 === 0, right: ({ a, b }) => a - (a * b) / 100, how: ({ a, b }) => `${a} : 100 · ${100 - b}` },
    ],
    house: [
        { from: 1, chapter: 'math:plus', draw: { a: range(4, 10), b: range(3, 9) }, text: ({ a, b }) => `Das Dach braucht ${a} Bretter, der Boden braucht ${b}. Wie viele Bretter sind das?`, right: ({ a, b }) => a + b, how: ({ a, b }) => `${a} + ${b}` },
        { from: 1, chapter: 'math:minus', draw: { a: range(10, 20), b: range(3, 8) }, text: ({ a, b }) => `Von ${a} Brettern sind ${b} schon oben. Wie viele liegen noch unten?`, right: ({ a, b }) => a - b, how: ({ a, b }) => `${a} − ${b}` },
        { from: 2, chapter: 'math:times', draw: { a: [4], b: range(3, 10) }, text: ({ a, b }) => `${a} Wände brauchen je ${b} Bretter. Wie viele Bretter sind das?`, right: ({ a, b }) => a * b, how: ({ a, b }) => `${a} · ${b}` },
        { from: 2, chapter: 'math:divide', draw: { a: range(12, 40, 4), b: [4] }, text: ({ a, b }) => `${a} Bretter reichen genau für ${b} gleiche Wände. Wie viele Bretter hat eine Wand?`, right: ({ a, b }) => a / b, how: ({ a, b }) => `${a} : ${b}` },
        { from: 3, chapter: 'math:times', draw: { a: range(5, 9), b: range(12, 24) }, text: ({ a, b }) => `Das Dach hat ${a} Reihen mit je ${b} Schindeln. Wie viele Schindeln sind das?`, right: ({ a, b }) => a * b, how: ({ a, b }) => `${a} · ${b}` },
        { from: 3, draw: { a: range(300, 900, 10), b: range(120, 280, 5) }, text: ({ a, b }) => `Wir brauchen ${a} Schindeln und haben ${b}. Wie viele fehlen noch?`, right: ({ a, b }) => a - b, how: ({ a, b }) => `${a} − ${b}` },
        { from: 5, draw: { a: range(3, 6), b: range(2, 5) }, text: ({ a, b }) => `Der Boden ist ${a} m lang und ${b} m breit. Wie viele Quadratmeter sind das?`, right: ({ a, b }) => a * b, how: ({ a, b }) => `${a} · ${b}` },
        { from: 5, draw: { a: range(180, 480, 12), b: [12, 15] }, text: ({ a, b }) => `Eine Wand ist ${a} cm breit, ein Brett ist ${b} cm breit. Wie viele Bretter stehen nebeneinander?`, fits: ({ a, b }) => a % b === 0, right: ({ a, b }) => a / b, how: ({ a, b }) => `${a} : ${b}` },
        { from: 6, draw: { a: range(3, 6), b: range(2, 5), c: [2, 3] }, text: ({ a, b, c }) => `Das Haus ist ${a} m lang, ${b} m breit und ${c} m hoch, ohne Dach. Wie viele Kubikmeter passen hinein?`, right: ({ a, b, c }) => a * b * c, how: ({ a, b, c }) => `${a} · ${b} · ${c}` },
        { from: 6, chapter: 'math:decimalTimes', draw: { a: range(4, 9), b: range(1.2, 2.8, 0.2) }, text: ({ a, b }, say) => `Ein Brett wiegt ${say(b)} kg. Wie viele Kilogramm wiegen ${a} Bretter?`, right: ({ a, b }) => a * b, how: ({ a, b }, say) => `${a} · ${say(b)}` },
        { from: 7, chapter: 'math:percent', draw: { a: range(40, 120, 20), b: [10, 15, 20, 25, 30] }, text: ({ a, b }) => `Nasses Holz wiegt ${a} kg. Beim Trocknen wird es ${b}\u00a0% leichter. Wie viele Kilogramm wiegt es dann?`, fits: ({ a, b }) => (a * b) % 100 === 0, right: ({ a, b }) => a - (a * b) / 100, how: ({ a, b }) => `${a} : 100 · ${100 - b}` },
        { from: 7, draw: { a: [2, 3, 4], b: range(6, 12, 2), c: [2, 3, 6] }, text: ({ a, b, c }) => `${a} Drachen decken das Dach in ${b} Stunden. Wie viele Stunden brauchen ${a * c} Drachen, wenn alle gleich schnell sind?`, fits: ({ b, c }) => b % c === 0, right: ({ b, c }) => b / c, how: ({ a, b, c }) => `${a} · ${b} : ${a * c}` },
        { from: 9, chapter: 'math:pythagoras', draw: { all: [[5, 3, 4], [5, 4, 3], [2.5, 2, 1.5], [2.5, 1.5, 2], [6.5, 6, 2.5]] }, text: ({ all: [c, b] }, say) => `Das Dach ist unten ${say(2 * b)} m breit, jede Schräge ist ${say(c)} m lang. Wie viele Meter hoch ist es in der Mitte?`, right: ({ all: [, , a] }) => a, how: ({ all: [c, b] }, say) => `√(${say(c)}² − ${say(b)}²)` },
        { from: 9, draw: { a: range(3, 6), b: range(2, 5), c: [2, 3] }, text: ({ a, b, c }) => `Das Haus ist ${a} m lang, ${b} m breit und ${c} m hoch, ohne Dach. Wie viele Quadratmeter haben die vier Wände?`, right: ({ a, b, c }) => 2 * (a + b) * c, how: ({ a, b, c }) => `2 · (${a} + ${b}) · ${c}` },
    ],
    lamp: [
        { from: 1, chapter: 'math:minus', draw: { a: range(8, 18), b: range(3, 7) }, text: ({ a, b }) => `Im Korb sind ${a} Kristalle. Wir nehmen ${b} heraus. Wie viele bleiben im Korb?`, right: ({ a, b }) => a - b, how: ({ a, b }) => `${a} − ${b}` },
        { from: 1, chapter: 'math:plus', draw: { a: range(3, 9), b: range(3, 8) }, text: ({ a, b }) => `Wir haben ${a} helle und ${b} dunkle Kristalle. Wie viele Kristalle sind das?`, right: ({ a, b }) => a + b, how: ({ a, b }) => `${a} + ${b}` },
        { from: 2, chapter: 'math:times', draw: { a: [7], b: [2, 3, 4, 5] }, text: ({ b }) => `Die Lampe leuchtet jeden Abend ${b} Stunden. Wie viele Stunden sind das in einer Woche?`, right: ({ b }) => 7 * b, how: ({ b }) => `7 · ${b}` },
        { from: 2, draw: { a: range(17, 19), b: range(21, 24) }, text: ({ a, b }) => `Die Lampe geht um ${a} Uhr an und um ${b} Uhr aus. Wie viele Stunden leuchtet sie?`, right: ({ a, b }) => b - a, how: ({ a, b }) => `${b} − ${a}` },
        { from: 3, draw: { a: range(40, 90, 10), b: range(25, 60, 5) }, text: ({ a, b }) => `Die Fahne ist ${a} cm lang und ${b} cm hoch. Wie viele cm lang ist ihr Rand rundherum?`, right: ({ a, b }) => 2 * (a + b), how: ({ a, b }) => `2 · (${a} + ${b})` },
        { from: 3, chapter: 'math:timeSpans', draw: { a: range(2, 6), b: [15, 30, 45] }, text: ({ a, b }) => `Die Lampe leuchtet ${a} Stunden und ${b} Minuten. Wie viele Minuten sind das?`, right: ({ a, b }) => 60 * a + b, how: ({ a, b }) => `${a} · 60 + ${b}` },
        { from: 5, draw: { a: range(40, 90, 10), b: range(25, 60, 5) }, text: ({ a, b }) => `Die Fahne ist ${a} cm lang und ${b} cm hoch. Wie viele Quadratzentimeter Stoff sind das?`, right: ({ a, b }) => a * b, how: ({ a, b }) => `${a} · ${b}` },
        { from: 5, chapter: 'math:divide', draw: { a: range(240, 720, 60), b: [20, 30, 40, 60] }, text: ({ a, b }) => `Eine Schnur ist ${a} cm lang. Wir schneiden sie in Stücke zu je ${b} cm. Wie viele Stücke sind das?`, fits: ({ a, b }) => a % b === 0, right: ({ a, b }) => a / b, how: ({ a, b }) => `${a} : ${b}` },
        { from: 7, chapter: 'math:percent', draw: { a: range(120, 400, 40), b: [5, 10, 15, 25] }, text: ({ a, b }) => `Die Lampe hat Kraft für ${a} Stunden. ${b}\u00a0% sind schon verbraucht. Wie viele Stunden leuchtet sie noch?`, fits: ({ a, b }) => (a * b) % 100 === 0, right: ({ a, b }) => a - (a * b) / 100, how: ({ a, b }) => `${a} : 100 · ${100 - b}` },
        { from: 7, draw: { a: [2, 3, 4], b: range(3, 8), c: range(5, 9) }, text: ({ a, b, c }) => `${a} gleiche Rollen Schnur sind zusammen ${a * b} m lang. Wie viele Meter sind ${c} Rollen?`, right: ({ b, c }) => b * c, how: ({ a, b, c }) => `${a * b} : ${a} · ${c}` },
        { from: 9, chapter: 'math:pythagoras', draw: { all: RIGHT_ANGLED }, text: ({ all: [, b, a] }, say) => `Der Mast ist ${say(a)} m hoch. Ein Seil geht von der Spitze zum Boden, ${say(b)} m neben dem Mast. Wie viele Meter lang ist es?`, right: ({ all: [c] }) => c, how: ({ all: [, b, a] }, say) => `√(${say(a)}² + ${say(b)}²)` },
        { from: 9, chapter: 'math:percent', draw: { a: range(120, 400, 40), b: [5, 10, 15, 25] }, text: ({ a, b }) => `Die Lampe hat Kraft für ${a} Stunden. ${b}\u00a0% sind schon verbraucht. Wie viele Stunden leuchtet sie noch?`, fits: ({ a, b }) => (a * b) % 100 === 0, right: ({ a, b }) => a - (a * b) / 100, how: ({ a, b }) => `${a} : 100 · ${100 - b}` },
    ],
    ...WAY_SUMS,
    ...STONE_SUMS,
    ...WIND_SUMS,
};
export const WORK_SUMS = Object.fromEntries(Object.entries(LOWER_SUMS).map(([name, rows]) => [name, [...rows, ...UPPER_SUMS[name]]]));

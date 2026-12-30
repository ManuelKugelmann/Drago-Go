// What the classes from 11 on reckon at the things that are built and beside the ways: maxima, slopes, growth and chance out of what stands there (LehrplanPLUS Bayern, Gymnasium, Mathematik 10 and 11). Rows as in workSums.js.
import { RIGHT_ANGLED, range } from './workRanges.js';

const near = (number) => Math.round(number * 10000) / 10000; // 0,1 · 3 is 0,3
const isShort = (...numbers) => numbers.every((number) => Math.abs(number * 100 - Math.round(number * 100)) < 1e-6); // two places behind the comma at the most
const high = (number) => ['', '', '²', '³', '⁴', '⁵'][number];
/** A number before an x or t²; 1 is not written. */
const times = (number, say) => (number === 1 ? '' : say(number));

export const UPPER_SUMS = {
    ladder: [
        { from: 11, chapter: 'math:rightTriangleRatio', draw: { c: range(3, 10, 0.5) }, text: ({ c }, say) => `Eine Leiter ist ${say(c)} m lang und steht in einem Winkel von 60° auf dem Boden. Wie viele Meter ist ihr Fuß vom Stamm weg?`, right: ({ c }) => c / 2, how: ({ c }, say) => `${say(c)} · cos 60°` },
        { from: 11, chapter: 'math:turning', draw: { k: [0.01, 0.02, 0.03], top: range(20, 40, 5) }, fits: ({ k, top }) => isShort(2 * k * top), text: ({ k, top }, say) => `Der Baum ist nach t Jahren ${say(near(2 * k * top))}t − ${say(k)}t² Meter hoch. Nach wie vielen Jahren wächst er nicht mehr?`, right: ({ top }) => top, how: ({ k, top }, say) => `${say(near(2 * k * top))} : (2 · ${say(k)})` },
    ],
    house: [
        { from: 11, chapter: 'math:turning', draw: { a: range(12, 60, 4) }, text: ({ a }) => `Mit ${a} m Zaun und einer langen Mauer als vierter Seite wird ein Rechteck abgegrenzt. Wie viele Quadratmeter hat das größte?`, right: ({ a }) => (a * a) / 8, how: ({ a }) => `${a / 4} · ${a / 2}` },
        { from: 11, chapter: 'math:stages', draw: { a: range(50, 90, 10), b: range(50, 90, 10) }, text: ({ a, b }) => `Den Sturm übersteht der Schornstein zu ${a}\u00a0% und unabhängig davon das Dach zu ${b}\u00a0%. Zu wie viel Prozent bleibt beides heil?`, right: ({ a, b }) => (a * b) / 100, how: ({ a, b }) => `${a} · ${b} : 100` },
    ],
    lamp: [
        { from: 11, chapter: 'math:growth', draw: { a: [160, 320, 480, 640, 800, 960], b: [2, 3, 4, 5], n: [2, 3, 4, 5] }, text: ({ a, b, n }) => `In der Lampe sind ${a} Funken. Alle ${b} Stunden erlischt die Hälfte. Wie viele leuchten noch nach ${b * n} Stunden?`, right: ({ a, n }) => a / 2 ** n, how: ({ a, n }) => `${a} : 2${high(n)}` },
        { from: 11, chapter: 'math:turning', draw: { k: [1, 2, 3], top: range(2, 9) }, text: ({ k, top }, say) => `Nach t Stunden hat die Lampe ${2 * k * top}t − ${times(k, say)}t² Funken. Nach wie vielen Stunden ist sie am hellsten?`, right: ({ top }) => top, how: ({ k, top }) => `${2 * k * top} : (2 · ${k})` },
    ],
    wall: [
        { from: 11, draw: { a: range(3, 8), n: range(6, 14) }, text: ({ a, n }) => `In der untersten Reihe liegen ${a + n - 1} Steine, in jeder weiteren einer weniger, in der obersten ${a}. Wie viele sind es zusammen?`, right: ({ a, n }) => ((2 * a + n - 1) * n) / 2, how: ({ a, n }) => `(${a + n - 1} + ${a}) · ${n} : 2` },
        { from: 11, chapter: 'math:parabolaUses', draw: { k: [0.25, 0.5, 1, 2], r: range(1, 4) }, fits: ({ k, r }) => k * r * r >= 2, text: ({ k, r }, say) => `Ein Torbogen hat die Form h(x) = ${say(k * r * r)} − ${times(k, say)}x², alles in Metern. Wie viele Meter ist das Tor am Boden breit?`, right: ({ r }) => 2 * r, how: ({ k, r }, say) => `2 · √(${say(k * r * r)} : ${say(k)})` },
    ],
    floor: [
        { from: 11, chapter: 'math:similar', draw: { a: range(40, 200, 20), b: [50, 100, 200] }, text: ({ a, b }) => `Im Plan mit dem Maßstab 1 : ${b} ist der Platz ${a} cm² groß. Wie viele Quadratmeter sind es in Wirklichkeit?`, right: ({ a, b }) => (a * b * b) / 10000, how: ({ a, b }) => `${a} · ${b}² : 10000` },
        { from: 11, chapter: 'math:growth', draw: { a: range(3, 12), n: [2, 3, 4, 5] }, text: ({ a, n }) => `In der Mitte des Musters liegen ${a} Steine, im 1. Ring ${2 * a} und so weiter, immer doppelt so viele. Wie viele hat der ${n}. Ring?`, right: ({ a, n }) => a * 2 ** n, how: ({ a, n }) => `${a} · 2${high(n)}` },
    ],
    forge: [
        { from: 11, chapter: 'math:growth', draw: { a: [640, 720, 800, 880, 960], b: [2, 3, 4, 5], n: [2, 3, 4] }, text: ({ a, b, n }) => `Das Eisen ist ${a} Grad wärmer als die Luft. Alle ${b} Minuten halbiert sich der Unterschied. Wie groß ist er nach ${b * n} Minuten?`, right: ({ a, n }) => a / 2 ** n, how: ({ a, n }) => `${a} : 2${high(n)}` },
        { from: 11, chapter: 'math:stages', draw: { p: range(10, 90, 10) }, text: ({ p }) => `Eine Glocke gelingt zu ${p}\u00a0%. Zu wie viel Prozent gelingt bei zwei Versuchen mindestens eine?`, right: ({ p }) => 100 - (100 - p) ** 2 / 100, how: ({ p }) => `100 − ${100 - p}² : 100` },
    ],
    far: [
        { from: 11, chapter: 'math:rootPower', draw: { a: [0.6, 0.9, 1.2, 1.5, 1.8, 2.1, 2.4, 2.7, 3.6, 4.5, 6, 7.5] }, text: ({ a }, say) => `Ein Planet ist ${say(a)} · 10⁸ km weg. Licht schafft in jeder Sekunde 3 · 10⁵ km. Wie viele Sekunden braucht es bis dorthin?`, right: ({ a }) => near(a / 3) * 1000, how: ({ a }, say) => `${say(a)} : 3 · 10³` },
        { from: 11, chapter: 'math:derivative', draw: { k: [2, 3, 4], b: range(30, 60, 5), t: range(2, 5) }, fits: ({ k, b, t }) => b - 2 * k * t >= 12, text: ({ k, b, t }) => `Eine Sternschnuppe fliegt in t Sekunden ${b}t − ${k}t² Kilometer weit. Wie viele Kilometer in der Sekunde ist sie bei t = ${t} schnell?`, right: ({ k, b, t }) => b - 2 * k * t, how: ({ k, b, t }) => `${b} − 2 · ${k} · ${t}` },
    ],
    slide: [
        { from: 11, chapter: 'math:derivative', draw: { b: [0.4, 0.5, 0.6, 0.8, 1, 1.2], far: [5, 10], x: range(0, 4) }, fits: ({ b, far }) => isShort(b / (2 * far), (b * far) / 2), text: ({ b, far, x }, say) => `Eine Rutsche hat die Form h(x) = ${times(near(b / (2 * far)), say)}x² − ${times(b, say)}x + ${say((b * far) / 2)}. Wie viel Prozent Gefälle hat sie bei x = ${x}?`,
            right: ({ b, far, x }) => near((b - (b * x) / far) * 100), how: ({ b, far, x }, say) => `(${say(b)} − 2 · ${say(near(b / (2 * far)))} · ${x}) · 100` },
        { from: 11, chapter: 'math:squareRoot', draw: { v: range(4, 12) }, text: ({ v }, say) => `Ohne Reibung ist man h Meter tiefer √(20h) Meter in der Sekunde schnell. Wie schnell ist man ${say((v * v) / 20)} m tiefer?`, right: ({ v }) => v, how: ({ v }, say) => `√(20 · ${say((v * v) / 20)})` },
    ],
    clock: [
        { from: 11, chapter: 'math:rightTriangleRatio', draw: { a: range(1, 4, 0.5), t: [0.4, 0.5, 0.8, 1.25] }, fits: ({ a, t }) => isShort(a / t), text: ({ a, t }, say) => `Der Zeiger ist ${say(a)} m hoch. Die Sonne steht im Winkel α über dem Boden, tan α = ${say(t)}. Wie viele Meter lang ist sein Schatten?`, right: ({ a, t }) => a / t, how: ({ a, t }, say) => `${say(a)} : ${say(t)}` },
        { from: 11, chapter: 'math:waves', draw: { a: range(4.5, 8, 0.5) }, text: ({ a }, say) => `Im Norden ist es 12 + ${say(a)} · sin x Stunden hell, je nach Jahreszeit. Wie viele Stunden mehr hat der längste Tag als der kürzeste?`, right: ({ a }) => 2 * a, how: ({ a }, say) => `2 · ${say(a)}` },
    ],
    sail: [
        { from: 11, chapter: 'math:quadraticValue', draw: { a: range(20, 90, 10), v: [3, 4, 5], k: [2, 3] }, text: ({ a, v, k }) => `Die Kraft im Segel wächst im Quadrat mit dem Wind. Bei ${v} m in der Sekunde sind es ${a} Newton. Wie viele sind es bei ${v * k} m?`, right: ({ a, k }) => a * k * k, how: ({ a, k }) => `${a} · ${k}²` },
        { from: 11, chapter: 'math:turning', draw: { a: range(4, 20, 2) }, text: ({ a }) => `Ein dreieckiges Segel ist x Meter breit und ${a} − x Meter hoch, mit einem rechten Winkel. Wie viele Quadratmeter hat das größte?`, right: ({ a }) => (a * a) / 8, how: ({ a }) => `${a / 2} · ${a / 2} : 2` },
    ],
    hull: [
        { from: 11, chapter: 'math:derivative', draw: { k: [0.1, 0.2, 0.25, 0.5], t: range(4, 20, 2) }, fits: ({ k, t }) => isShort(2 * k * t), text: ({ k, t }, say) => `Das Boot gleitet aus: Nach t Sekunden ist es ${times(near(2 * k * t), say)}t − ${say(k)}t² Meter weit. Nach wie vielen Sekunden steht es still?`, right: ({ t }) => t, how: ({ k, t }, say) => `${say(near(2 * k * t))} : (2 · ${say(k)})` },
        { from: 11, chapter: 'math:solids', draw: { a: [4, 5, 6, 8, 10], d: range(5, 30, 5) }, text: ({ a, d }) => `Das Boot hat überall ${a} m² Grundfläche. Mit ${10 * a * d} kg Ladung liegt es tiefer im Wasser. Wie viele Zentimeter sind das?`, right: ({ d }) => d, how: ({ a, d }) => `${10 * a * d} : (10 · ${a})` },
    ],
    way: [
        { from: 11, chapter: 'math:pythagoras', draw: { x: range(1, 5), y: range(1, 5), all: RIGHT_ANGLED.filter(([, b]) => Number.isInteger(b)) }, text: ({ x, y, all: [, b, a] }) => `Auf der Karte stehen wir bei (${x} | ${y}), das Tal liegt bei (${x + b} | ${y + a}), alles in Kilometern. Wie weit ist es in der Luftlinie?`, right: ({ all: [c] }) => c, how: ({ all: [, b, a] }) => `√(${b}² + ${a}²)` },
        { from: 11, draw: { a: range(3, 5), b: range(3, 6), h: [2, 3, 4] }, fits: ({ a, b }) => a !== b, text: ({ a, b, h }) => `Zwei Drachen, ${(a + b) * h} km auseinander, gehen sich entgegen, mit ${a} und ${b} km in der Stunde. Nach wie vielen Stunden treffen sie sich?`, right: ({ h }) => h, how: ({ a, b, h }) => `${(a + b) * h} : (${a} + ${b})` },
    ],
    water: [
        { from: 11, chapter: 'math:derivative', draw: { k: [0.5, 1, 1.5, 2], b: range(2, 9), t: range(2, 8) }, text: ({ k, b, t }, say) => `Nach t Minuten sind ${times(k, say)}t² + ${b}t Liter im Becken. Wie viele Liter pro Minute fließen genau bei t = ${t} dazu?`, right: ({ k, b, t }) => 2 * k * t + b, how: ({ k, b, t }, say) => `2 · ${say(k)} · ${t} + ${b}` },
        { from: 11, chapter: 'math:growth', draw: { a: [500, 1000, 1500, 2000], b: [10, 20, 30], n: [2, 3] }, text: ({ a, b, n }) => `Im Becken sind ${a} Liter. Jede Woche verdunsten ${b}\u00a0% vom Rest. Wie viele Liter sind es nach ${n} Wochen?`, right: ({ a, b, n }) => near(a * (1 - b / 100) ** n), how: ({ a, b, n }, say) => `${a} · ${say(1 - b / 100)}${high(n)}` },
    ],
};

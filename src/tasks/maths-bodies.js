// What is all round a body (box and cube from class 5, prism from 7; the cylinder is with the circles in maths-middle.js), figures with many corners (7, their area from 9), and what kinds of angles and triangles are called (5 and 7).
// Placed after LehrplanPLUS: Gymnasium 5, 2 and 4.2; 7, 2.2 and 5; Mittelschule R5, 3; R6, 4; R7, 3 and 4; R8, 4; R9, 3 and 4; Realschule 6, 2 and 3.
import { amount, of } from './amount.js';
import { tapped } from './answers.js';
import { integer, pick, shuffled } from './chance.js';
import { MINUS, whole } from './notation.js';
import { angleFigure, boxFigure, cornersFigure, polygonFigure } from './shape-figures.js';

const AROUND = 'Oberfläche = ?', cm = (number) => of(number, 'cm'), square = (number) => of(number, 'cm²');

export function surfaces(random, { from }) {
    const way = integer(random, 0, from < 7 ? 4 : 5), a = integer(random, 4, 12), b = integer(random, 2, 8), c = integer(random, 2, 6), floor = a * b, front = a * c, side = b * c, box = boxFigure([a, b, c], [a, b, c].map(cm));
    if (way < 2) { const right = 2 * (floor + front + side); return amount(random, `Quader: ${cm(a)} lang, ${cm(b)} breit, ${cm(c)} hoch.  ${AROUND}`, 'cm²', right, [right / 2, floor * c, right - 2 * side], `Drei Flächen: ${floor}, ${front} und ${side}, zusammen ${right / 2}. Jede gibt es zweimal: ${right}.`, box); }
    if (way === 2) { const right = floor + 2 * front + 2 * side; return amount(random, `Kiste ohne Deckel: ${cm(a)} lang, ${cm(b)} breit, ${cm(c)} hoch.  ${AROUND}`, 'cm²', right, [right + floor, floor + front + side, floor * c], `Ein Boden: ${floor}. Zweimal ${front} und zweimal ${side} für die Wände: ${floor} + ${2 * front} + ${2 * side} = ${right}.`, box); }
    const edge = integer(random, 2, 12), one = edge * edge;
    if (way === 3) return amount(random, `Würfel mit der Kante ${cm(edge)}.  ${AROUND}`, 'cm²', 6 * one, [4 * one, edge ** 3, 12 * edge], `Eine Fläche: ${edge} · ${edge} = ${one}. Es sind sechs: 6 · ${one} = ${6 * one}.`, boxFigure([edge, edge, edge], [cm(edge), '', '']));
    if (way === 4) return amount(random, `Würfel mit der Oberfläche ${square(6 * one)}.  Kante = ?`, 'cm', edge, [one, edge + 1, edge + 2], `${6 * one} : 6 = ${one}, so groß ist eine Fläche. ${edge} · ${edge} = ${one}, also ${cm(edge)}.`);
    const high = integer(random, 3, 12);
    const [ground, round] = pick(random, [[6, 12], [24, 24], [30, 30], [12, 16], [20, 18], [54, 36]]), right = 2 * ground + round * high; return amount(random, `Prisma: Grundfläche ${square(ground)}, Umfang ${cm(round)}, Höhe ${cm(high)}.  ${AROUND}`, 'cm²', right, [ground * high, ground + round * high, round * high], `Außen herum: ${round} · ${high} = ${round * high}. Dazu Boden und Deckel: 2 · ${ground} = ${2 * ground}. Zusammen ${right}.`);
}

const CORNERS = [[5, 'Fünfeck'], [6, 'Sechseck'], [8, 'Achteck'], [9, 'Neuneck'], [10, 'Zehneck'], [12, 'Zwölfeck']];
const CUT_UP = [[5, 10, 7], [6, 7, 6], [6, 8, 7], [8, 5, 6], [8, 10, 12], [9, 8, 11], [10, 13, 20]]; // corners, side, height of the triangles towards the middle: as near to the truth as whole numbers come
export function polygons(random, { from }) {
    const way = integer(random, 0, from < 9 ? 3 : 4), [n, name] = pick(random, CORNERS), all = (n - 2) * 180, about = (question, right, wrong, why, figure) => amount(random, question, '°', right, wrong, why, figure);
    if (way === 0) return about(`${name}: alle Winkel innen zusammen = ?`, all, [n * 180, all - 180, 360], `Von einer Ecke aus zerfällt es in ${n - 2} Dreiecke: ${n - 2} · 180 = ${whole(all)}.`, polygonFigure(n, 'fan', [`${n - 2} · 180°`, `= ${whole(all)}°`]));
    if (way === 1) return about(`Regelmäßiges ${name}: ein Winkel in der Mitte = ?`, 360 / n, [180 / n, all / n, 720 / n], `Rund um die Mitte sind es 360°, verteilt auf ${n} gleiche Dreiecke: 360 : ${n} = ${360 / n}.`, polygonFigure(n, 'middle', [`360° : ${n}`, `= ${360 / n}°`]));
    if (way === 2) return about(`Regelmäßiges ${name}: ein Winkel innen = ?`, all / n, [360 / n, 180 - 180 / n, all / n - 10], `Alle zusammen ${n - 2} · 180 = ${whole(all)}. ${whole(all)} : ${n} = ${all / n}.`, polygonFigure(n, 'corner', [`${whole(all)}° : ${n}`, `= ${all / n}°`]));
    if (way === 3) { const side = integer(random, 2, 15); return amount(random, `Regelmäßiges ${name}: Seite ${cm(side)}.  Umfang = ?`, 'cm', n * side, [n + side, side * side, (n - 1) * side], `Alle ${n} Seiten sind gleich lang: ${n} · ${side} = ${n * side}.`, polygonFigure(n, 'round', [`${n} · ${cm(side)}`, `= ${cm(n * side)}`])); }
    const [corners, side, high] = pick(random, CUT_UP), one = (side * high) / 2;
    return amount(random, `Regelmäßiges ${corners}-Eck: Seite ${cm(side)}, Abstand zur Mitte ${cm(high)}.  Fläche = ?`, 'cm²', corners * one, [corners * side * high, one, corners * side], `Ein Dreieck: ${side} · ${high} : 2 = ${one}. Es sind ${corners}: ${corners} · ${one} = ${whole(corners * one)}.`, polygonFigure(corners, 'slice', [`${corners} · ${square(one)}`, `= ${square(corners * one)}`]));
}

const ANGLES = [['spitz', 10, 88], ['stumpf', 92, 178], ['überstumpf', 182, 350], ['rechter Winkel', 90, 90], ['gestreckt', 180, 180]];
const SAID = { spitz: 'Kleiner als 90° heißt spitz', 'rechter Winkel': 'Genau 90° ist ein rechter Winkel', stumpf: 'Zwischen 90° und 180° heißt stumpf', gestreckt: '180° ist eine gerade Linie, also gestreckt', 'überstumpf': 'Mehr als 180° heißt überstumpf' };
const CORNERED = ['spitzwinklig', 'rechtwinklig', 'stumpfwinklig'], cornered = (largest) => CORNERED[Math.sign(largest - 90) + 1];
export function triangleKinds(random, { from }) {
    const way = from < 6 ? 0 : integer(random, 0, 4);
    if (way < 2) {
        const [name, least, most] = pick(random, [...ANGLES, ...ANGLES.slice(0, 3)]), size = integer(random, least, most);
        return tapped(random, `Ein Winkel hat ${size}°.  Wie heißt er?`, name, shuffled(random, ANGLES.map(([one]) => one).filter((one) => one !== name)), `${SAID[name]}. Hier sind es ${size}°.`, angleFigure(size));
    }
    if (way === 2) {
        const equal = integer(random, 0, 2) === 0, a = integer(random, 3, 12), b = equal ? a : a + pick(random, a > 4 ? [-2, -1, 1, 2] : [1, 2]), sides = shuffled(random, [a, a, b]);
        return tapped(random, `Dreieck mit den Seiten ${cm(sides[0])}, ${cm(sides[1])} und ${cm(sides[2])}.  Es ist …`, equal ? 'gleichseitig' : 'gleichschenklig', equal ? ['rechtwinklig', 'stumpfwinklig'] : ['gleichseitig', 'rechtwinklig'], equal ? `Alle drei Seiten sind gleich lang: ${cm(a)}.` : `Zwei Seiten sind gleich lang: ${cm(a)}. Die dritte ist es nicht.`);
    }
    const largest = pick(random, [90, 5 * integer(random, 13, 17), 5 * integer(random, 19, 28)]), left = 180 - largest, one = 5 * integer(random, Math.max(4, Math.ceil((left - 80) / 5)), Math.floor((left - 20) / 5)), other = left - one, top = Math.max(largest, one, other), right = cornered(top), wrong = CORNERED.filter((name) => name !== right);
    if (way === 3) return tapped(random, `Dreieck mit den Winkeln ${shuffled(random, [largest, one, other]).map((size) => `${size}°`).join(', ')}.  Es ist …`, right, wrong, `Der größte Winkel sagt es: ${top}° ist ${top === 90 ? 'genau' : top < 90 ? 'kleiner als' : 'größer als'} 90°.`, cornersFigure([largest, one, other], []));
    return tapped(random, `Dreieck: Zwei Winkel haben ${one}° und ${other}°.  Es ist …`, right, wrong, `Der dritte: 180 ${MINUS} ${one} ${MINUS} ${other} = ${largest}. Der größte Winkel hat ${top}°, das ist ${right}.`, cornersFigure([one, other, largest]));
}

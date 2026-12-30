// Lessons about whole numbers looked at closely: rounding, Roman numerals, what two numbers share. A script draws its own numbers and gives the steps in which a dragon shows it (plan.js: round). Pure.
import { whole } from '../../tasks/notation.js';
import { integer, pick } from '../../tasks/chance.js';
import { divisorsOf, roman } from '../../tasks/number-parts.js';

const PLACES = [[100, 'Hunderter'], [1000, 'Tausender']];

/** 4 879 to hundreds = 4 900 */
export function digitBehind(random) {
    const [step, name] = pick(random, PLACES), front = integer(random, 1, 9), kept = integer(random, 1, 8), digit = integer(random, 0, 9), rest = integer(random, 1, step / 10 - 1);
    const all = front * step * 10 + kept * step + (digit * step) / 10 + rest, up = digit > 4, right = (front * 10 + kept + (up ? 1 : 0)) * step;
    return {
        key: whole(all),
        given: whole(all),
        steps: [
            { say: `Wir runden auf ${name}. Welche Ziffer steht bei den ${name}n?`, line: `${name}: _`, answer: kept, help: step === 100 ? 'Zähl von hinten: Einer, Zehner, Hunderter.' : 'Zähl von hinten: Einer, Zehner, Hunderter, Tausender.' },
            { say: 'Ob es nach oben geht, sagt nur die Ziffer gleich dahinter.', line: 'Gleich dahinter: _', answer: digit, help: 'Geh von dort eine Stelle nach rechts.' },
            { say: 'Bei 0 bis 4 bleibt die Zahl davor stehen. Ab 5 geht sie eins nach oben. Und hier?', line: `${kept} _`, answer: up ? 'geht nach oben' : 'bleibt stehen', wrong: [up ? 'bleibt stehen' : 'geht nach oben'], help: 'Schau, ob die Ziffer kleiner ist als 5.' },
            { say: 'Alles dahinter wird zu Nullen. Fertig!', line: `gerundet: _`, answer: whole(right), help: `Hinter den ${name}n stehen ${step === 100 ? 'zwei' : 'drei'} Nullen.` },
        ],
        alone: { say: `Rund du auf ${name}.`, line: `${whole(all)} ≈ _`, answer: whole(right), help: `Schau auf die Ziffer gleich hinter den ${name}n.` },
    };
}

/** 612 · 19 is near 600 · 20 = 12 000. */
export function nearEnough(random) {
    const front = integer(random, 2, 9), behind = integer(random, 2, 9), a = 100 * front + pick(random, [-12, -8, 7, 11, 13, 18, 23]), b = 10 * behind + pick(random, [-2, -1, 1, 2]), right = a * b, last = right % 10;
    const wrong = [Math.floor(right / 100) * 10 + last, Math.floor(right / 10) * 100 + 30 + last].map(whole), rough = 1000 * front * behind;
    return {
        key: `${a} · ${b}`,
        given: `${a} · ${b}`,
        steps: [
            { say: 'Überschlagen heißt: Du rechnest mit runden Zahlen. Runde die erste auf Hunderter.', line: `${a} ≈ _`, answer: 100 * front, help: 'Zwischen welchen Hundertern liegt sie? Nimm den näheren.' },
            { say: 'Und die zweite auf Zehner.', line: `${b} ≈ _`, answer: 10 * behind, help: 'Zwischen welchen Zehnern liegt sie? Nimm den näheren.' },
            { say: 'Das geht leicht im Kopf.', line: `${100 * front} · ${10 * behind} = _`, answer: whole(rough), help: `Rechne ${front} · ${behind} und häng drei Nullen an.` },
            { say: 'Das genaue Ergebnis muss in der Nähe liegen. Welches kann es nur sein?', line: `${a} · ${b} = _`, answer: whole(right), wrong, help: `Zähl die Stellen: Wie viele hat ${whole(rough)}?` },
        ],
        alone: { say: 'Überschlag im Kopf. Welches Ergebnis passt?', line: `${a} · ${b} = _`, answer: whole(right), wrong, help: `Rechne ${100 * front} · ${10 * behind}.` },
    };
}

/** XLVII = 47 */
export function smallBeforeLarge(random) {
    const equal = pick(random, [2, 3, 20, 30, 200, 300]), after = pick(random, [6, 7, 8, 60, 70, 80]), before = pick(random, [4, 9, 40, 90]), all = before < 10 ? pick(random, [20, 30, 60, 70]) + before : before + pick(random, [2, 3, 6, 7]);
    const [least, most] = { 4: [1, 5], 9: [1, 10], 40: [10, 50], 90: [10, 100] }[before], tens = 10 * Math.floor(all / 10);
    return {
        key: roman(all),
        given: 'I = 1, V = 5, X = 10, L = 50, C = 100',
        steps: [
            { say: 'Im alten Rom schrieb man Zahlen mit Buchstaben. Gleiche zählst du einfach zusammen.', line: `${roman(equal)} = _`, answer: equal, help: `Zähl für jedes ${roman(equal)[0]} seinen Wert dazu.` },
            { say: 'Steht ein kleineres Zeichen dahinter, kommt es dazu.', line: `${roman(after)} = _`, answer: after, help: `Fang mit ${roman(after)[0]} an und zähl den Rest dazu.` },
            { say: `Hier steht das kleinere Zeichen davor. Dann ziehst du es ab.`, line: `${roman(before)} = _`, answer: before, help: `Rechne ${most} weniger ${least}.` },
            { say: 'Nun eine längere. Such zuerst die Zehner, dann die Einer.', line: `${roman(all)} = _`, answer: all, help: `${roman(tens)} sind die Zehner, ${roman(all - tens)} sind die Einer.` },
        ],
        alone: { say: 'Und welche Zahl ist das?', line: `${roman(all)} = _`, answer: all, help: `Die Zehner sind ${roman(tens)}. Steht ein kleineres Zeichen vor einem größeren, zieh es ab.` },
    };
}

const PAIRS = [[12, 18], [12, 20], [16, 24], [18, 24], [20, 30], [18, 30], [24, 30], [20, 28], [16, 40], [27, 45], [30, 45], [28, 42], [24, 32], [18, 27]];
/** 12 and 18: 6 divides both and is the largest that does. */
export function largestInBoth(random) {
    const [low, high] = pick(random, PAIRS), rows = [low, high].map(divisorsOf), most = rows[0].filter((one) => high % one === 0).at(-1), others = rows[1].filter((one) => one !== most && one > 1);
    const gap = (row) => row.map((one, i) => (i === row.length - 2 ? '_' : one)).join(', ');
    return {
        key: `${low} ${high}`,
        given: `${low} und ${high}`,
        steps: [
            { say: `Diese Zahlen teilen ${low} ohne Rest. Eine fehlt noch.`, line: gap(rows[0]), answer: rows[0].at(-2), help: `Rechne ${low} : ${rows[0][1]}. Teiler kommen immer zu zweit.` },
            { say: `Und das sind die Teiler von ${high}. Welcher fehlt?`, line: gap(rows[1]), answer: rows[1].at(-2), help: `Rechne ${high} : ${rows[1][1]}.` },
            { say: 'Vergleich die zwei Reihen. Welche Zahl steht in beiden und ist die größte?', line: 'Größter gemeinsamer Teiler: _', answer: most, wrong: [others.at(-1), others[0]], help: 'Fang hinten in der oberen Reihe an. Steht die Zahl auch unten?' },
            { say: `Mit dieser Zahl kürzt du ${low}/${high} mit einem Mal.`, line: `${low} : ${most} = _`, answer: low / most, help: `Wie oft passt ${most} in ${low}?` },
        ],
        alone: { say: 'Welche Zahl teilt beide und ist die größte?', line: 'Größter gemeinsamer Teiler: _', answer: most, help: `Schreib die Teiler von ${low} auf. Fang beim größten an: Teilt er auch ${high}?` },
    };
}

const MEET = [[6, 8], [4, 5], [6, 10], [9, 12], [8, 10], [3, 7], [4, 7], [4, 9], [3, 8], [3, 10], [4, 11], [12, 15], [9, 15], [3, 5]];
/** 6 and 8 meet at 24 for the first time. */
export function firstInBoth(random) {
    const [low, high] = pick(random, MEET), times = Array.from({ length: low }, (_, i) => i + 1).find((one) => (high * one) % low === 0), meet = high * times, row = Array.from({ length: times + 1 }, (_, i) => high * (i + 1));
    return {
        key: `${low} ${high}`,
        given: `${low} und ${high}`,
        steps: [
            { say: `Zähl in Schritten von ${high}. Das sind die Vielfachen von ${high}.`, line: row.map((one, i) => (i === 1 ? '_' : one)).join(', '), answer: row[1], help: `Rechne 2 · ${high}.` },
            { say: `Welche davon steht als erste auch in der Reihe der ${low}?`, line: 'Kleinstes gemeinsames Vielfaches: _', answer: meet, wrong: [row[1], row.at(-1)], help: `Teile eine nach der anderen durch ${low}. Bleibt kein Rest, hast du sie.` },
            { say: 'Bis zum nächsten Treffen ist es noch einmal so weit.', line: `${meet}, _`, answer: 2 * meet, help: `Rechne ${meet} + ${meet}.` },
        ],
        alone: { say: 'Bei welcher Zahl treffen sich die beiden Reihen zum ersten Mal?', line: 'Kleinstes gemeinsames Vielfaches: _', answer: meet, help: `Zähl in Schritten von ${high}. Geht die Zahl auch durch ${low}?` },
    };
}

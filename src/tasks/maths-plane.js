// Maths tasks of classes 5 to 8 about something that is drawn (maths-seen.js): numbers below zero and with a comma on the line, points in the plane, an angle at the protractor, shares, rows of
// matches and their term (LehrplanPLUS Gymnasium Mathematik 5: 1.1, 2; 6: 1.1, 1.2; 7: 1.1, 2.1).
//   { kind: 'scale', from, step, strokes, named, at, say: hundredths are meant, or whole numbers } as in maths-seen.js
//   { kind: 'plane', x, y, mirror: null | 'x' | 'y' | 'o': the axis or the origin, to: null | [x, y] }
//   { kind: 'angle', degrees, left: it opens from the left end of the protractor }
//   { kind: 'share', of, there, across: so many squares in a row, or 0: a circle }
//   { kind: 'sticks', form }: the first three pictures
import { STICKS } from '../data/tasks/maths-seen.js';
import { tapped, typed } from './answers.js';
import { integer, pick } from './chance.js';
import { MINUS, decimal, whole } from './notation.js';

const showing = (task, seen) => ({ ...task, seen });
const signed = (hundredths) => (hundredths < 0 ? MINUS : '') + decimal(Math.abs(hundredths));

/** A pointer at a line with a number at every tenth stroke; the wrong ones are counted to the other side, or by one stroke too many. */
function pointed(random, { from, step, strokes, hundredths = false }) {
    const say = hundredths ? signed : whole, value = (n) => from + n * step, named = Array.from({ length: strokes / 10 + 1 }, (_, n) => n * 10), n = pick(random, Array.from({ length: strokes }, (_, one) => one).filter((one) => one % 10));
    const near = named.reduce((best, one) => (Math.abs(one - n) < Math.abs(best - n) ? one : best)), off = Math.abs(n - near), at = value(n), right = n > near;
    const why = `Von Strich zu Strich geht es um ${say(step)} weiter. ${off} ${off === 1 ? 'Strich' : 'Striche'} ${right ? 'rechts' : 'links'} von ${say(value(near))}: ${value(near) ? `${say(value(near))} ${right ? '+' : MINUS} ${say(off * step)} = ` : 'Das ist '}${say(at)}.`;
    return showing(tapped(random, 'Auf welche Zahl zeigt der Pfeil?', say(at), [say(2 * value(near) - at), say(at + step), say(at - step)], why), { kind: 'scale', from, step, strokes, named: named.map(value), at, hundredths });
}
export function minusLine(random) {
    const step = pick(random, [1, 2, 5, 10]);
    return pointed(random, { from: -pick(random, [20, 20, 15, 10]) * step, step, strokes: 20 });
}
export function decimalLine(random) {
    const step = pick(random, [10, 10, 1]), strokes = step === 1 ? 10 : 20, begin = step === 1 ? integer(random, 1, 58) : pick(random, [-2, -1, 0, 1, 2, 3, 6]) * 10;
    return pointed(random, { from: begin * 10, step, strokes, hundredths: true });
}

const far = (random, most) => integer(random, 1, most) * (integer(random, 0, 1) ? 1 : -1), point = (x, y) => `(${whole(x)}\u00a0|\u00a0${whole(y)})`;
const apart = (x, y) => (Math.abs(x) === Math.abs(y) ? [x + Math.sign(x), y] : [x, y]); // so that swapped is always wrong
export function gridPoint(random) {
    const [x, y] = apart(far(random, 5), far(random, 3)), side = `${Math.abs(x)} nach ${x > 0 ? 'rechts' : 'links'}`, high = `${Math.abs(y)} nach ${y > 0 ? 'oben' : 'unten'}`;
    return showing(tapped(random, 'Wo liegt der Punkt P?', point(x, y), [point(y, x), pick(random, [point(-x, y), point(x, -y)])], `Geh vom Ursprung aus: ${side}, dann ${high}. Zuerst kommt immer der x‑Wert: P${point(x, y)}.`), { kind: 'plane', x, y, mirror: null, to: null });
}
const MIRRORS = {
    x: ['an der x‑Achse', [1, -1], 'An der x‑Achse bleibt der x‑Wert, und der y‑Wert wechselt das Vorzeichen'], y: ['an der y‑Achse', [-1, 1], 'An der y‑Achse bleibt der y‑Wert, und der x‑Wert wechselt das Vorzeichen'],
    o: ['am Ursprung', [-1, -1], 'Am Ursprung wechseln beide Werte das Vorzeichen'],
};
export function mirroredPoint(random) {
    const [x, y] = apart(far(random, 5), far(random, 3)), mirror = pick(random, Object.keys(MIRRORS)), [where, [u, v], how] = MIRRORS[mirror], to = [x * u, y * v];
    return showing(tapped(random, `Wo liegt P, wenn du den Punkt ${where} spiegelst?`, point(...to), Object.keys(MIRRORS).filter((other) => other !== mirror).map((other) => point(x * MIRRORS[other][1][0], y * MIRRORS[other][1][1])), `${how}: Aus ${point(x, y)} wird ${point(...to)}.`),
        { kind: 'plane', x, y, mirror, to });
}

export function angleRead(random) {
    const degrees = integer(random, 0, 2) ? integer(random, 2, 16) * 10 : integer(random, 2, 15) * 10 + 5, left = integer(random, 0, 2) === 0, kind = degrees === 90 ? 'Das ist ein rechter Winkel' : `Er ist ${degrees < 90 ? 'kleiner' : 'größer'} als ein rechter Winkel`;
    return showing(tapped(random, 'Wie groß ist der Winkel?', `${degrees}°`, [180 - degrees, degrees + 10, degrees - 10].map((one) => `${one}°`), `Eine Linie liegt auf der 0, die rote zeigt ${degrees % 10 ? `mitten zwischen ${degrees - 5} und ${degrees + 5}` : `auf ${degrees}`}: ${degrees}°. ${kind}.`), { kind: 'angle', degrees, left });
}

const divisor = (a, b) => (b ? divisor(b, a % b) : a), fraction = (top, bottom) => { const by = divisor(top, bottom); return `${top / by}/${bottom / by}`; };
export function shownFraction(random) {
    const [of, across] = pick(random, [[3, 0], [4, 0], [5, 0], [6, 0], [8, 0], [10, 0], [12, 0], [6, 3], [8, 4], [10, 5], [12, 4], [15, 5], [20, 5]]), there = pick(random, Array.from({ length: of - 1 }, (_, n) => n + 1).filter((n) => 2 * n !== of));
    const plain = `${there}/${of}`, short = fraction(there, of);
    return showing(tapped(random, 'Wie groß ist der blaue Anteil?', short, [fraction(there, of - there), fraction(of - there, of)], `${there} von ${of} Teilen ${there === 1 ? 'ist' : 'sind'} blau: ${plain}${plain === short ? '' : `, gekürzt ${short}`}.`), { kind: 'share', of, there, across });
}

export function matchTerm(random) {
    const { form, first, more } = pick(random, STICKS), rest = first - more, term = `${more}n + ${rest}`;
    if (integer(random, 0, 1)) {
        const n = integer(random, 5, 20), all = more * n + rest;
        return showing(typed(`Wie viele Hölzchen braucht das ${n}. Bild?`, all, `Das 1. Bild hat ${first}, jedes weitere ${more} mehr: ${first} + ${n - 1} · ${more} = ${all}.`), { kind: 'sticks', form });
    }
    return showing(tapped(random, 'Welcher Term passt?  Hölzchen im n-ten Bild:', term, [`${more}n + ${first}`, pick(random, [`${first}n`, `n + ${more}`, `${first}n + ${rest}`])], `Von Bild zu Bild sind es ${more} mehr, also ${more}n. Beim 1. Bild sind es ${first}, darum noch + ${rest}: ${term}.`), { kind: 'sticks', form });
}

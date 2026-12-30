// Lessons about powers of ten and about roots with something to pull out. A script draws its own numbers and gives the steps in which a dragon shows it (plan.js: round). Pure.
import { decimal, MINUS, whole } from '../../tasks/notation.js';
import { integer, pick } from '../../tasks/chance.js';

const UP = '⁰¹²³⁴⁵⁶', signs = [MINUS];

/** 3,2 · 10⁴ = 32 000 */
export function commaRunsRight(random) {
    const tenths = pick(random, [12, 15, 24, 32, 38, 45, 56, 63, 71, 84, 97]), high = integer(random, 3, 6), front = decimal(10 * tenths), all = whole(tenths * 10 ** (high - 1)), back = random() < 0.4;
    return {
        key: `${front},${high}`,
        steps: [
            { say: `10${UP[high]} ist eine 1 mit Nullen. Wie viele Nullen?`, line: `10${UP[high]} hat _ Nullen.`, answer: high, help: 'Die kleine Zahl oben sagt es.' },
            { say: 'Mal 10 heißt: Das Komma rückt eine Stelle nach rechts. Hier rückt es öfter.', line: `Das Komma rückt _ Stellen.`, answer: high, help: 'So oft, wie Nullen da sind.' },
            { say: 'Wo keine Ziffer mehr steht, kommt eine Null hin.', line: `${front} · 10${UP[high]} = _`, answer: all, help: `Eine Ziffer steht schon hinter dem Komma. Für den Rest brauchst du Nullen.` },
            { say: 'So schreibt man große Zahlen kurz. Vorn bleibt nur eine Ziffer vor dem Komma.', line: `${all} = _ · 10${UP[high]}`, answer: front, help: `Rück das Komma ${high} Stellen zurück nach links.` },
        ],
        alone: back ? { line: `${all} = ${front} · 10 hoch _`, answer: high, help: 'Zähl, wie viele Stellen das Komma rückt.' } : { line: `${front} · 10${UP[high]} = _`, answer: all, help: 'Rück das Komma nach rechts und füll mit Nullen auf.' },
    };
}

/** 0,003 = 3 · 10⁻³ */
export function belowOne(random) {
    const low = integer(random, 2, 5), digit = integer(random, 2, 9), small = `0,${'0'.repeat(low - 1)}${digit}`;
    return {
        key: small,
        given: small,
        steps: [
            { say: `An welcher Stelle hinter dem Komma steht die ${digit}?`, line: `an der _. Stelle`, answer: low, help: 'Zähl die Nullen hinter dem Komma und eins weiter.' },
            { say: `Aus ${digit} wird diese Zahl, wenn das Komma nach links rückt. Wie weit?`, line: `Es rückt _ Stellen.`, answer: low, help: `Bei der ${digit} steht das Komma zuerst ganz hinten.` },
            { say: 'Nach links heißt: Die Hochzahl bekommt ein Minus.', line: `${small} = ${digit} · 10 hoch _`, answer: `${MINUS}${low}`, signs, help: 'Die Zahl ist kleiner als 1. Darum steht oben ein Minus.' },
        ],
        alone: { line: `${small} = ${digit} · 10 hoch _`, answer: `${MINUS}${low}`, signs, help: 'Zähl die Stellen und denk an das Minus.' },
    };
}

/** √72 = 6 · √2 */
export function squareComesOut(random) {
    const root = integer(random, 2, 6), under = pick(random, [2, 3, 5, 7]), square = root * root, all = square * under, more = integer(random, 2, 5);
    return {
        key: `√${all}`,
        given: `√${all}`,
        steps: [
            { say: `${all} ist keine Quadratzahl. Aber es steckt eine darin. Welche?`, line: `${all} = _ · ${under}`, answer: square, help: `Teile ${all} durch ${under}.` },
            { say: 'Aus der Quadratzahl kannst du die Wurzel ziehen.', line: `√${square} = _`, answer: root, help: `Welche Zahl mal sich selbst ist ${square}?` },
            { say: `Diese Zahl darf heraus. Die ${under} bleibt unter der Wurzel.`, line: `√${all} = _ · √${under}`, answer: root, help: 'Du hast sie gerade ausgerechnet.' },
            { say: 'Gleiche Wurzeln zählst du zusammen wie Äpfel.', line: `${root} · √${under} + ${more} · √${under} = _ · √${under}`, answer: root + more, help: `Es sind ${root} und noch ${more} von derselben Sorte.` },
        ],
        alone: { line: `√${all} = _ · √${under}`, answer: root, help: 'Such die Quadratzahl, die darin steckt.' },
    };
}

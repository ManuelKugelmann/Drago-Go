// Lessons for classes 1 to 5 about what numbers are used for: even and odd, riddles, change, units, large numbers. A script draws its own numbers and gives the steps in which a dragon shows it (plan.js: round). Pure.
import { MINUS, whole } from '../../tasks/notation.js';
import { integer, pick } from '../../tasks/chance.js';

const EVEN = ['gerade', 'ungerade'];
const jumps = (from, steps, asked) => ({ figure: { kind: 'line', from, jumps: steps, hint: { asked }, asked } });

/** Two rows that are equally long, or one berry too many; from class 2 on the last digit tells it. */
export function twoRows(random, grade) {
    const half = integer(random, 3, 9), rest = integer(random, 0, 1), all = 2 * half + rest, large = grade > 1 ? 10 * integer(random, 2, 9) + integer(random, 0, 9) : all;
    const kind = (number) => ({ answer: EVEN[number % 2], wrong: [EVEN[1 - (number % 2)]] });
    return {
        key: `${all},${large}`,
        steps: [
            { say: `${all} Beeren sollen in zwei gleiche Reihen. Bleibt eine übrig?`, draw: { figure: { kind: 'rows', of: half, groups: [1, 1], says: ['', ''], ...(rest && { rest, says: ['', '', ''] }) } }, line: `${all}: eine übrig? _`, answer: rest ? 'ja' : 'nein', wrong: [rest ? 'nein' : 'ja'], help: 'Schau, ob ganz unten noch eine Beere liegt.' },
            { say: `Geht es auf, ist die Zahl gerade. Bleibt eine übrig, ist sie ungerade. Wie ist die ${all}?`, line: `${all} ist _`, ...kind(all), help: 'Bleibt eine Beere übrig oder nicht?' },
            ...(grade > 1 ? [{ say: 'Bei großen Zahlen genügt die letzte Ziffer. Bei 0, 2, 4, 6 und 8 geht es auf.', draw: null, line: `${large} ist _`, ...kind(large), help: 'Schau nur auf die Ziffer ganz hinten.' }] : []),
        ],
        alone: { line: `${large} ist _`, ...kind(large), help: grade > 1 ? 'Schau nur auf die Ziffer ganz hinten.' : 'Stell dir zwei gleiche Reihen vor. Bleibt eine übrig?' },
    };
}

/** What was done to the hidden number is taken back. */
export function wayBack(random, grade) {
    const times = grade > 2 && random() < 0.5, up = random() < 0.5, by = integer(random, 3, 9), x = times ? integer(random, 3, 9) : integer(random, grade > 2 ? 110 : 12, grade > 2 ? 400 : 60);
    const [sign, back] = times ? ['·', ':'] : up ? ['+', MINUS] : [MINUS, '+'], done = times ? x * by : up ? x + by : x - by;
    return {
        key: `${x}${sign}${by}`,
        steps: [
            { say: 'Bei einem Rätsel ist die erste Zahl versteckt. Rechne rückwärts, dann findest du sie.', line: `? ${sign} ${by} = ${done}`, once: true },
            { say: `Mit der versteckten Zahl wurde ${sign} ${by} gerechnet. Was macht das rückgängig?`, line: 'zurück mit _', answer: `${back} ${by}`, wrong: [`${sign} ${by}`], help: 'Plus und Minus heben sich auf. Mal und Geteilt auch.' },
            { say: `Fang bei der ${done} an und rechne zurück.`, line: `${done} ${back} ${by} = _`, answer: x, help: times ? `${by} mal wie viel ist ${done}?` : `Geh von der ${done} aus ${by} Schritte ${up ? 'zurück' : 'weiter'}.` },
            { say: 'Mach die Probe: Setz deine Zahl vorn ein.', line: `${x} ${sign} ${by} = _`, answer: done, help: 'Es muss dasselbe herauskommen wie im Rätsel.', once: true },
        ],
        alone: { line: `? ${sign} ${by} = ${done}\n? = _`, answer: x, help: `Rechne rückwärts, also mit „${back}“.` },
    };
}

/** From the price up to the note: change as it is counted out at a till. */
export function backMoney(random) {
    const tens = integer(random, 0, 3), ones = integer(random, 2, 8), price = 10 * tens + ones, next = 10 * (tens + 1), note = pick(random, [20, 50].filter((one) => one > next)), first = next - price, second = note - next;
    return {
        key: `${price},${note}`,
        steps: [
            { say: `Es kostet ${price} €, und du zahlst mit ${note} €. Zähl vom Preis hoch: erst bis zum nächsten Zehner.`, draw: jumps(price, [first, second], 'way'), line: `${price} € + _ € = ${next} €`, answer: first, help: `Wie viele fehlen von ${ones} bis 10?` },
            { say: 'Und von dort bis zu deinem Schein?', line: `${next} € + _ € = ${note} €`, answer: second, help: 'Zähl in Zehnern weiter.' },
            { say: 'Beide Stücke zusammen sind dein Rückgeld.', line: `${first} € + ${second} € = _ €`, answer: first + second, help: 'Erst die Zehner, dann die Einer.' },
        ],
        alone: { say: `Und jetzt ganz allein! Es kostet ${price} €, und du zahlst mit ${note} €.`, line: 'Rückgeld: _ €', answer: note - price, help: 'Zähl vom Preis aus hoch bis zu deinem Schein.' },
    };
}

const UNITS = { lengths: [['m', 'cm', 100, 'Ein Meter hat'], ['cm', 'mm', 10, 'Ein Zentimeter hat'], ['km', 'm', 1000, 'Ein Kilometer hat']], weights: [['kg', 'g', 1000, 'Ein Kilogramm hat']], litres: [['l', 'ml', 1000, 'Ein Liter hat']] };
/** 3 m 25 cm: everything in the small unit. */
const allSmall = (kind) => {
    const script = function intoTheSmall(random) {
        const [big, small, size, says] = pick(random, UNITS[kind]), many = integer(random, 2, 9), rest = size > 10 ? integer(random, 1, 9) * (size / 10) + (size === 100 ? integer(random, 0, 9) : 0) : integer(random, 1, 9);
        return {
            key: `${many}${big}${rest}`,
            steps: [
                { say: `${says} ${whole(size)} ${small}. Wie viele sind es bei ${many} ${big}?`, line: `${many} ${big} = _ ${small}`, answer: whole(many * size), help: `Rechne ${many} mal ${whole(size)}.` },
                { say: `Jetzt kommen die ${rest} ${small} dazu.`, line: `${whole(many * size)} ${small} + ${rest} ${small} = _ ${small}`, answer: whole(many * size + rest), help: 'Schau, an welche Stelle jede Ziffer gehört.' },
            ],
            alone: { line: `${many} ${big} ${rest} ${small} = _ ${small}`, answer: whole(many * size + rest), help: `${says} ${whole(size)} ${small}.` },
        };
    };
    return script;
};
export const smallLengths = allSmall('lengths'), smallWeights = allSmall('weights'), smallLitres = allSmall('litres');

/** 340 000 + 250 000: the thousands are reckoned like small numbers. */
export function inThousands(random) {
    const up = random() < 0.5, one = 10 * integer(random, 12, 45), other = 10 * integer(random, 11, 40), [a, b] = up ? [one, other] : [one + other, other], sum = up ? a + b : a - b, sign = up ? '+' : MINUS, long = (number) => whole(number * 1000);
    return {
        key: `${a}${sign}${b}`,
        steps: [
            { say: 'Eine lange Zahl liest du in Dreierpäckchen. Was vor der Lücke steht, sind die Tausender.', line: `${long(a)} = _ Tausend`, answer: a, help: 'Deck die letzten drei Ziffern zu.' },
            { say: 'Rechne nur mit den Tausendern.', line: `${a} ${sign} ${b} = _`, answer: sum, help: up ? 'Erst die Hunderter, dann die Zehner.' : 'Erst die Hunderter weg, dann die Zehner.' },
            { say: 'Jetzt kommen die drei Nullen wieder dazu.', line: `${long(a)} ${sign} ${long(b)} = _`, answer: long(sum), help: `Häng drei Nullen an die ${sum}.` },
        ],
        alone: { line: `${long(a)} ${sign} ${long(b)} = _`, answer: long(sum), help: 'Rechne erst nur mit den Tausendern.' },
    };
}

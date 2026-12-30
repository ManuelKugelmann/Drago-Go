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
            { say: `Leg ${all} Beeren in zwei gleich lange Reihen. Bleibt eine übrig?`, draw: { figure: { kind: 'rows', of: half, groups: [1, 1], says: ['', ''], ...(rest && { rest, says: ['', '', ''] }) } }, line: `${all}: eine übrig? _`, answer: rest ? 'ja' : 'nein', wrong: [rest ? 'nein' : 'ja'], help: 'Schau, ob ganz unten noch eine Beere liegt.' },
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
        given: `? ${sign} ${by} = ${done}`,
        steps: [
            { say: 'Bei einem Rätsel ist die erste Zahl versteckt. Rechne rückwärts, dann findest du sie.', once: true },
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
            { say: `Es kostet ${price} €, und du zahlst mit ${note} €. Zähl vom Preis hoch: erst bis zum nächsten Zehner.`, draw: jumps(price, [first, second], 0), line: `${price} € + _ € = ${next} €`, answer: first, help: `Wie viele fehlen von ${ones} bis 10?` },
            { say: 'Und von dort bis zu deinem Schein?', draw: jumps(price, [first, second], 1), line: `${next} € + _ € = ${note} €`, answer: second, help: 'Zähl in Zehnern weiter.' },
            { say: 'Beide Stücke zusammen sind dein Rückgeld.', draw: jumps(price, [first, second]), line: `${first} € + ${second} € = _ €`, answer: first + second, help: 'Erst die Zehner, dann die Einer.' },
        ],
        alone: { given: `Preis: ${price} €, Schein: ${note} €`, say: 'Und jetzt ganz allein!', line: 'Rückgeld: _ €', answer: note - price, help: 'Zähl vom Preis aus hoch bis zu deinem Schein.' },
    };
}

const UNITS = { lengths: [['m', 'cm', 100, 'Ein Meter hat'], ['cm', 'mm', 10, 'Ein Zentimeter hat'], ['km', 'm', 1000, 'Ein Kilometer hat']], weights: [['kg', 'g', 1000, 'Ein Kilogramm hat']], litres: [['l', 'ml', 1000, 'Ein Liter hat']] };
/** 3 m 25 cm: everything in the small unit. */
const allSmall = (kind) => {
    const script = function intoTheSmall(random) {
        const [big, small, size, says] = pick(random, UNITS[kind]), many = integer(random, 2, 9), rest = size > 10 ? integer(random, 1, 9) * (size / 10) + (size === 100 ? integer(random, 0, 9) : 0) : integer(random, 1, 9);
        return {
            key: `${many}${big}${rest}`,
            given: `${many} ${big} ${rest} ${small} = ? ${small}`,
            steps: [
                { say: `${says} ${whole(size)} ${small}. Wie viele sind es bei ${many} ${big}?`, line: `${many} ${big} = _ ${small}`, answer: whole(many * size), help: `Rechne ${many} mal ${whole(size)}.` },
                { say: `Jetzt kommen noch die ${rest} ${small} dazu.`, line: `${whole(many * size)} ${small} + ${rest} ${small} = _ ${small}`, answer: whole(many * size + rest), help: 'Schau, an welche Stelle jede Ziffer gehört.' },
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

const TALES = { // what happens, a first guess, which one is right, what is asked in the end, the way back
    [MINUS]: [(a, b) => `Auf der Wiese sitzen ${a} Drachen. ${b} fliegen weg.`, (a) => `Sind es danach mehr oder weniger als ${a}?`, 'weniger', 'Es bleiben _ Drachen.', (a, b) => `${a - b} + ${b}`],
    '+': [(a, b) => `Im Korb liegen ${a} Beeren. Du legst ${b} dazu.`, (a) => `Sind es danach mehr oder weniger als ${a}?`, 'mehr', 'Es sind _ Beeren.', (a, b) => `${a + b} ${MINUS} ${b}`],
    '·': [(a, b) => `${a} Drachen tragen je ${b} Kristalle.`, (a, b) => `Sind es zusammen mehr oder weniger als ${b}?`, 'mehr', 'Zusammen: _ Kristalle', (a, b) => `${a * b} : ${b}`],
    ':': [(a, b) => `${a} Äpfel werden gerecht an ${b} Drachen verteilt.`, (a) => `Bekommt jeder mehr oder weniger als ${a}?`, 'weniger', 'Jeder bekommt _ Äpfel.', (a, b) => `${a / b} · ${b}`],
};
/** What a story in words is about: more or less, which sum, what comes out. */
export function whatHappens(random, grade) {
    const tale = (sign) => {
        const [small, many] = [integer(random, 3, 9), integer(random, 3, 9)], a = grade > 2 ? 10 * integer(random, 12, 60) + integer(random, 1, 9) : integer(random, 31, 60), b = grade > 2 ? 10 * integer(random, 3, 9) + integer(random, 1, 9) : integer(random, 4, 19);
        const [one, other] = { '·': [small, many], ':': [small * many, small] }[sign] ?? [a, b], right = { '·': one * other, ':': one / other, '+': one + other, [MINUS]: one - other }[sign], [told, guess, way, end, back] = TALES[sign];
        return { sign, one, other, right, told: told(one, other), guess: guess(one, other), way, end, back: back(one, other) };
    };
    const signs = grade > 2 ? [MINUS, '+', '·', ':'] : [MINUS, '+', '·'], first = pick(random, signs), it = tale(first), next = tale(pick(random, signs)), sums = signs.filter((sign) => sign !== first), against = { [MINUS]: '+', '+': MINUS, '·': '+', ':': '·' }[first];
    return {
        key: `${it.one}${first}${it.other}`,
        steps: [
            { say: `${it.told} ${it.guess}`, line: 'Ich glaube: _', answer: it.way, wrong: [it.way === 'mehr' ? 'weniger' : 'mehr'], help: 'Lies noch einmal, was passiert.' },
            { say: 'Welche Rechnung gehört dazu?', line: 'Rechnung: _', answer: `${it.one} ${first} ${it.other}`, wrong: [against, sums.find((sign) => sign !== against)].filter((sign) => sign !== MINUS || it.one > it.other).map((sign) => `${it.one} ${sign} ${it.other}`), help: { [MINUS]: 'Es gehen welche weg.', '+': 'Es kommen welche dazu.', '·': 'Jeder hat gleich viele.', ':': 'Alle bekommen gleich viel.' }[first] },
            { say: 'Jetzt rechne.', line: `${it.one} ${first} ${it.other} = _`, answer: it.right, help: { [MINUS]: 'Erst die Zehner weg, dann die Einer.', '+': 'Erst die Zehner dazu, dann die Einer.', '·': `Zähl ${it.one}-mal die ${it.other}.`, ':': `${it.other} mal wie viel ist ${it.one}?` }[first] },
            { say: 'Passt das zur Geschichte? Rechne rückwärts.', line: `${it.back} = _`, answer: it.one, help: 'Es muss wieder eine Zahl aus der Geschichte herauskommen.', once: true },
        ],
        alone: { given: next.told, say: 'Und jetzt ganz allein!', line: next.end, answer: next.right, help: 'Überleg zuerst: Wird es mehr oder weniger?' },
    };
}

/** ¼ km, ½ kg, ¾ l: the unit cut into equal parts. */
export function pieceOfAUnit(random) {
    const [name, small, all] = pick(random, [['km', 'm', 1000], ['kg', 'g', 1000], ['l', 'ml', 1000], ['m', 'cm', 100], ['h', 'min', 60]]), quarter = all / 4, half = all / 2, [sign, value] = pick(random, [['¼', quarter], ['½', half], ['¾', 3 * quarter]]);
    return {
        key: `${name}${sign}`,
        steps: [
            { say: `Fang mit dem Ganzen an: Wie viele ${small} hat 1 ${name}?`, line: `1 ${name} = _ ${small}`, answer: whole(all), help: { kg: 'Eine Tafel Schokolade wiegt 100 g. Zehn Tafeln wiegen 1 kg.', km: 'Eine Runde auf dem Sportplatz ist 400 m lang. Zweieinhalb Runden sind 1 km.', l: 'Es ist wie bei Kilogramm und Gramm.', m: 'Denk an das lange Lineal an der Tafel.', h: 'So weit geht der große Zeiger einmal herum.' }[name], once: true },
            { say: '½ heißt: in 2 gleiche Teile schneiden und einen nehmen.', line: `½ ${name} = _ ${small}`, answer: half, help: `Rechne ${whole(all)} : 2.` },
            { say: '¼ heißt: in 4 gleiche Teile schneiden und einen nehmen. Das ist die Hälfte von der Hälfte.', line: `¼ ${name} = _ ${small}`, answer: quarter, help: `Rechne ${half} : 2.` },
            { say: '¾ sind drei von diesen vier Teilen.', line: `¾ ${name} = _ ${small}`, answer: 3 * quarter, help: `Rechne ${half} + ${quarter}.` },
        ],
        alone: { line: `${sign} ${name} = _ ${small}`, answer: value, help: 'Unter dem Strich steht, in wie viele Teile du schneidest.' },
    };
}

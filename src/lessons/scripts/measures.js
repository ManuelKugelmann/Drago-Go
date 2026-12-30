// Lessons about clock, money, time and lengths. A script draws its own numbers and gives the steps in which a dragon shows it (plan.js: round). Pure.
import { flatFigure } from '../../tasks/shape-figures.js';
import { integer, pick } from '../../tasks/chance.js';

const two = (number) => String(number).padStart(2, '0');
const dial = (hour, minute, fine = false) => ({ seen: { kind: 'dial', hour, minute, fine }, solved: false });

/** Class 1: the full hour. */
export function fullHour(random) {
    const hour = integer(random, 1, 11);
    return {
        key: `${hour}`,
        steps: [
            { say: 'Der kleine, dicke Zeiger zeigt die Stunde. Auf welche Zahl zeigt er?', draw: dial(hour, 0), line: 'kleiner Zeiger: _', answer: hour, help: 'Such den kurzen, dicken Zeiger und lies die Zahl an seiner Spitze.' },
            { say: 'Der große Zeiger steht oben auf der 12. Dann ist die Stunde voll. Wie spät ist es?', line: 'Es ist _ Uhr', answer: hour, help: 'Es ist die Zahl, auf die der kleine Zeiger zeigt.' },
        ],
        alone: { draw: dial(hour, 0), line: 'Es ist _ Uhr', answer: hour, help: 'Schau auf den kleinen Zeiger.' },
    };
}

/** Class 2: half past, which is said by the hour that comes. */
export function halfPast(random) {
    const hour = integer(random, 1, 11);
    return {
        key: `${hour}`,
        steps: [
            { say: `Der kleine Zeiger ist an der ${hour} vorbei. Zu welcher Zahl ist er unterwegs?`, draw: dial(hour, 30), line: `von der ${hour} zur _`, answer: hour + 1, help: `Welche Zahl kommt nach der ${hour}?` },
            { say: 'Der große steht auf der 6: Er ist halb herum. Man nennt schon die Stunde, die kommt.', line: 'Es ist halb _', answer: hour + 1, help: 'Zu welcher Zahl ist der kleine Zeiger unterwegs?' },
        ],
        alone: { draw: dial(hour, 30), line: 'Es ist halb _', answer: hour + 1, help: 'Nimm die Zahl, zu der der kleine Zeiger unterwegs ist.' },
    };
}

/** From class 3 on: every minute, and the afternoon. */
export function toTheMinute(random) {
    const hour = integer(random, 1, 11), at = pick(random, [1, 2, 3, 4, 5, 7, 8, 9, 10, 11]), later = random() < 0.5, told = `${later ? hour + 12 : hour}:${two(5 * at)}`, day = `${later ? 'nach' : 'vor'} 12 Uhr mittags`;
    return {
        key: `${hour}:${at}`,
        steps: [
            { say: 'Der kleine Zeiger zeigt die Stunde. An welcher Zahl ist er zuletzt vorbeigekommen?', draw: dial(hour, 5 * at, true), line: 'Stunde: _', answer: hour, help: 'Er läuft rechtsherum. Nimm die Zahl, die schon hinter ihm liegt.' },
            { say: `Der große steht auf der ${at}. Von Zahl zu Zahl sind es 5 Minuten. Wie viele sind es bis hier?`, line: `${at} · 5 = _`, answer: 5 * at, help: 'Geh von der 12 an von Zahl zu Zahl und zähl in Fünfern.' },
            ...(later ? [{ say: 'Es ist nach 12 Uhr mittags. Da kommen zu den Stunden 12 dazu.', line: `${hour} + 12 = _`, answer: hour + 12, help: `Von 12 aus noch ${hour} weiter.` }] : []),
            { say: `Es ist ${day}. Wie spät ist es also?`, line: '_ Uhr', answer: told, help: 'Erst die Stunde, dann die Minuten.' },
        ],
        alone: { say: `Und jetzt ganz allein! Es ist ${day}. Wie spät ist es?`, draw: dial(hour, 5 * at, true), line: '_ Uhr', answer: told, help: later ? 'Nach dem Mittag kommen zu den Stunden 12 dazu.' : 'Erst der kleine Zeiger, dann der große in Fünferschritten.' },
    };
}

/** The largest first, then what lies beside it. */
export function largestFirst(random, grade) {
    const big = pick(random, grade < 2 ? [5, 10] : [10, 20, 50]), coins = pick(random, [[2, 1], [2, 2], [2, 2, 1], [1, 1, 2]]), rest = coins.reduce((sum, one) => sum + one), pieces = [big, ...coins].map((euros) => 100 * euros), money = { seen: { kind: 'money', pieces }, solved: false };
    return {
        key: pieces.join(),
        steps: [
            { say: 'Such zuerst das Größte heraus. Wie viel Euro ist der Schein wert?', draw: money, line: 'Schein: _ €', answer: big, help: 'Die Zahl steht auf dem Schein.' },
            { say: 'Zähl jetzt alle Münzen zusammen.', line: 'Münzen: _ €', answer: rest, help: 'Auf jeder Münze steht, wie viel sie wert ist.' },
            { say: 'Und nun beides zusammen!', line: `${big} € + ${rest} € = _ €`, answer: big + rest, help: `Zähl von ${big} aus weiter.` },
        ],
        alone: { say: 'Und jetzt ganz allein! Wie viel Geld ist das?', draw: money, line: '_ €', answer: big + rest, help: 'Fang mit dem Schein an und zähl die Münzen dazu.' },
    };
}

const clock = (minutes) => `${Math.floor(minutes / 60)}:${two(minutes % 60)}`;
/** From one time to another: first to the full hour. */
export function overTheHour(random, grade) {
    const pace = grade > 3 ? 5 : 10, hour = integer(random, 8, 18), gap = integer(random, 1, 40 / pace) * pace, rest = integer(random, 1, 40 / pace) * pace, full = 60 * hour, [start, end] = [full - gap, full + rest], way = (...jumps) => ({ figure: { kind: 'line', from: start, jumps, asked: 'way', clock: true } });
    return {
        key: `${start}-${end}`,
        steps: [
            { say: `Von ${clock(start)} Uhr bis ${clock(end)} Uhr: Geh erst bis zur vollen Stunde. Wie viele Minuten sind das?`, draw: way(gap), line: `${clock(start)} bis ${clock(full)}: _ min`, answer: gap, help: 'Eine Stunde hat 60 Minuten. Wie viele fehlen noch?' },
            { say: 'Und von der vollen Stunde bis zum Ende?', draw: { figure: { kind: 'line', from: full, jumps: [rest], asked: 'way', clock: true } }, line: `${clock(full)} bis ${clock(end)}: _ min`, answer: rest, help: 'Das sind die Minuten hinter dem Doppelpunkt.' },
            { say: 'Zähl beide Stücke zusammen.', draw: { figure: { kind: 'line', from: start, jumps: [gap, rest], clock: true } }, line: `${gap} min + ${rest} min = _ min`, answer: gap + rest, help: 'Erst die Zehner, dann die Einer.' },
        ],
        alone: { line: `${clock(start)} bis ${clock(end)}: _ min`, answer: gap + rest, help: `Geh erst bis ${clock(full)} Uhr.` },
    };
}

const sides = (a, h) => ({ figure: flatFigure('rectangle', { a, h }, { a: `${a} cm`, h: `${h} cm` }, { sides: true }) });
/** Once around: one long and one short side, and that twice. */
export function onceAround(random) {
    const h = integer(random, 2, 6), a = integer(random, h + 1, 9);
    return {
        key: `${a}x${h}`,
        steps: [
            { say: 'Der Umfang ist der Weg einmal außen herum. Geh erst eine lange und eine kurze Seite entlang.', draw: sides(a, h), line: `${a} cm + ${h} cm = _ cm`, answer: a + h, help: 'Die Längen stehen am Rechteck.' },
            { say: 'Das war der halbe Weg. Die anderen beiden Seiten sind genauso lang.', line: `2 · ${a + h} cm = _ cm`, answer: 2 * (a + h), help: `Verdopple die ${a + h}.` },
        ],
        alone: { say: 'Und jetzt ganz allein! Wie lang ist der Umfang?', draw: sides(a, h), line: 'Umfang: _ cm', answer: 2 * (a + h), help: 'Zähl alle vier Seiten zusammen.' },
    };
}

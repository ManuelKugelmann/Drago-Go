// Lessons about per cent with money: tax on top, back to the price before, interest for a year, for months, and on interest. A script draws its own numbers and gives the steps in which a dragon shows it (plan.js: round). Pure.
import { decimal, MINUS, whole } from '../../tasks/notation.js';
import { integer, pick } from '../../tasks/chance.js';

/** 300 € without tax are 357 € with it, in two steps or in one. */
export function taxOnTop(random) {
    const tax = pick(random, [7, 19]), one = integer(random, 2, 9), net = 100 * one, gross = net + tax * one;
    return {
        key: `${tax}%${net}`,
        given: `ohne Steuer ${net} €, Steuer ${tax} %`,
        steps: [
            { say: 'Der Preis ohne Steuer heißt netto. Er ist das Ganze, also 100 %. Wie viel ist 1 %?', line: `${net} € : 100 = _ €`, answer: one, help: 'Durch 100 teilen: Zwei Nullen fallen weg.' },
            { say: `Die Steuer sind ${tax} %.`, line: `${tax} · ${one} € = _ €`, answer: tax * one, help: `Nimm 1 % genau ${tax}-mal.` },
            { say: 'Mit der Steuer heißt der Preis brutto.', line: `${net} € + ${tax * one} € = _ €`, answer: gross, help: 'Die Steuer kommt oben drauf.' },
            { say: `Es geht auch in einem Schritt: Aus 100 % werden ${100 + tax} %. Womit nimmst du mal?`, line: `${net} € · _ = ${gross} €`, answer: decimal(100 + tax), wrong: [decimal(tax), String(tax)], help: 'So viele Hundertstel, wie es jetzt Prozent sind.' },
        ],
        alone: { line: `netto ${net} €, Steuer ${tax} %\nbrutto: _ €`, answer: gross, help: 'Erst 1 %, dann die Steuer, dann dazuzählen.' },
    };
}

/** 20 % off, and 64 € are left: what did it cost before? */
export function backToBefore(random) {
    const off = pick(random, [10, 20, 30, 40]), left = 100 - off, tenth = integer(random, 2, 12), now = (tenth * left) / 10;
    return {
        key: `${off}%${now}`,
        given: `${off} % Rabatt, jetzt ${now} €`,
        steps: [
            { say: 'Der alte Preis war 100 %. Wie viel Prozent davon sind noch übrig?', line: `100 % ${MINUS} ${off} % = _ %`, answer: left, help: 'Zieh den Rabatt ab.' },
            { say: `${now} € sind also ${left} % vom alten Preis. Wie viel sind 10 %?`, line: `${now} € : ${left / 10} = _ €`, answer: tenth, help: `In ${left} % stecken ${left / 10}-mal 10 %.` },
            { say: 'Der alte Preis ist zehnmal so viel.', line: `10 · ${tenth} € = _ €`, answer: 10 * tenth, help: '10 % mal 10 sind 100 %.' },
            { say: `Darf man auch einfach ${off} % auf den neuen Preis draufschlagen?`, line: '_', answer: 'nein', wrong: ['ja'], help: 'Die Prozente gehören zum alten Preis. Der war höher.', once: true },
        ],
        alone: { line: `Nach ${off} % Rabatt: ${now} €\nvorher: _ €`, answer: 10 * tenth, help: `Der neue Preis ist nicht 100 %, sondern ${left} %.` },
    };
}

/** 3 % of 500 € in a year, and the way back to the rate. */
export function forAYear(random) {
    const hundreds = integer(random, 3, 12), saved = 100 * hundreds, rate = integer(random, 2, 6), other = pick(random, [2, 3, 4, 5, 6].filter((one) => one !== rate)), year = hundreds * rate, turned = random() < 0.4, given = `Du sparst ${whole(saved)} €. Zinssatz: ${rate} %`;
    return {
        key: `${saved},${rate}`,
        given,
        steps: [
            { say: 'Die Bank leiht sich dein Geld. Dafür bekommst du Zinsen. Wie viel ist 1 % von deinem Geld?', line: `${whole(saved)} € : 100 = _ €`, answer: hundreds, help: 'Durch 100 teilen: Zwei Nullen fallen weg.' },
            { say: `Der Zinssatz sagt, wie viel Prozent es in einem Jahr gibt. Hier sind es ${rate} %.`, line: `${rate} · ${hundreds} € = _ €`, answer: year, help: `Nimm 1 % genau ${rate}-mal.` },
            { say: `Eine andere Bank zahlt dir für dasselbe Geld ${hundreds * other} € im Jahr. Wie hoch ist ihr Zinssatz?`, line: `${hundreds * other} : ${hundreds} = _ %`, answer: other, help: `Wie oft passt 1 %, also ${hundreds} €, hinein?` },
        ],
        alone: turned ? { given: `${whole(saved)} € gespart, ${year} € Zinsen im Jahr`, line: 'Zinssatz: _ %', answer: rate, help: 'Rechne erst 1 % vom Geld aus.' } : { given, line: 'Zinsen in einem Jahr: _ €', answer: year, help: 'Rechne erst 1 % vom Geld aus.' },
    };
}

/** The year, one month of it, and as many as it lay there. */
export function monthByMonth(random) {
    const dozens = integer(random, 1, 4), saved = 1200 * dozens, rate = pick(random, [2, 3, 4, 5]), months = pick(random, [3, 4, 5, 7, 8, 9]), month = dozens * rate, year = 12 * month, given = `${whole(saved)} € zu ${rate} %, ${months} Monate lang`;
    return {
        key: `${saved},${rate},${months}`,
        given,
        steps: [
            { say: 'Der Zinssatz gilt immer für ein ganzes Jahr. Rechne zuerst das aus.', line: `${rate} % von ${whole(saved)} € = _ €`, answer: year, help: `1 % ist ${12 * dozens} €.` },
            { say: 'Das Jahr hat 12 Monate. Wie viel gibt es für einen?', line: `${year} € : 12 = _ €`, answer: month, help: `12 mal wie viel ist ${year}?` },
            { say: `Dein Geld liegt ${months} Monate da.`, line: `${months} · ${month} € = _ €`, answer: months * month, help: 'Jeder Monat bringt gleich viel.' },
        ],
        alone: { given, line: 'Zinsen: _ €', answer: months * month, help: 'Erst das Jahr, dann ein Monat, dann alle Monate.' },
    };
}

/** In the second year the interest of the first one earns, too. */
export function interestOnInterest(random) {
    const ten = integer(random, 1, 3), saved = 10_000 * ten, rate = pick(random, [2, 3, 4, 5, 10]), first = (saved * rate) / 100, then = saved + first, second = (then * rate) / 100, given = `${whole(saved)} € zu ${rate} %, zwei Jahre lang`;
    return {
        key: `${saved},${rate}`,
        given,
        steps: [
            { say: 'Wie viele Zinsen gibt es im ersten Jahr?', line: `${rate} % von ${whole(saved)} € = _ €`, answer: whole(first), help: `1 % ist ${100 * ten} €.` },
            { say: 'Du holst sie nicht ab. Wie viel liegt jetzt auf der Bank?', line: `${whole(saved)} € + ${whole(first)} € = _ €`, answer: whole(then), help: 'Zähl die Zinsen dazu.' },
            { say: 'Im zweiten Jahr gibt es Zinsen auf alles, auch auf die Zinsen.', line: `${rate} % von ${whole(then)} € = _ €`, answer: whole(second), help: `1 % ist ${then / 100} €.` },
            { say: 'Es ist mehr als im ersten Jahr. Wie viel hast du am Ende?', line: `${whole(then)} € + ${whole(second)} € = _ €`, answer: whole(then + second), help: 'Zähl auch die neuen Zinsen dazu.' },
        ],
        alone: { given, line: 'nach 2 Jahren: _ €', answer: whole(then + second), help: 'Rechne Jahr für Jahr. Im zweiten liegt schon mehr da.' },
    };
}

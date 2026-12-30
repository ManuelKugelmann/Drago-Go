// Lessons about written arithmetic, in the words and forms of the Bavarian primary school (ISB: "Einführung der schriftlichen Subtraktion", "Verbindliche Verfahren und Endformen des
// schriftlichen Rechnens"). The sheet on the page (written-sheets.js) grows with every step; the child writes its last sum on it alone, the ones first. Pure.
import { integer, pick } from '../../tasks/chance.js';
import { MINUS, whole } from '../../tasks/notation.js';
import { carried, divideSheet, divided, gives, minusSheet, plusSheet, rowsSheet, timesSheet } from '../../tasks/written-sheets.js';
import { timesSteps, unbundled } from '../../tasks/written-why.js';

const sheet = (seen, solved = false) => ({ seen, solved });
const digitsOf = (number) => [...String(number)].reverse().map(Number);
const until = (draw, good) => { let one = draw(); while (!good(one)) one = draw(); return one; };
const rounded = (number, to = 100) => Math.round(number / to) * to;

/** 268 + 417 */
export function onesFirst(random) {
    const draw = () => until(() => [integer(random, 120, 690), integer(random, 110, 690)], ([a, b]) => a + b < 1000 && carried(a, b, 1) && b % 10 && Math.abs(rounded(a) + rounded(b) - a - b) < 60);
    const [a, b] = draw(), [c, d] = draw(), [upper, lower] = [digitsOf(a), digitsOf(b)], ones = upper[0] + lower[0], more = carried(a, b, 2), tens = upper[1] + lower[1] + 1;
    return {
        key: `${a}+${b}`,
        given: `${a} + ${b}`,
        keep: 1,
        steps: [
            { say: 'Einer stehen unter Einern, Zehner unter Zehnern. Wir fangen rechts an, bei den Einern.', draw: sheet(plusSheet(a, b, 0)), line: `${upper[0]} + ${lower[0]} = _`, answer: ones, help: 'Das sind die beiden Ziffern ganz rechts.' },
            { say: `An jeder Stelle ist nur Platz für eine Ziffer. Welche Ziffer von ${ones} kommt zu den Einern?`, line: 'Einer: _', answer: ones % 10, help: 'Der Zehner darf nicht mit hinein. Was steht dahinter?' },
            { say: 'Der Zehner wandert als kleine 1 nach links. Dort zählt er mit.', draw: sheet(plusSheet(a, b, 1)), line: `${upper[1]} + ${lower[1]} + 1 = _`, answer: tens, help: `Rechne erst ${upper[1]} + ${lower[1]}, dann noch 1 dazu.` },
            { say: more ? 'Wieder zu viel für eine Stelle: Die hintere Ziffer schreibst du hin, die 1 wandert zu den Hundertern.' : 'Das passt in eine Stelle. Jetzt fehlen nur noch die Hunderter.', draw: sheet(plusSheet(a, b, 2)), line: `${upper[2]} + ${lower[2]}${more ? ' + 1' : ''} = _`, answer: upper[2] + lower[2] + more, help: more ? 'Vergiss die kleine 1 nicht.' : 'Das sind die beiden Ziffern ganz links.' },
            { say: `Prüf mit runden Zahlen, ob ${a + b} stimmen kann.`, draw: sheet(plusSheet(a, b)), line: `${rounded(a)} + ${rounded(b)} = _`, answer: rounded(a) + rounded(b), help: 'Rechne nur mit den Hundertern.', once: true },
        ],
        alone: { line: `${c} + ${d} = _`, answer: c + d, places: 3, draw: sheet(plusSheet(c, d, 0)), helped: sheet(plusSheet(c, d, 1)), solved: sheet(plusSheet(c, d)), help: 'Die Einer kommen zuerst. Schau, wo die kleine 1 steht.' },
    };
}

/** 345 − 158: one ten becomes ten ones */
export function oneTenLess(random) {
    const draw = () => until(() => [integer(random, 320, 980), integer(random, 110, 690)], ([a, b]) => a - b >= 110 && gives(a, b, 1) && a % 10 && a % 100 > 19);
    const [a, b] = draw(), [c, d] = draw(), [upper, lower] = [digitsOf(a), digitsOf(b)], has = unbundled(a, b), more = gives(a, b, 2);
    return {
        key: `${a}-${b}`,
        given: `${a} ${MINUS} ${b}`,
        keep: 1,
        steps: [
            { say: `Wir fangen bei den Einern an: ${upper[0]} Einer minus ${lower[0]} Einer. Geht das?`, draw: sheet(minusSheet(a, b, 0)), line: `${upper[0]} ${MINUS} ${lower[0]} _`, answer: 'geht nicht', wrong: ['geht'], help: `Du hast ${upper[0]} und sollst ${lower[0]} weggeben.`, once: true },
            { say: 'Dann entbündle 1 Zehner in 10 Einer. Der Strich sagt: Hier ist einer weg.', draw: sheet(minusSheet(a, b, 0, 1)), line: `10 + ${upper[0]} = _ Einer`, answer: has[0], help: `Zu der ${upper[0]} bei den Einern kommen 10 dazu.` },
            { say: 'Jetzt reicht es.', line: `${has[0]} ${MINUS} ${lower[0]} = _`, answer: has[0] - lower[0], help: `Von ${lower[0]} bis ${has[0]}: Wie weit ist das?` },
            { say: 'Nun die Zehner. Denk an den Strich!', draw: sheet(minusSheet(a, b, 1, 1)), line: `${upper[1]} ${MINUS} 1 = _ Zehner`, answer: upper[1] - 1, help: 'Einen Zehner hast du schon in Einer getauscht.', once: true },
            more
                ? { say: `${upper[1] - 1} minus ${lower[1]} geht wieder nicht. Entbündle 1 Hunderter in 10 Zehner.`, draw: sheet(minusSheet(a, b, 1, 2)), line: `${has[1]} ${MINUS} ${lower[1]} = _`, answer: has[1] - lower[1], help: 'Zieh die Zehner der unteren Zahl ab.' }
                : { say: `${upper[1] - 1} minus ${lower[1]}, das geht.`, line: `${has[1]} ${MINUS} ${lower[1]} = _`, answer: has[1] - lower[1], help: 'Zieh die Zehner der unteren Zahl ab.' },
            { say: more ? 'Auch bei den Hundertern steht ein Strich.' : 'Bei den Hundertern steht kein Strich.', draw: sheet(minusSheet(a, b, 2)), line: `${upper[2]}${more ? ` ${MINUS} 1` : ''} ${MINUS} ${lower[2]} = _`, answer: has[2] - lower[2], help: more ? `Nimm erst 1 weg und dann noch ${lower[2]}.` : 'Das sind die beiden Ziffern ganz links.' },
            { say: 'Prüf es mit Plus: Kommt oben wieder die erste Zahl heraus?', draw: sheet(minusSheet(a, b)), line: `${a - b} + ${b} = _`, answer: a, help: 'Fang wieder bei den Einern an.', places: 3, once: true },
        ],
        alone: { line: `${c} ${MINUS} ${d} = _`, answer: c - d, places: 3, draw: sheet(minusSheet(c, d, 0)), helped: sheet(minusSheet(c, d, 1)), solved: sheet(minusSheet(c, d)), help: 'Die Einer kommen zuerst. Reicht es nicht, entbündle einen Zehner.' },
    };
}

/** 402 − 167: no tens there to take one from */
export function noTensThere(random) {
    const draw = () => { const h = integer(random, 4, 9), o = integer(random, 1, 7); return [100 * h + o, 100 * integer(random, 1, h - 2) + 10 * integer(random, 1, 8) + integer(random, o + 1, 9)]; };
    const [a, b] = draw(), [c, d] = draw(), [upper, lower] = [digitsOf(a), digitsOf(b)], has = unbundled(a, b);
    return {
        key: `${a}-${b}`,
        given: `${a} ${MINUS} ${b}`,
        keep: 1,
        steps: [
            { say: `${upper[0]} minus ${lower[0]} geht nicht, und Zehner sind keine da. Also entbündle erst einen Hunderter.`, draw: sheet(minusSheet(a, b, 0)), line: '1 Hunderter = _ Zehner', answer: 10, help: 'Denk an die Hunderterplatte: Aus wie vielen Stangen besteht sie?' },
            { say: 'Von diesen Zehnern tauschst du gleich einen in Einer. Wie viele Zehner bleiben?', draw: sheet(minusSheet(a, b, 0, 2)), line: `10 ${MINUS} 1 = _ Zehner`, answer: 9, help: 'Es ist nur einer weniger.' },
            { say: 'Und die Einer sind jetzt genug.', line: `${has[0]} ${MINUS} ${lower[0]} = _`, answer: has[0] - lower[0], help: `Von ${lower[0]} bis ${has[0]}: Wie weit ist das?` },
            { say: 'Bei den Zehnern stand eine Null. Jetzt sind dort 9.', draw: sheet(minusSheet(a, b, 1, 2)), line: `9 ${MINUS} ${lower[1]} = _`, answer: 9 - lower[1], help: 'Zieh die Zehner der unteren Zahl ab.' },
            { say: 'Bei den Hundertern ist einer weg. Der Strich zeigt es dir.', draw: sheet(minusSheet(a, b, 2)), line: `${upper[2]} ${MINUS} 1 ${MINUS} ${lower[2]} = _`, answer: has[2] - lower[2], help: `Nimm erst 1 weg und dann noch ${lower[2]}.` },
        ],
        alone: { line: `${c} ${MINUS} ${d} = _`, answer: c - d, places: 3, draw: sheet(minusSheet(c, d, 0)), helped: sheet(minusSheet(c, d, 1, 2)), solved: sheet(minusSheet(c, d)), help: 'Erst wird ein Hunderter zu Zehnern, dann ein Zehner zu Einern.' },
    };
}

/** 364 · 5: every digit times that, what is too much is kept in mind */
export function keepInMind(random) {
    const draw = () => until(() => [integer(random, 212, 896), integer(random, 3, 8)], ([a, b]) => { const steps = timesSteps(a, b); return a % 10 && steps[1].digit && steps[0].all > 9 && steps[1].all > 9 && steps[0].all % 10; });
    const [a, b] = draw(), [c, d] = draw(), [ones, tens, hundreds] = timesSteps(a, b), round = rounded(a);
    return {
        key: `${a}*${b}`,
        given: `${a} · ${b}`,
        keep: 1,
        steps: [
            { say: `Nimm jede Ziffer von ${a} mal ${b}. Fang ganz rechts an.`, draw: sheet(timesSheet(a, b, 0)), line: `${b} · ${ones.digit} = _`, answer: ones.all, help: `Das ist aus der ${b}er-Reihe.` },
            { say: `Du schreibst nur ${ones.all % 10} hin. Wie viele Zehner merkst du dir?`, draw: sheet(timesSheet(a, b, 1)), line: `${ones.all} = _ Zehner und ${ones.all % 10}`, answer: tens.keep, help: 'Das ist die vordere Ziffer.' },
            { say: `Die nächste Ziffer. Was du dir gemerkt hast, kommt dazu.`, line: `${b} · ${tens.digit} + ${tens.keep} = _`, answer: tens.all, help: `Rechne erst ${b} · ${tens.digit}.` },
            { say: `Wieder schreibst du die hintere Ziffer hin und merkst dir ${hundreds.keep}.`, draw: sheet(timesSheet(a, b, 2)), line: `${b} · ${hundreds.digit} + ${hundreds.keep} = _`, answer: hundreds.all, help: `Rechne erst ${b} · ${hundreds.digit}.` },
            { say: 'Weiter links kommt nichts mehr. Darum schreibst du alles hin. Passt das ungefähr?', draw: sheet(timesSheet(a, b)), line: `${b} · ${round} = _`, answer: whole(b * round), help: `Rechne ${b} · ${round / 100} und häng zwei Nullen an.`, once: true },
        ],
        alone: { line: `${c} · ${d} = _`, answer: whole(c * d), places: 4, draw: sheet(timesSheet(c, d, 0)), helped: sheet(timesSheet(c, d, 1)), solved: sheet(timesSheet(c, d)), help: 'Fang ganz rechts an und merk dir die Zehner.' },
    };
}

/** 64 · 35: a row for every digit of the second number */
export function rowByDigit(random) {
    const draw = () => { const tens = integer(random, 2, 4); return [10 * integer(random, 3, 8) + integer(random, 2, 6), 10 * tens + pick(random, [2, 3, 4, 5, 6].filter((ones) => ones !== tens))]; }; // two digits that differ: each is spoken of by its name
    const [a, b] = draw(), [c, d] = draw(), tens = Math.floor(b / 10), ones = b % 10;
    return {
        key: `${a}*${b}`,
        given: `${a} · ${b}`,
        keep: 1,
        steps: [
            { say: `${b} hat zwei Ziffern, also gibt es zwei Reihen. Zuerst mal ${tens}.`, draw: sheet(rowsSheet(a, b, 0)), line: `${a} · ${tens} = _`, answer: a * tens, help: `Rechne ${a - (a % 10)} · ${tens} und ${a % 10} · ${tens}. Dann beides zusammen.` },
            { say: `Die Reihe endet genau unter der ${tens}. Danach kommt mal ${ones}.`, draw: sheet(rowsSheet(a, b, 1)), line: `${a} · ${ones} = _`, answer: a * ones, help: `Rechne ${a - (a % 10)} · ${ones} und ${a % 10} · ${ones}. Dann beides zusammen.` },
            { say: `Die ${tens} steht aber für ${tens}0. Wie viel ist die erste Reihe also wirklich?`, draw: sheet(rowsSheet(a, b, 2)), line: `${a} · ${tens}0 = _`, answer: whole(a * tens * 10), help: `Es ist zehnmal so viel wie ${a * tens}.` },
            { say: 'Darum steht sie eine Stelle weiter links. Zähl beide Reihen zusammen, so wie sie stehen.', line: `${whole(a * tens * 10)} + ${a * ones} = _`, answer: whole(a * b), places: 4, help: 'Fang rechts an. Unter dem leeren Platz der oberen Reihe steht nur eine Ziffer.' },
        ],
        alone: { line: `${c} · ${d} = _`, answer: whole(c * d), places: 4, draw: sheet(rowsSheet(c, d, 0)), helped: sheet(rowsSheet(c, d, 2)), solved: sheet(rowsSheet(c, d)), help: 'Zähl die beiden Reihen zusammen, so wie sie stehen.' },
    };
}

/** 522 : 6 and 523 : 6: how often, times, minus, the next digit */
export function digitByDigit(random) {
    const draw = () => until(() => { const by = integer(random, 3, 9); return [by, by * (10 * integer(random, 2, 9) + integer(random, 2, 9)) + (integer(random, 0, 1) && integer(random, 1, by - 1))]; }, ([by, all]) => all > 100 && Math.floor(all / 100) < by && divided(all, by)[0].left);
    const [by, all] = draw(), [by2, all2] = draw(), [first, second] = divided(all, by), [a, b, c] = String(all), full = Math.floor(all / by), rest = second.left, last = Math.floor(all2 / by2), rest2 = all2 % by2;
    return {
        key: `${all}:${by}`,
        given: `${whole(all)} : ${by}`,
        keep: 1,
        steps: [
            { say: `Fang links an. In ${a} passt die ${by} nicht. Nimm die nächste Ziffer dazu: Wie oft passt die ${by} in ${first.part}?`, draw: sheet(divideSheet(all, by, 0)), line: `in ${first.part}: _-mal`, answer: first.times, help: `Geh die ${by}er-Reihe entlang, bis es zu viel wird.` },
            { say: 'Das ist die erste Ziffer vom Ergebnis. Rechne nach: Wie viel ist damit verteilt?', draw: sheet(divideSheet(all, by, 1)), line: `${first.times} · ${by} = _`, answer: first.product, help: 'Das ist die Zahl aus der Reihe, die gerade noch passt.' },
            { say: 'Zieh es ab. Was bleibt übrig?', draw: sheet(divideSheet(all, by, 2)), line: `${first.part} ${MINUS} ${first.product} = _`, answer: first.left, help: 'Es muss weniger sein als die Zahl, durch die du teilst.' },
            { say: `Hol die nächste Ziffer herunter, die ${c}. Wie oft passt die ${by} in ${second.part}?`, draw: sheet(divideSheet(all, by, 3)), line: `in ${second.part}: _-mal`, answer: second.times, help: `Geh wieder die ${by}er-Reihe entlang.` },
            { say: 'Wieder malnehmen und abziehen.', draw: sheet(divideSheet(all, by, 5)), line: `${second.part} ${MINUS} ${second.product} = _`, answer: rest, help: 'Schau auf die beiden Zahlen, die untereinander stehen.' },
            { say: rest ? 'Keine Ziffer mehr da. Was übrig ist, ist der Rest. Prüf mit Mal, und zähl den Rest dazu.' : 'Es bleibt nichts übrig: Es geht genau auf. Prüf mit Mal.', draw: sheet(divideSheet(all, by)), line: `${full} · ${by}${rest ? ` + ${rest}` : ''} = _`, answer: all, help: 'Es muss die Zahl vom Anfang herauskommen.', once: true },
        ],
        alone: { line: `${all2} : ${by2} = _`, answer: rest2 ? `${last} Rest ${rest2}` : last, draw: sheet(divideSheet(all2, by2, 0)), helped: sheet(divideSheet(all2, by2, 2)), solved: sheet(divideSheet(all2, by2)), help: 'Teilen, malnehmen, abziehen, die nächste Ziffer holen.' },
    };
}

/** 612 : 3 = 204: a digit that does not go leaves a nought in the result */
export function noughtInTheResult(random) {
    const draw = () => { const by = integer(random, 3, 9), times = 100 * integer(random, 1, Math.floor(9 / by)) + integer(random, 2, 9); return [by, times * by]; };
    const good = () => until(draw, ([by, all]) => all < 1000 && Math.floor(all / 10) % 10 < by && Math.floor(all / 10) % 10 > 0);
    const [by, all] = good(), [by2, all2] = good(), [first, second, third] = divided(all, by), full = all / by, tens = second.part;
    return {
        key: `${all}:${by}`,
        given: `${all} : ${by}`,
        keep: 1,
        steps: [
            { say: 'Fang links an, bei den Hundertern.', draw: sheet(divideSheet(all, by, 0)), line: `${first.part} : ${by} = _`, answer: first.times, help: `Denk an die ${by}er-Reihe.` },
            { say: `Es bleibt nichts übrig. Hol die ${tens} herunter. Wie oft passt die ${by} hinein?`, draw: sheet(divideSheet(all, by, 3)), line: `in ${tens}: _-mal`, answer: 0, help: 'Es sind zu wenige. Nicht ein einziges Mal!' },
            { say: 'Diese Null musst du aufschreiben, sonst fehlt eine Stelle. Dann hol die letzte Ziffer.', draw: sheet(divideSheet(all, by, 6)), line: `${third.part} : ${by} = _`, answer: third.times, help: `Geh die ${by}er-Reihe entlang.` },
            { say: 'Welches Ergebnis stimmt?', draw: sheet(divideSheet(all, by, 0)), line: `${all} : ${by} = _`, answer: full, wrong: [Number(String(full).replace('0', '')), full * 10], help: `Prüf mit runden Zahlen: Wie viel ist ungefähr ${rounded(all)} : ${by}?`, once: true },
        ],
        alone: { line: `${all2} : ${by2} = _`, answer: all2 / by2, draw: sheet(divideSheet(all2, by2, 0)), helped: sheet(divideSheet(all2, by2, 4)), solved: sheet(divideSheet(all2, by2)), help: 'Passt es einmal gar nicht, schreibst du eine Null.' },
    };
}

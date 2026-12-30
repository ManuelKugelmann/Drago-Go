// Lessons for classes 5 to 8: units and commas, possibilities, the order of terms, solids, a row of numbers, the whole behind a part. A script draws its own numbers and gives the steps in which a dragon shows it (plan.js: round). Pure.
import { boxFigure } from '../../tasks/shape-figures.js';
import { MINUS, decimal, whole } from '../../tasks/notation.js';
import { integer, pick, shuffled } from '../../tasks/chance.js';

const UP = { 2: '²', 3: '³', 4: '⁴' }, BELOW = { 2: '⁻²', 3: '⁻³', 4: '⁻⁴' };

/** 2,5 kg = 2 500 g: as many places as the unit has noughts. */
export function commaMoves(random) {
    const [big, small, by, noughts, many, few, known] = pick(random, [['kg', 'g', 1000, 3, 'Kilogramm', 'Gramm', 'Eine Tafel Schokolade wiegt 100 g. Zehn Tafeln wiegen 1 kg.'], ['km', 'm', 1000, 3, 'Kilometer', 'Meter', 'Eine Runde auf dem Sportplatz ist 400 m lang. Zweieinhalb Runden sind 1 km.'],
        ['m', 'cm', 100, 2, 'Meter', 'Zentimeter', 'Denk an das lange Lineal an der Tafel. Was steht an seinem Ende?'], ['t', 'kg', 1000, 3, 'Tonnen', 'Kilogramm', 'Es ist wie bei Kilogramm und Gramm.']]);
    const amount = () => 10 * integer(random, 1, 9) * 10 + 10 * integer(random, 1, 9), [one, other, last] = [amount(), amount(), amount()], inSmall = (hundredths) => whole((hundredths * by) / 100), back = random() < 0.5;
    return {
        key: `${big}${one}`,
        steps: [
            { say: `Fang mit 1 ${big} an: Wie viele ${few} sind das?`, line: `1 ${big} = _ ${small}`, answer: whole(by), help: known },
            { say: 'Um so viele Stellen, wie diese Zahl Nullen hat, rückt das Komma.', line: 'Das Komma rückt _ Stellen.', answer: noughts, help: `Zähl die Nullen von ${whole(by)}.` },
            { say: `${few} sind kleiner als ${many}. Also werden es mehr, und das Komma rückt nach rechts.`, line: `${decimal(one)} ${big} = _ ${small}`, answer: inSmall(one), help: 'Fehlen hinten Stellen, schreib für jede eine Null.' },
            { say: 'Zurück geht es andersherum: Das Komma rückt nach links.', line: `${inSmall(other)} ${small} = _ ${big}`, answer: decimal(other), help: `Bei ${inSmall(other)} steht das Komma unsichtbar ganz hinten. Rück es ${noughts} Stellen nach links.` },
        ],
        alone: back ? { line: `${inSmall(last)} ${small} = _ ${big}`, answer: decimal(last), help: `Von ${small} zu ${big} wird die Zahl kleiner.` } : { line: `${decimal(last)} ${big} = _ ${small}`, answer: inSmall(last), help: `Von ${big} zu ${small} wird die Zahl größer.` },
    };
}

/** Every hat with every cloak; and a race, in which nobody comes in twice. */
export function eachWithEach(random) {
    const [one, other, first, every] = pick(random, [['Hüte', 'Umhänge', 'zum ersten Hut', 'jeden Hut'], ['Suppen', 'Nachspeisen', 'zur ersten Suppe', 'jede Suppe'], ['Wege hin', 'Wege zurück', 'zum ersten Weg hin', 'jeden Weg hin']]);
    const a = integer(random, 2, 5), b = pick(random, [2, 3, 4, 5, 6].filter((n) => n !== a)), racing = integer(random, 4, 9);
    return {
        key: `${a}${one}${b},${racing}`,
        steps: [
            { say: `Es gibt ${a} ${one} und ${b} ${other}. Wie viele ${other} passen ${first}?`, line: `${first}: _`, answer: b, help: `Es dürfen alle ${other} sein.` },
            { say: `Das gilt für ${every}. Wie viele Möglichkeiten sind es zusammen?`, line: `${a} · ${b} = _`, answer: a * b, help: `Zähl ${a}-mal die ${b}.` },
            { say: `Jetzt ein Rennen mit ${racing} Drachen. Wie viele können auf Platz 1 kommen?`, line: 'Platz 1: _', answer: racing, help: 'Am Start stehen noch alle.' },
            { say: 'Einer ist schon im Ziel. Wie viele können noch auf Platz 2 kommen?', line: 'Platz 2: _', answer: racing - 1, help: 'Wer schon im Ziel ist, zählt nicht mehr mit.' },
            { say: 'Auch hier hilft das Malnehmen.', line: `${racing} · ${racing - 1} = _`, answer: racing * (racing - 1), help: `Rechne ${racing} · ${racing} und zieh ${racing} ab.` },
        ],
        alone: { given: `${racing} Drachen, Platz 1 und 2`, say: 'Und jetzt ganz allein! Sie fliegen ein Rennen.', line: 'Möglichkeiten: _', answer: racing * (racing - 1), help: 'Für Platz 2 ist es einer weniger als für Platz 1.' },
    };
}

/** 2,4 : 0,3 = 24 : 3 */
export function bothCommas(random) {
    const by = integer(random, 2, 9), times = pick(random, [2, 3, 4, 6, 7, 8, 9].filter((n) => (n * by) % 10)), all = by * times, [long, short] = [decimal(10 * all), decimal(10 * by)];
    return {
        key: `${long}:${short}`,
        given: `${long} : ${short}`,
        steps: [
            { say: `Durch eine ganze Zahl teilt es sich leichter. Rück das Komma um eine Stelle nach rechts.`, line: `${short} wird zu _`, answer: by, help: 'Das ist dasselbe wie mal 10.' },
            { say: 'Mach es bei der ersten Zahl genauso. Sonst stimmt das Ergebnis nicht mehr.', line: `${long} wird zu _`, answer: all, help: 'Auch hier rückt das Komma um eine Stelle.' },
            { say: 'Jetzt teilst du wie immer.', line: `${all} : ${by} = _`, answer: times, help: `${by} mal wie viel ist ${all}?` },
            { say: 'Mach die Probe mit mal.', line: `${times} · ${short} = _`, answer: long, help: `Rechne ${times} · ${by} und setz das Komma wieder ein.`, once: true },
        ],
        alone: { line: `${long} : ${short} = _`, answer: times, help: 'Rück beide Kommas gleich weit.' },
    };
}

/** 2⁻³ = 1/2³ = 1/8 */
export function minusOnTop(random) {
    const [base, power] = pick(random, [[2, 2], [2, 3], [2, 4], [3, 2], [3, 3], [4, 2], [5, 2], [10, 2], [10, 3]]), all = base ** power, long = Array(power).fill(base).join(' · ');
    return {
        key: `${base}^${power}`,
        steps: [
            { say: 'Ein Minus in der Hochzahl macht die Zahl nicht negativ. Es macht einen Bruch daraus. Welchen?', line: `${base}${BELOW[power]} = _`, answer: `1/${base}${UP[power]}`, wrong: [`${MINUS}${base}${UP[power]}`, `${power}/${base}`], help: 'Oben steht eine 1. Unten steht die Potenz, aber ohne Minus.' },
            { say: `Rechne aus, was unten steht: ${base}${UP[power]} = ${long}.`, line: `${long} = _`, answer: whole(all), help: 'Rechne der Reihe nach.' },
            { say: 'Setz das in den Bruch ein.', line: `${base}${BELOW[power]} = 1/_`, answer: whole(all), help: `Unten steht, was du für ${base}${UP[power]} hast.` },
        ],
        alone: { line: `${base}${BELOW[power]} = 1/_`, answer: whole(all), help: `Unten steht ${base}${UP[power]}.` },
    };
}

/** How much goes in, and how much goes round it. */
export function filledAndWrapped(random) {
    const [a, b, c] = pick(random, [[5, 3, 4], [4, 3, 2], [6, 2, 3], [5, 2, 4], [6, 4, 3], [5, 4, 2], [7, 2, 3], [5, 3, 2]]), draw = { figure: boxFigure([a, b, c], [`${a} cm`, `${b} cm`, `${c} cm`]) }, inside = random() < 0.5, round = 2 * (a * b + a * c + b * c);
    return {
        key: `${a},${b},${c}`,
        steps: [
            { say: 'Leg den Boden mit Würfeln aus, die 1 cm groß sind. Wie viele passen hin?', draw, line: `${a} · ${b} = _`, answer: a * b, help: `${b} Reihen mit je ${a} Würfeln.` },
            { say: `Der Quader ist ${c} cm hoch. Also liegen ${c} Schichten übereinander. Das ist das Volumen.`, line: `${a * b} · ${c} = _ cm³`, answer: a * b * c, help: 'Jede Schicht hat gleich viele Würfel.' },
            { say: 'Jetzt außen herum: Boden und Deckel hast du schon. Wie groß ist die Seite vorn?', line: `${a} · ${c} = _ cm²`, answer: a * c, help: 'Breite mal Höhe.' },
            { say: 'Und die Seite rechts?', line: `${b} · ${c} = _ cm²`, answer: b * c, help: 'Tiefe mal Höhe.' },
            { say: 'Jede Fläche gibt es zweimal. Das ist die Oberfläche.', line: `2 · (${a * b} + ${a * c} + ${b * c}) = _ cm²`, answer: round, help: 'Rechne zuerst die Klammer aus.' },
        ],
        alone: inside ? { draw, line: 'Volumen = _ cm³', answer: a * b * c, help: 'Länge mal Breite mal Höhe.' } : { draw, line: 'Oberfläche = _ cm²', answer: round, help: 'Drei verschiedene Flächen, und jede gibt es zweimal.' },
    };
}

/** Median and range: first the numbers in their order. */
export function inARow(random) {
    const row = [integer(random, 2, 5)];
    while (row.length < 5) row.push(row.at(-1) + integer(random, 1, 5));
    let mixed = shuffled(random, row);
    if (mixed[2] === row[2]) mixed = [mixed[2], mixed[1], mixed[0], mixed[3], mixed[4]]; // the one in the middle is not the median by chance
    const almost = [row[0], row[2], row[1], row[3], row[4]];
    return {
        key: row.join(),
        given: mixed.join(', '),
        steps: [
            { say: `Hier sind fünf Zahlen. Ordne sie zuerst. Welche Reihe stimmt?`, line: 'geordnet: _', answer: row.join(', '), wrong: [almost.join(', ')], help: 'Fang bei der kleinsten an. Jede Zahl ist größer als die davor.' },
            { say: 'Der Median steht genau in der Mitte.', line: 'Median = _', answer: row[2], help: 'Links und rechts von ihm stehen gleich viele Zahlen.' },
            { say: 'Die Spannweite sagt, wie weit die Zahlen auseinanderliegen: die größte minus die kleinste.', line: `${row[4]} ${MINUS} ${row[0]} = _`, answer: row[4] - row[0], help: 'Alles dazwischen zählt hier nicht.' },
        ],
        alone: { say: 'Und jetzt ganz allein!', line: 'Median = _', answer: row[2], help: 'Ordne die Zahlen zuerst.' },
    };
}

/** 20 % are 4 €: up to the whole, and what is left to pay. */
export function wholeFromPart(random) {
    const cent = pick(random, [10, 20, 25, 50]), part = integer(random, 2, 12), times = 100 / cent, all = part * times;
    return {
        key: `${cent}%${part}`,
        given: `${cent} % sind ${part} €`,
        steps: [
            { say: `Gesucht ist das Ganze. Wie oft passen ${cent} % in 100 %?`, line: `100 : ${cent} = _`, answer: times, help: `Zähl in ${cent}er-Schritten bis 100.` },
            { say: 'Genauso oft nimmst du den Geldbetrag.', line: `${times} · ${part} € = _ €`, answer: all, help: 'Was für die Prozente gilt, gilt auch für die Euro.' },
            { say: `Im Laden: Etwas für ${all} € wird ${cent} % billiger. Wie viel Prozent zahlst du noch?`, line: `100 % ${MINUS} ${cent} % = _ %`, answer: 100 - cent, help: 'Der alte Preis ist 100 %.' },
            { say: `${cent} % von ${all} € kennst du schon. Zieh sie ab.`, line: `${all} € ${MINUS} ${part} € = _ €`, answer: all - part, help: 'So viel kostet es jetzt.' },
        ],
        alone: { line: `${cent} % sind ${part} €\n100 % sind _ €`, answer: all, help: `Wie oft passen ${cent} % in 100 %?` },
    };
}

/** 5 + 1/2 · 12, and the two factors that suit each other. */
export function whatSuitsFirst(random) {
    const of = integer(random, 2, 5), times = integer(random, 3, 9), all = of * times, plus = integer(random, 2, 9), [low, four, name] = pick(random, [['0,25', 4, 1], ['0,5', 2, 1], ['2,5', 4, 10]]), lone = pick(random, [3, 7, 9, 11]);
    return {
        key: `${plus}+1/${of}·${all}`,
        steps: [
            { say: 'Auch mit Brüchen kommt Mal vor Plus. Was rechnest du hier zuerst?', line: `${plus} + 1/${of} · ${all}: zuerst _`, answer: `1/${of} · ${all}`, wrong: [`${plus} + 1/${of}`], help: 'Such das Malzeichen.' },
            { say: `1/${of} von ${all}: Teile durch ${of}.`, line: `1/${of} · ${all} = _`, answer: times, help: `${of} mal wie viel ist ${all}?` },
            { say: 'Jetzt kommt das Plus.', line: `${plus} + ${times} = _`, answer: plus + times, help: 'Zähl einfach dazu.' },
            { say: 'Bei Mal darfst du tauschen. Welche beiden ergeben malgenommen eine ganze Zahl?', line: `${low} · ${lone} · ${four}: zuerst _`, answer: `${low} · ${four}`, wrong: [`${low} · ${lone}`], help: 'Such die beiden, bei denen das Komma verschwindet.', once: true },
            { say: `${low} · ${four} ist ${name}. Der Rest geht im Kopf.`, line: `${name} · ${lone} = _`, answer: name * lone, help: 'Nur noch einmal malnehmen.', once: true },
        ],
        alone: { line: `${plus} + 1/${of} · ${all} = _`, answer: plus + times, help: 'Mal kommt vor Plus, auch mit Brüchen.' },
    };
}

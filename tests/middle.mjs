// Works out the tasks of src/tasks/maths-middle.js on its own, without looking at how they are made.
import assert from 'node:assert/strict';

const plain = (text) => text.replace(/\u00a0/g, ' ').replace(/(\d) (?=\d{3}\b)/g, '$1').replaceAll('−', '-').replace(/(\d),(?=\d)/g, '$1.');
const all = (text) => text.match(/\d+/g).map(Number), sum = (numbers) => numbers.reduce((a, b) => a + b, 0);
const isPrime = (one) => one > 1 && Array.from({ length: one - 2 }, (_, i) => i + 2).every((by) => one % by);
const middle = (numbers) => numbers.sort((a, b) => a - b)[(numbers.length - 1) / 2];

/** The question in a pattern -> what is right: a number, or for a thing to be picked a function of the choice. */
const WAYS = [
    [/^([\d+·:() -]+) = \?$/, (m) => (/\d [-+·:] .*[-+·:] /.test(m[1]) ? Function(`return ${m[1].replaceAll('·', '*').replaceAll(':', '/')}`)() : undefined)],
    [/^(\d+) = ([\d ·]+) · \?$/, (m) => m[1] / all(m[2]).reduce((a, b) => a * b)],
    [/^Welche Zahl ist eine Primzahl\?$/, () => isPrime],
    [/^Welche Zahl ist durch (\d+) teilbar\?$/, (m) => (one) => one % m[1] === 0],
    [/^Welche Zahl ist durch 2 und durch 3 teilbar\?$/, () => (one) => one % 6 === 0],
    [/^Rechteck: (\d+) (\w+) lang, (\d+) \2 breit\. {2}Flächeninhalt = \?$/, (m) => [m[1] * m[3], `${m[2]}²`]],
    [/^Rechteck: (\d+) (\w+) lang, (\d+) \2 breit\. {2}Umfang = \?$/, (m) => [2 * m[1] + 2 * m[3], m[2]]],
    [/^Rechteck: (\d+) (\w+)² groß, (\d+) \2 lang\. {2}Breite = \?$/, (m) => [m[1] / m[3], m[2]]],
    [/^Quadrat: (\d+) (\w+) Umfang\. {2}Flächeninhalt = \?$/, (m) => [(m[1] / 4) ** 2, `${m[2]}²`]],
    [/^Dreieck: Grundseite (\d+) (\w+), Höhe (\d+) \2\. {2}Flächeninhalt = \?$/, (m) => [(m[1] * m[3]) / 2, `${m[2]}²`]],
    [/^Dreieck: (\d+) (\w+)² groß, Grundseite (\d+) \2\. {2}Höhe = \?$/, (m) => [(2 * m[1]) / m[3], m[2]]],
    [/^Parallelogramm: Grundseite (\d+) (\w+), Höhe (\d+) \2\. {2}Flächeninhalt = \?$/, (m) => [m[1] * m[3], `${m[2]}²`]],
    [/^Trapez: (\d+) (\w+) und (\d+) \2 sind parallel, Höhe (\d+) \2\. {2}Flächeninhalt = \?$/, (m) => [((+m[1] + +m[3]) / 2) * m[4], `${m[2]}²`]],
    [/^Quader: (\d+) cm lang, (\d+) cm breit, (\d+) cm hoch\. {2}Volumen = \?$/, (m) => [m[1] * m[2] * m[3], 'cm³']],
    [/^Würfel: Jede Kante ist (\d+) cm lang\. {2}Volumen = \?$/, (m) => [m[1] ** 3, 'cm³']],
    [/^Würfel: Jede Kante ist (\d+) cm lang\. {2}Oberfläche = \?$/, (m) => [6 * m[1] ** 2, 'cm²']],
    [/^Becken: (\d+) m lang, (\d+) m breit, (\d+) m³ Wasser\. {2}Tiefe = \?$/, (m) => [m[3] / m[1] / m[2], 'm']],
    [/^(\d+) von (\d+) [A-Z][a-zä]+ [a-z ]+\. Wie viel Prozent sind das\?$/, (m) => [(100 * m[1]) / m[2], '%']],
    [/^Wie groß ist der Mittelwert von ([\d, u]+nd \d+)\?$/, (m) => sum(all(m[1])) / all(m[1]).length],
    [/^Wie groß ist der Median von ([\d, u]+nd \d+)\?$/, (m) => middle(all(m[1]))],
    [/^Wie groß ist die Spannweite von ([\d, u]+nd \d+)\?$/, (m) => Math.max(...all(m[1])) - Math.min(...all(m[1]))],
    [/^Dreieck: Zwei Winkel haben (\d+)° und (\d+)°\. {2}Der dritte = \?$/, (m) => [180 - m[1] - m[2], '°']],
    [/^Viereck: Drei Winkel haben (\d+)°, (\d+)° und (\d+)°\. {2}Der vierte = \?$/, (m) => [360 - m[1] - m[2] - m[3], '°']],
    [/^Gleichschenkliges Dreieck: oben (\d+)°\. {2}Ein Winkel unten = \?$/, (m) => [90 - m[1] / 2, '°']],
    [/^Zwei Geraden kreuzen sich\. Ein Winkel hat (\d+)°\. {2}Nebenwinkel = \?$/, (m) => [180 - m[1], '°']],
    [/^Eine Gerade kreuzt zwei Parallelen\. Winkel: (\d+)°\. {2}(?:Stufen|Wechsel|Scheitel)winkel = \?$/, (m) => [+m[1], '°']],
    [/^Thaleskreis über AB, C liegt darauf\. Bei A: (\d+)°\. {2}Bei B = \?$/, (m) => [90 - m[1], '°']],
    [/^Kreis: Radius (\d+) cm\. {2}Umfang = \? · π cm$/, (m) => 2 * m[1]],
    [/^Kreis: Radius (\d+) cm\. {2}Flächeninhalt = \? · π cm²$/, (m) => m[1] ** 2],
    [/^Kreis: Durchmesser (\d+) cm\. {2}Flächeninhalt = \? · π cm²$/, (m) => (m[1] / 2) ** 2],
    [/^Zylinder: Radius (\d+) cm, Höhe (\d+) cm\. {2}Volumen = \? · π cm³$/, (m) => m[1] ** 2 * m[2]],
    [/^x \+ y = (\d+) und x - y = (\d+); {2}x(?: = \?)?$/, (m) => (+m[1] + +m[2]) / 2],
    [/^y = (\d+)x und x \+ y = (\d+); {2}x(?: = \?)?$/, (m) => m[2] / (1 + +m[1])],
];

function rightOf(question) {
    const text = plain(question);
    for (const [pattern, work] of WAYS) { const found = pattern.exec(text); if (found) return work(found); }
    return undefined;
}

export const isMiddle = (task) => rightOf(task.question) !== undefined;
export function assertMiddle(task) {
    const right = rightOf(task.question), said = `${task.question} -> ${task.answer} of ${task.choices ?? 'any number'}`;
    if (task.input === 'number') return assert.equal(Number(task.answer), right, said);
    const [value, unit] = Array.isArray(right) ? right : [right, ''], fits = typeof value === 'function' ? value : (one) => Math.abs(one - value) < 1e-9;
    const parts = task.choices.map((choice) => /^(\d+(?:\.\d+)?) ?(\D*)$/.exec(plain(choice)));
    assert.ok(parts.every((part) => part?.[2] === unit), said);
    assert.deepEqual(task.choices.filter((_, i) => fits(Number(parts[i][1]))), [task.answer], said);
}

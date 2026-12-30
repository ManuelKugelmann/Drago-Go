// Lessons of classes 1 to 4 about something that is drawn: dots, the number line, tally lists and charts, patterns, mirrors, shapes. A script draws its own numbers and gives the steps in which a
// dragon shows it (plan.js: round); what stands in the drawings: tasks/maths-seen.js, maths-patterns.js. Pure.
import { COUNTED, FOLDS, SHAPES, UNITS } from '../../data/tasks/maths-seen.js';
import { integer, pick, shuffled } from '../../tasks/chance.js';
import { MINUS } from '../../tasks/notation.js';

const shown = (seen, solved = false) => ({ seen, solved });
const dots = (of, there) => shown({ kind: 'dots', of, there });

/** Class 1: five and some more, ten and some more, without counting every dot. */
export function gapAfterFive(random) {
    const few = integer(random, 1, 4), more = integer(random, 2, 9), [last] = shuffled(random, [3, 4, 6, 7, 8, 9].filter((one) => one !== more));
    return {
        key: `${few},${more}`,
        steps: [
            { say: 'Nach fünf Punkten kommt eine kleine Lücke. Wie viele sind es hinter der Lücke?', draw: dots(10, 5 + few), line: 'hinter der Lücke: _', answer: few, help: 'Zähl nur die Punkte rechts von der Lücke.' },
            { say: 'Vorn sind es immer 5. Die musst du nicht zählen.', line: `5 + ${few} = _`, answer: 5 + few, help: 'Zähl von der 5 aus weiter.' },
            { say: 'Jetzt sind es zwei Reihen. Oben ist alles voll: Das sind 10. Wie viele sind es unten?', draw: dots(20, 10 + more), line: 'unten: _', answer: more, help: more > 5 ? 'Bis zur Lücke sind es 5. Zähl von da aus weiter.' : 'Zähl nur die untere Reihe.' },
            { say: 'Und zusammen?', line: `10 + ${more} = _`, answer: 10 + more, help: 'Zehn und ein paar dazu: Hör auf das Zahlwort.' },
        ],
        alone: { draw: dots(20, 10 + last), line: 'Punkte: _', answer: 10 + last, help: 'Eine volle Reihe sind 10. Dann kommt die untere dazu.' },
    };
}

/** Class 2: the field of a hundred, row by row. */
export function fullRows(random) {
    const [tens, others] = shuffled(random, [2, 3, 4, 5, 6, 7, 8]), ones = integer(random, 1, 9), over = integer(random, 1, 9);
    return {
        key: `${tens},${ones}`,
        steps: [
            { say: 'In jeder vollen Reihe sind 10 Punkte. Zähl nur die vollen Reihen!', draw: dots(100, 10 * tens + ones), line: 'volle Reihen: _', answer: tens, help: tens > 5 ? 'Nach fünf Reihen kommt eine Lücke. Zähl von da aus weiter.' : 'Zähl nur die Reihen, in denen alle 10 Punkte bunt sind.' },
            { say: 'Jede Reihe ist ein Zehner.', line: `${tens} · 10 = _`, answer: 10 * tens, help: 'Zähl in Zehnern. Für jede volle Reihe kommt einer dazu.' },
            { say: 'Jetzt die angefangene Reihe. Auch hier hilft die Lücke nach dem fünften Punkt.', line: 'dazu: _', answer: ones, help: 'Zähl nur die letzte Reihe.' },
            { say: 'Zehner und Einer zusammen!', line: `${10 * tens} + ${ones} = _`, answer: 10 * tens + ones, help: 'Die Zehner stehen vorn, die Einer hinten.' },
        ],
        alone: { draw: dots(100, 10 * others + over), line: 'Punkte: _', answer: 10 * others + over, help: 'Zähl die vollen Reihen und dann die angefangene.' },
    };
}

/** The pointer at the line: what a stroke is worth, then from the nearest number stroke by stroke. */
export function strokeByStroke(random, grade) {
    const step = grade > 2 ? 10 : 1, from = grade < 2 ? 0 : integer(random, 1, 7) * 10 * step, named = [0, 10, 20].map((n) => from + n * step), scale = (at) => shown({ kind: 'scale', from, step, strokes: 20, named, at });
    const [first, last] = shuffled(random, [[0, 1], [1, -1], [1, 1], [2, -1]]).map(([n, side]) => { const off = integer(random, 2, 4); return { near: named[n], off, side, at: named[n] + side * off * step }; });
    return {
        key: `${from},${first.at}`,
        steps: [
            { say: `Von ${named[0]} bis ${named[1]} sind es zehn Schritte, immer von Strich zu Strich. Wie groß ist einer?`, draw: scale(first.at), line: 'ein Schritt: _', answer: step, help: step > 1 ? `Zehn gleiche Schritte geben zusammen ${10 * step}.` : 'Zehn gleiche Schritte geben zusammen 10.', once: true },
            { say: 'Der Pfeil zeigt auf einen Strich ohne Zahl. Welche Zahl steht ihm am nächsten?', line: 'am nächsten: _', answer: String(first.near), wrong: named.filter((one) => one !== first.near).map(String), help: 'Geh vom Pfeil nach links und nach rechts. Wo kommst du zuerst an?' },
            { say: `Zähl die Striche von der ${first.near} bis zum Pfeil.`, line: 'Striche: _', answer: first.off, help: `Den Strich bei der ${first.near} selbst zählst du nicht mit.` },
            { say: first.side > 0 ? 'Nach rechts werden die Zahlen größer. Also zählst du dazu.' : 'Nach links werden die Zahlen kleiner. Also ziehst du ab.', line: `${first.near} ${first.side > 0 ? '+' : MINUS} ${first.off * step} = _`, answer: first.at, help: `Geh von der ${first.near} in ${step > 1 ? 'Zehnern' : 'Einern'} ${first.side > 0 ? 'weiter' : 'zurück'}.` },
        ],
        alone: { draw: scale(last.at), line: 'Der Pfeil zeigt auf _', answer: last.at, help: 'Welche Zahl steht dem Pfeil am nächsten? Zähl von dort die Striche.' },
    };
}

const YES = 'ja', NO = 'nein';
const formOf = (name) => SHAPES.find((one) => one.name === name);
/** Class 1: a shape is known by its corners and its sides. */
export function cornersAndSides(random) {
    const flat = { triangle: 3, square: 4, rectangle: 4 }, [name, other] = shuffled(random, Object.keys(flat)), { forms: [right, ...wrong] } = formOf(name), last = formOf(other).forms, turn = pick(random, [0, 0, 20]);
    return {
        key: name,
        steps: [
            { say: 'Fahr mit dem Finger außen herum. Bei jeder Ecke zählst du eins weiter.', draw: shown({ kind: 'shape', name, turn }), line: 'Ecken: _', answer: flat[name], help: 'Fang bei einer Ecke an und hör auf, wenn du wieder dort bist.' },
            ...(name === 'triangle' ? [] : [{ say: 'Vier Ecken! Jetzt schau auf die Seiten. Sind alle vier gleich lang?', line: 'alle gleich lang: _', answer: name === 'square' ? YES : NO, wrong: [name === 'square' ? NO : YES], help: 'Vergleich eine Seite mit der daneben.' }]),
            { say: name === 'triangle' ? 'Bei dieser Form steckt die Zahl der Ecken schon im Namen.' : name === 'square' ? 'Vier gleiche Ecken und vier gleich lange Seiten. Wie heißt die Form?' : 'Vier gleiche Ecken, aber zwei lange und zwei kurze Seiten. Wie heißt sie?', line: 'Name: _', answer: right, wrong, help: { triangle: 'Sag die Zahl der Ecken laut und dann „eck“.', square: 'Denk an eine Fliese oder an ein Feld auf dem Schachbrett.', rectangle: 'Denk an eine Tür oder an ein Blatt Papier.' }[name] },
        ],
        alone: { draw: shown({ kind: 'shape', name: other, turn: 0 }), line: 'Name: _', answer: last[0], wrong: last.slice(1), help: 'Zähl die Ecken und vergleich die Seiten.' },
    };
}

const SOLIDS = { cube: ['Viereck', NO, YES], box: ['Viereck', NO, NO], cylinder: ['Kreis', NO], cone: ['Kreis', YES], pyramid: ['Viereck', YES] };
/** Class 2: a body is known by what it stands on, by its point and by its faces. */
export function whatItStandsOn(random) {
    const [name, other] = shuffled(random, Object.keys(SOLIDS)), [ground, tip, alike] = SOLIDS[name], { forms: [right, ...wrong] } = formOf(name), last = formOf(other).forms, not = (one) => (one === YES ? NO : YES);
    return {
        key: name,
        steps: [
            { say: 'Einen Körper kannst du in die Hand nehmen. Auf welcher Fläche steht dieser hier?', draw: shown({ kind: 'shape', name, turn: 0 }), line: 'unten: _', answer: ground, wrong: [ground === 'Kreis' ? 'Viereck' : 'Kreis'], help: 'Stell ihn dir auf Papier vor und fahr mit dem Stift außen herum.' },
            { say: 'Und oben? Läuft er in eine Spitze zusammen?', line: 'eine Spitze: _', answer: tip, wrong: [not(tip)], help: 'Könntest du oben noch etwas daraufstellen?' },
            ...(alike ? [{ say: 'Vergleich seine Flächen. Sind alle gleich groß?', line: 'alle Flächen gleich: _', answer: alike, wrong: [not(alike)], help: 'Schau auf die Fläche vorn und auf die an der Seite.' }] : []),
            { say: 'Jetzt weißt du genug. Wie heißt er?', line: 'Name: _', answer: right, wrong, help: 'Denk an das, was du herausgefunden hast: unten, oben, die Flächen.' },
        ],
        alone: { draw: shown({ kind: 'shape', name: other, turn: 0 }), line: 'Name: _', answer: last[0], wrong: last.slice(1), help: 'Kannst du es in die Hand nehmen? Dann ist es ein Körper. Schau dir seine Flächen an.' },
    };
}

/** Tally strokes, bundle by bundle. */
export function fourAndAcross(random, grade) {
    const names = shuffled(random, COUNTED).slice(0, 3), most = grade < 2 ? 2 : 3, bundles = shuffled(random, [1, 2, grade < 2 ? 1 : 3]), rests = shuffled(random, [1, 2, 3, 4]).slice(0, 3), many = bundles.map((full, n) => 5 * full + rests[n]);
    const at = bundles.indexOf(most), next = (at + 1) % 3, tally = shown({ kind: 'tally', rows: names.map((name, n) => [name, many[n]]) });
    return {
        key: `${names[at]},${many[at]}`,
        steps: [
            { say: 'Jeder Strich ist ein Drache. Vier Striche und einer quer sind ein Bündel. Wie viele sind das?', draw: tally, line: 'ein Bündel: _', answer: 5, help: 'Zähl die vier geraden und den schrägen Strich.', once: true },
            { say: `Schau in die Zeile ${names[at]}. Wie viele volle Bündel sind es?`, line: 'volle Bündel: _', answer: most, help: 'Ein Bündel erkennst du am schrägen Strich.' },
            { say: 'Und wie viele Striche stehen dahinter allein?', line: 'einzeln: _', answer: rests[at], help: 'Zähl nur die Striche, über die keiner quer geht.' },
            { say: 'Jetzt alles zusammen.', line: `${Array(most).fill(5).join(' + ')} + ${rests[at]} = _`, answer: many[at], help: 'Zähl erst die Bündel in Fünfern.' },
        ],
        alone: { draw: tally, line: `${names[next]}: _`, answer: many[next], help: 'Erst die Bündel, dann die einzelnen Striche.' },
    };
}

/** Bars at a scale (from class 3 on). */
export function whatAStrokeCounts(random, grade) {
    const step = pick(random, grade > 3 ? [20, 50, 100] : [5, 10]), names = shuffled(random, COUNTED).slice(0, 3), [low, middle, high] = [integer(random, 2, 3), integer(random, 4, 6), integer(random, 7, 9)], long = shuffled(random, [low, middle, high]);
    const [top, less] = [high, low].map((one) => long.indexOf(one)), third = 3 - top - less, bars = shown({ kind: 'bars', step, rows: names.map((name, n) => [name, long[n] * step]) });
    return {
        key: `${step},${names[top]},${high}`,
        steps: [
            { say: `Von 0 bis ${5 * step} sind es fünf Abstände. Wie viel zählt dann einer?`, draw: bars, line: `${5 * step} : 5 = _`, answer: step, help: `Wie oft passt die 5 in die ${5 * step}?` },
            { say: `Wie viele Abstände ist der Balken ${names[top]} lang?`, line: 'Abstände: _', answer: high, help: `Bis zur ${5 * step} sind es fünf. Zähl von da aus weiter.` },
            { say: 'Jeder Abstand zählt gleich viel.', line: `${high} · ${step} = _`, answer: high * step, help: step > 10 ? `Rechne ${high} · ${step / 10} und häng eine Null an.` : `Denk an die ${step}er-Reihe.` },
            { say: `Jetzt der Balken ${names[less]}.`, line: `${names[less]}: _`, answer: low * step, help: `Es sind ${low} Abstände.` },
            { say: `Wie viele Drachen mehr mögen ${names[top]} als ${names[less]}?`, line: `${high * step} ${MINUS} ${low * step} = _`, answer: (high - low) * step, help: 'Zieh den kleineren Balken vom größeren ab.' },
        ],
        alone: { draw: bars, line: `${names[third]}: _`, answer: middle * step, help: `Zähl die Abstände. Rechne dann mal ${step}.` },
    };
}

const SHAPE = { circle: 'Kreis', triangle: 'Dreieck', square: 'Quadrat' };
/** A pattern is made of parcels that are all the same. */
export function parcels(random, grade) {
    const rows = UNITS.filter((one) => one.from <= grade), draw = () => {
        const unit = pick(random, rows).unit, names = shuffled(random, Object.keys(SHAPE)), kinds = [...unit].map((letter) => names['abc'.indexOf(letter)]), long = kinds.length, over = integer(random, 1, Math.min(long - 1, 9 - 2 * long)), next = kinds[over];
        return { long, over, next: SHAPE[next], wrong: Object.values(SHAPE).filter((name) => name !== SHAPE[next]), row: { kind: 'row', shapes: Array.from({ length: 2 * long + over }, (_, n) => kinds[n % long]), next } };
    };
    const one = draw(), last = draw(), lies = one.over > 1 ? `liegen schon ${one.over} Formen` : 'liegt schon 1 Form';
    return {
        key: one.row.shapes.join(','),
        steps: [
            { say: 'Lies das Muster laut vor, von links nach rechts. Nach wie vielen Formen fängt es wieder von vorn an?', draw: shown(one.row), line: 'ein Päckchen: _ Formen', answer: one.long, help: 'Wo geht es wieder genauso weiter wie ganz links?' },
            { say: `Mach Päckchen zu ${one.long}. Wie viele Formen bleiben am Ende übrig?`, line: 'übrig: _', answer: one.over, help: 'Zwei Päckchen sind voll. Zähl, was danach kommt.' },
            { say: `Im letzten Päckchen ${lies}. Schau im ersten nach: Welche kommt danach?`, line: 'Jetzt kommt: _', answer: one.next, wrong: one.wrong, help: `Geh im ersten Päckchen zur ${one.over + 1}. Form.` },
        ],
        alone: { draw: shown(last.row), line: 'Jetzt kommt: _', answer: last.next, wrong: last.wrong, help: 'Such das Päckchen, das sich wiederholt.' },
    };
}

/** Classes 1 and 2: half a picture and the mirror beside it. */
export function onceMoreInTheMirror(random, grade) {
    const half = () => { const wide = Array.from({ length: grade < 2 ? 3 : 4 }, () => integer(random, 1, 3)); return { wide, many: wide.reduce((all, one) => all + one, 0) }; }, one = half(), last = half();
    return {
        key: one.wide.join(','),
        steps: [
            { say: 'Die Linie ist ein Spiegel. Zähl zuerst die bunten Kästchen links davon.', draw: shown({ kind: 'half', wide: one.wide }), line: 'links: _', answer: one.many, help: 'Zähl Reihe für Reihe.' },
            { say: 'Der Spiegel zeigt jedes Kästchen noch einmal, gleich weit weg. Wie viele sind dann rechts?', line: 'rechts: _', answer: one.many, help: 'Rechts sieht es genauso aus wie links, nur umgedreht.' },
            { say: 'So sieht das ganze Bild aus. Wie viele Kästchen hat es?', draw: shown({ kind: 'half', wide: one.wide }, true), line: `${one.many} + ${one.many} = _`, answer: 2 * one.many, help: 'Das ist das Doppelte.' },
        ],
        alone: { draw: shown({ kind: 'half', wide: last.wide }), line: 'das ganze Bild: _', answer: 2 * last.many, help: 'Zähl die linke Seite und verdopple.' },
    };
}

/** Classes 3 and 4: folding in the mind, upright, across and at a slant. */
export function foldItOver(random) {
    const [{ name, turns }, last] = shuffled(random, FOLDS), fold = (one, solved = false) => shown({ kind: 'fold', name: one.name, turns: one.turns }, solved), lies = (turn) => (turns.includes(turn) ? 1 : 0), said = (is) => ({ answer: is ? YES : NO, wrong: [is ? NO : YES] }), slant = turns.length - lies(0) - lies(90);
    return {
        key: name,
        steps: [
            { say: 'Falte die Form in Gedanken. Die Faltlinie steht aufrecht. Passen beide Hälften aufeinander?', draw: fold({ name, turns }), line: 'aufrecht: _', ...said(lies(0)), help: 'Vergleich links und rechts: Ist dort das Gleiche, nur gespiegelt?' },
            { say: 'Jetzt liegt die Faltlinie quer. Passt oben auf unten?', line: 'quer: _', ...said(lies(90)), help: 'Klapp in Gedanken die obere Hälfte nach unten.' },
            { say: slant ? 'Dreh die Linie weiter. Wie viele schräge gibt es, bei denen es passt?' : name === 'rectangle' ? 'Und schräg, von Ecke zu Ecke? Probier es mit einem Blatt Papier! Wie viele schräge passen?' : 'Und schräg? Dreh die Linie langsam weiter. Wie viele schräge passen?', line: 'schräg: _', answer: slant, help: slant ? 'Jede geht durch die Mitte. Bei welchen liegen beide Hälften genau aufeinander?' : 'Schau, ob beide Hälften wirklich genau aufeinander liegen.' },
            { say: 'So liegen sie alle. Das sind die Symmetrieachsen. Zähl sie zusammen.', draw: fold({ name, turns }, true), line: `${lies(0)} + ${lies(90)} + ${slant} = _`, answer: turns.length, help: 'Zähl die Linien im Bild.' },
        ],
        alone: { draw: fold(last), line: 'Symmetrieachsen: _', answer: last.turns.length, help: 'Erst aufrecht, dann quer, dann schräg.' },
    };
}

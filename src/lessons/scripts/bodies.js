// Lessons about bodies and figures: what goes in, what is all round, what angles and triangles are called, figures with many corners. A script draws its own numbers and gives the steps in which a dragon shows it (plan.js: round). Pure.
import { angleFigure, boxFigure, cornersFigure, polygonFigure } from '../../tasks/shape-figures.js';
import { MINUS, whole } from '../../tasks/notation.js';
import { integer, pick, shuffled } from '../../tasks/chance.js';

const BOXES = [[5, 3, 4], [4, 3, 2], [6, 2, 3], [5, 2, 4], [6, 4, 3], [5, 4, 2], [7, 2, 3], [5, 3, 2]], drawnBox = (sides) => ({ figure: boxFigure(sides, sides.map((one) => `${one} cm`)) });

/** Cubes on the floor, layer on layer, and back from the volume to the height. */
export function layersInside(random) {
    const [a, b, c] = pick(random, BOXES), draw = drawnBox([a, b, c]), floor = a * b, other = pick(random, [5, 6, 7, 8, 9]);
    return {
        key: `${a},${b},${c}`,
        steps: [
            { say: 'Leg den Boden mit Würfeln aus, die 1 cm groß sind. Wie viele passen hin?', draw, line: `${a} · ${b} = _`, answer: floor, help: `${b} Reihen mit je ${a} Würfeln.` },
            { say: `Der Quader ist ${c} cm hoch. Also liegen ${c} Schichten übereinander. Das ist das Volumen.`, line: `${floor} · ${c} = _ cm³`, answer: floor * c, help: 'Jede Schicht hat gleich viele Würfel.' },
            { say: `Ein anderer Quader hat denselben Boden und ${floor * other} cm³ Volumen. Wie hoch ist er?`, line: `${floor * other} : ${floor} = _ cm`, answer: other, help: 'Wie viele Schichten sind es?' },
        ],
        alone: { draw, line: 'Volumen = _ cm³', answer: floor * c, help: 'Länge mal Breite mal Höhe.' },
    };
}

/** Three different faces, each of them twice. */
export function wrappedAround(random) {
    const [a, b, c] = pick(random, BOXES), draw = drawnBox([a, b, c]), three = a * b + a * c + b * c;
    return {
        key: `${a},${b},${c}`,
        steps: [
            { say: 'Du willst den Quader einpacken. Wie groß ist der Boden?', draw, line: `${a} · ${b} = _ cm²`, answer: a * b, help: 'Länge mal Breite.' },
            { say: 'Und die Seite vorn?', line: `${a} · ${c} = _ cm²`, answer: a * c, help: 'Länge mal Höhe.' },
            { say: 'Und die Seite rechts?', line: `${b} · ${c} = _ cm²`, answer: b * c, help: 'Breite mal Höhe.' },
            { say: 'Zähl die drei zusammen.', line: `${a * b} + ${a * c} + ${b * c} = _ cm²`, answer: three, help: 'Immer zwei zuerst.' },
            { say: 'Gegenüber liegt immer noch einmal dieselbe Fläche. Das alles ist die Oberfläche.', line: `2 · ${three} = _ cm²`, answer: 2 * three, help: 'Verdopple.' },
        ],
        alone: { draw, line: 'Oberfläche = _ cm²', answer: 2 * three, help: 'Drei verschiedene Flächen, und jede gibt es zweimal.' },
    };
}

/** Six alike, and back to the edge. */
export function sixAlike(random) {
    const edge = integer(random, 3, 9), other = pick(random, [2, 3, 4, 5, 10].filter((one) => one !== edge)), one = edge * edge, turned = random() < 0.4, given = `Ein Würfel, jede Kante ${edge} cm`;
    return {
        key: `${edge},${other}`,
        given,
        steps: [
            { say: 'Jede Fläche vom Würfel ist ein Quadrat. Wie groß ist eine?', line: `${edge} · ${edge} = _ cm²`, answer: one, help: 'Seite mal Seite.' },
            { say: 'Denk an einen Spielwürfel. Wie viele Flächen hat er?', line: 'Flächen: _', answer: 6, help: 'So viele, wie Zahlen darauf stehen.', once: true },
            { say: 'Alle zusammen sind die Oberfläche.', line: `6 · ${one} = _ cm²`, answer: 6 * one, help: `Rechne ${one} · 5 und noch einmal ${one} dazu.` },
            { say: `Jetzt zurück: Ein anderer Würfel hat ${6 * other * other} cm² Oberfläche. Wie groß ist eine Fläche?`, line: `${6 * other * other} : 6 = _ cm²`, answer: other * other, help: 'Alle sechs sind gleich groß.' },
            { say: 'Und wie lang ist seine Kante?', line: `Kante · Kante = ${other * other}, Kante = _ cm`, answer: other, help: `Welche Zahl mal sich selbst ist ${other * other}?` },
        ],
        alone: turned ? { given: `Ein Würfel mit ${6 * one} cm² Oberfläche`, line: 'Kante = _ cm', answer: edge, help: 'Teile zuerst durch 6.' } : { given, line: 'Oberfläche = _ cm²', answer: 6 * one, help: 'Sechs gleiche Quadrate.' },
    };
}

const SHARP = 'spitz', BLUNT = 'stumpf', OVER = 'überstumpf';
/** The corner of a sheet of paper as a measure. */
export function likeACorner(random) {
    const sharp = 5 * integer(random, 4, 16), blunt = 5 * integer(random, 20, 34), over = 5 * integer(random, 38, 66), [name, size] = pick(random, [[SHARP, sharp], [BLUNT, blunt], [OVER, over]]);
    return {
        key: `${sharp},${blunt},${over}`,
        steps: [
            { say: 'Nimm die Ecke von einem Blatt Papier. Sie ist ein rechter Winkel. Wie viel Grad hat er?', draw: { figure: { ...angleFigure(90), unsaid: true } }, line: 'rechter Winkel: _°', answer: 90, help: 'Vier davon sind einmal ganz herum, also 360°.', once: true },
            { say: 'Ein Winkel, der kleiner ist als die Ecke, heißt spitz. Welcher ist das?', draw: { figure: { ...angleFigure(sharp), unsaid: true } }, line: 'spitz: _°', answer: sharp, wrong: [blunt, over], help: 'Such den, der unter 90° bleibt.' },
            { say: 'Größer als die Ecke, aber noch keine gerade Linie: Das heißt stumpf.', draw: { figure: { ...angleFigure(blunt), unsaid: true } }, line: 'stumpf: _°', answer: blunt, wrong: [sharp, over], help: 'Er liegt zwischen 90° und 180°.' },
            { say: 'Eine gerade Linie hat 180° und heißt gestreckt. Was ist mit einem Winkel, der noch weiter offen ist?', draw: { figure: angleFigure(over) }, line: `${over}° heißt _`, answer: OVER, wrong: [BLUNT, SHARP], help: 'Er geht über den gestreckten Winkel hinaus.' },
        ],
        alone: { draw: { figure: angleFigure(size) }, line: `${size}° heißt _`, answer: name, wrong: [SHARP, BLUNT, OVER].filter((one) => one !== name), help: 'Vergleich ihn mit 90° und mit 180°.' },
    };
}

const BY_ANGLE = ['spitzwinklig', 'rechtwinklig', 'stumpfwinklig'];
/** First the sides, then the largest angle. */
export function twoNames(random) {
    const long = integer(random, 5, 9), short = pick(random, [3, 4, 5, 6].filter((one) => one !== long)), [a, b, c] = pick(random, [[30, 50, 100], [40, 60, 80], [35, 55, 90], [25, 35, 120], [45, 65, 70], [20, 70, 90], [50, 55, 75], [30, 40, 110]]), name = BY_ANGLE[Math.sign(c - 90) + 1], others = BY_ANGLE.filter((one) => one !== name);
    const mixed = shuffled(random, [a, b, c]), draw = { figure: cornersFigure(mixed, []) };
    return {
        key: `${long},${short},${c}`,
        steps: [
            { say: `Ein Dreieck hat die Seiten ${long} cm, ${long} cm und ${short} cm. Wie viele sind gleich lang?`, line: 'gleich lang: _ Seiten', answer: 2, help: 'Vergleich die drei Zahlen.' },
            { say: 'Zwei gleiche Seiten nennt man auch Schenkel, wie bei einem Zirkel. Wie heißt das Dreieck?', line: 'Es ist _', answer: 'gleichschenklig', wrong: ['gleichseitig'], help: 'Alle drei Seiten sind es ja nicht.' },
            { say: `Der andere Name kommt von den Winkeln: ${mixed.map((one) => `${one}°`).join(', ')}. Welcher ist der größte?`, draw, line: 'der größte: _°', answer: c, wrong: [a, b], help: 'Nur auf ihn kommt es an.' },
            { say: 'Vergleich ihn mit einem rechten Winkel, also mit 90°.', line: 'Es ist _', answer: name, wrong: others, help: c === 90 ? 'Er ist weder kleiner noch größer.' : c < 90 ? 'Er bleibt darunter.' : 'Er geht darüber hinaus.' },
        ],
        alone: { given: `Dreieck mit ${mixed.map((one) => `${one}°`).join(', ')}`, draw, line: 'Es ist _', answer: name, wrong: others, help: 'Der größte Winkel sagt es.' },
    };
}

const REGULAR = [[5, 'Fünfeck'], [6, 'Sechseck'], [8, 'Achteck'], [9, 'Neuneck'], [10, 'Zehneck'], [12, 'Zwölfeck']];
/** Lines from one corner to all others: triangles, whose sum everybody knows. */
export function fromOneCorner(random) {
    const [n, name] = pick(random, REGULAR), all = 180 * (n - 2), middle = random() < 0.3, seen = (way) => ({ figure: polygonFigure(n, way, []) });
    return {
        key: name,
        given: `Regelmäßiges ${name}`,
        steps: [
            { say: `Zieh von einer Ecke Linien zu allen anderen. Wie viele Dreiecke entstehen im ${name}?`, draw: seen('fan'), line: `${n} ${MINUS} 2 = _ Dreiecke`, answer: n - 2, help: 'Zu den Ecken gleich daneben gibt es keine neue Linie.' },
            { say: 'In jedem Dreieck sind die Winkel zusammen 180°.', line: `${n - 2} · 180° = _°`, answer: whole(all), help: `Rechne ${n - 2} · 18 und häng eine Null an.` },
            { say: 'Regelmäßig heißt: Alle Winkel sind gleich groß. Wie groß ist einer?', draw: seen('corner'), line: `${whole(all)}° : ${n} = _°`, answer: all / n, help: `Verteil es auf ${n} Ecken.` },
            { say: 'Jetzt von der Mitte aus: Einmal ganz herum sind es 360°.', draw: seen('middle'), line: `360° : ${n} = _°`, answer: 360 / n, help: `Auch in der Mitte sind es ${n} gleiche Winkel.` },
        ],
        alone: middle ? { draw: seen('middle'), line: 'ein Winkel in der Mitte: _°', answer: 360 / n, help: 'Einmal ganz herum, verteilt auf alle.' } : { draw: seen('corner'), line: 'ein Winkel innen: _°', answer: all / n, help: 'Erst die Dreiecke, dann alle Winkel, dann einer.' },
    };
}

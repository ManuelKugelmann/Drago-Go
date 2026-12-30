// Lessons for classes 8 to 11 about shapes: circles, larger and smaller, the triangle with a right angle, cones, angles as parts of π. A script draws its own numbers and gives the steps in which a dragon shows it (plan.js: round). Pure.
import { circleFigure, sidesFigure, solidFigure } from '../../tasks/shape-figures.js';
import { integer, pick } from '../../tasks/chance.js';

/** All round and all inside a circle; π stays as it is. */
export function piStays(random) {
    const r = integer(random, 3, 9), d = 2 * r, inside = random() < 0.5, draw = { figure: circleFigure(`d = ${d} cm`, { across: true }) };
    return {
        key: `${r}`,
        steps: [
            { say: 'Der Durchmesser geht ganz hindurch, der Radius nur bis zur Mitte. Wie lang ist er?', draw, line: `r = ${d} cm : 2 = _ cm`, answer: r, help: `Die Hälfte von ${d}.` },
            { say: 'Umfang = 2\u00a0·\u00a0r\u00a0·\u00a0π. Das π lässt du einfach stehen.', line: 'Umfang = _ · π cm', answer: d, help: `Rechne 2 · ${r}.` },
            { say: 'Flächeninhalt = r\u00a0·\u00a0r\u00a0·\u00a0π.', line: 'Fläche = _ · π cm²', answer: r * r, help: `Rechne ${r} · ${r}.` },
            { say: 'π ist ungefähr 3,14. Zum Schätzen reicht 3. Wie lang ist es also ungefähr außen herum?', line: `${d} · 3 = _`, answer: 3 * d, help: `Dreimal die ${d}.`, once: true },
        ],
        alone: inside ? { draw, line: 'Fläche = _ · π cm²', answer: r * r, help: 'Du brauchst den Radius, nicht den Durchmesser.' } : { draw, line: 'Umfang = _ · π cm', answer: d, help: 'Umfang = 2 · r · π, und 2 · r ist der Durchmesser.' },
    };
}

/** Every side three times as long: the area nine times as large. The same with shadows. */
export function asManyTimes(random) {
    const by = integer(random, 2, 6), one = integer(random, 2, 6), other = pick(random, [3, 4, 5, 7, 8].filter((n) => n !== one)), stick = pick(random, [2, 3]), shade = pick(random, [3, 4, 5].filter((n) => n !== stick)), far = integer(random, 3, 6);
    return {
        key: `${by},${one},${other}`,
        steps: [
            { say: `Ein Bild wird größer: Aus ${one} cm werden ${one * by} cm. Wievielmal so lang ist das?`, line: `${one * by} : ${one} = _`, answer: by, help: `${one} mal wie viel ist ${one * by}?` },
            { say: `Alle Seiten werden mit derselben Zahl malgenommen. Die andere Seite war ${other} cm lang.`, line: `${by} · ${other} cm = _ cm`, answer: by * other, help: `Auch sie wird ${by}-mal so lang.` },
            { say: `Jetzt die Fläche: Das alte Bild passt ${by}-mal nebeneinander und ${by}-mal übereinander hinein.`, line: `${by} · ${by} = _`, answer: by * by, help: `${by} Reihen mit je ${by} Bildern.` },
            { say: `Schatten: Ein Stab von ${stick} m wirft ${shade} m Schatten, ein Baum ${shade * far} m. Wievielmal so lang ist das?`, line: `${shade * far} : ${shade} = _`, answer: far, help: 'Vergleich die beiden Schatten.', once: true },
            { say: 'Mit derselben Zahl nimmst du auch die Höhe mal. Wie hoch ist also der Baum?', line: `${far} · ${stick} m = _ m`, answer: far * stick, help: 'Höhe und Schatten werden mit derselben Zahl malgenommen.', once: true },
        ],
        alone: { given: `Seiten: ${by}-mal so lang`, say: 'Und jetzt ganz allein! Und die Fläche?', line: 'Fläche: _-mal so groß', answer: by * by, help: `${by}-mal nebeneinander und ${by}-mal übereinander.` },
    };
}

/** Sine and cosine: first which side is which. */
export function whichSide(random) {
    const [a, b, c] = pick(random, [[3, 4, 5], [5, 12, 13], [8, 15, 17], [20, 21, 29]]), [far, near] = random() < 0.5 ? [a, b] : [b, a], draw = { figure: sidesFigure([near, far], [`${near}`, `${far}`, `${c}`, 'α']) };
    const share = (one, other) => `${one}/${other}`, sine = random() < 0.5;
    const sin = { answer: share(far, c), wrong: [share(near, c), share(far, near)], help: 'Oben steht die Seite gegenüber von α.' }, cos = { answer: share(near, c), wrong: [share(far, c), share(near, far)], help: 'Oben steht die kurze Seite, die α berührt.' };
    return {
        key: `${far},${near}`,
        steps: [
            { say: 'Such den Winkel α. Eine Seite berührt ihn nicht: Das ist die Gegenkathete. Wie lang ist sie?', draw, line: 'Gegenkathete = _', answer: far, help: 'Sie liegt α genau gegenüber.' },
            { say: 'Die Hypotenuse liegt dem rechten Winkel gegenüber.', line: 'Hypotenuse = _', answer: c, help: 'Sie ist immer die längste Seite.' },
            { say: 'Der Sinus ist Gegenkathete durch Hypotenuse.', line: 'sin α = _', ...sin },
            { say: 'Der Kosinus nimmt die andere kurze Seite, die Ankathete. Sie liegt an α an.', line: 'cos α = _', ...cos },
        ],
        alone: { draw, line: `${sine ? 'sin' : 'cos'} α = _`, ...(sine ? sin : cos) },
    };
}

/** What comes to a point holds a third. */
export function onlyAThird(random) {
    const [r, h] = pick(random, [[2, 3], [3, 4], [3, 5], [2, 6], [4, 3], [6, 5], [5, 6], [3, 10], [4, 6], [6, 10]]), ground = r * r, draw = { figure: solidFigure('cone', { r: `r = ${r} cm`, h: `h = ${h} cm` }) }, ball = integer(random, 2, 5);
    return {
        key: `${r},${h}`,
        steps: [
            { say: 'Der Kegel steht auf einem Kreis. Rechne r\u00a0·\u00a0r für die Grundfläche. Das π lässt du stehen.', draw, line: `${r} · ${r} = _`, answer: ground, help: 'Nimm den Radius mit sich selbst mal.' },
            { say: 'Mal die Höhe: So viel würde in einen Zylinder passen.', line: `${ground} · ${h} = _`, answer: ground * h, help: 'Grundfläche mal Höhe.' },
            { say: 'Der Kegel läuft spitz zu. In ihn passt nur ein Drittel davon.', line: `${ground * h} : 3 = _`, answer: (ground * h) / 3, help: 'Teile durch 3.' },
            { say: `Eine Kugel hat außen 4\u00a0·\u00a0r²\u00a0·\u00a0π. Wie viel ist das bei r = ${ball} cm?`, draw: { figure: solidFigure('ball', { r: `r = ${ball} cm` }) }, line: 'Oberfläche = _ · π cm²', answer: 4 * ball * ball, help: `Rechne zuerst ${ball} · ${ball}.`, once: true },
        ],
        alone: { draw, line: 'Volumen = _ · π cm³', answer: (ground * h) / 3, help: 'Grundfläche mal Höhe, davon ein Drittel.' },
    };
}

/** 180° are π; every other angle is a part of it. */
export function partOfPi(random) {
    const [n, k] = pick(random, [[2, 3], [3, 2], [3, 4], [3, 5], [4, 3], [4, 5], [4, 7], [6, 5], [6, 7]]), one = 180 / n, m = pick(random, [2, 3, 4, 6].filter((other) => other !== n)), part = { 2: 'die Hälfte', 3: 'ein Drittel', 4: 'ein Viertel', 6: 'ein Sechstel' };
    return {
        key: `${n},${k}`,
        steps: [
            { say: `Im Bogenmaß sind 180° gleich π. Wie oft passen ${one}° in 180°?`, line: `180 : ${one} = _`, answer: n, help: `Zähl in ${one}er-Schritten.` },
            { say: `${one}° ist also ${part[n]} von π. Schreib es als Bruch.`, line: `${one}° = π/_`, answer: n, help: 'Unten steht, wie oft es hineinpasst.' },
            { say: `${one * k}° sind mehr davon. Wie viele Stücke von ${one}° sind es?`, line: `${one * k}° = _ · π/${n}`, answer: k, help: `Rechne ${one * k} : ${one}.` },
            { say: `Und zurück: π/${m} ist ${part[m]} von 180°.`, line: `π/${m} = _°`, answer: 180 / m, help: `Rechne 180 : ${m}.`, once: true },
        ],
        alone: { line: `${one * k}° = _ · π/${n}`, answer: k, help: `π/${n} sind ${one}°. Wie oft passt das hinein?` },
    };
}

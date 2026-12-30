// Lessons for classes 6 to 10 about what tasks/maths-measured.js asks: rhombus and kite, parts of a circle, the outside of what comes to a point, how far apart two points are. A script draws its own numbers and gives the steps in which a dragon shows it (plan.js: round). Pure.
import { kiteFigure, pieFigure, sidesFigure, solidFigure } from '../../tasks/shape-figures.js';
import { MINUS, whole } from '../../tasks/notation.js';
import { integer, pick } from '../../tasks/chance.js';

/** The rectangle round it is twice as large. */
export function halfTheBox(random) {
    const rhombus = random() < 0.5, e = 2 * integer(random, 3, 8), f = integer(random, 3, 9), all = e * f, side = pick(random, [4, 5, 6, 7, 8, 9, 10, 11, 12].filter((one) => one !== e && one !== f)), other = side + integer(random, 2, 6), draw = { figure: kiteFigure(e, f, rhombus ? 0.5 : 0.3, [`${e} cm`, `${f} cm`]) }, name = rhombus ? 'die Raute' : 'das Drachenviereck';
    return {
        key: `${e},${f}`,
        steps: [
            { say: `Die Diagonalen stehen senkrecht aufeinander. Denk dir ein Rechteck um ${name}.`, draw, line: `${e} · ${f} = _`, answer: all, help: 'Es ist so hoch und so breit, wie die Diagonalen lang sind.' },
            { say: 'An den vier Ecken bleibt genauso viel vom Rechteck übrig, wie innen liegt.', line: `${all} : 2 = _`, answer: all / 2, help: `Die Hälfte von ${all}.` },
            { say: `Eine Raute hat vier gleich lange Seiten. Eine ist ${side} cm lang. Wie groß ist der Umfang?`, draw: null, line: `4 · ${side} cm = _ cm`, answer: 4 * side, help: `Viermal die ${side}.`, once: true },
            { say: `Beim Drachenviereck gibt es jede Seite zweimal: hier ${side} cm und ${other} cm.`, draw: null, line: `2 · ${side} cm + 2 · ${other} cm = _ cm`, answer: 2 * (side + other), help: `Zweimal die ${side} und zweimal die ${other}.`, once: true },
        ],
        alone: { draw, line: 'Fläche: _ cm²', answer: all / 2, help: 'Diagonale mal Diagonale, davon die Hälfte.' },
    };
}

/** How large a part of the whole circle it is, then that part of area and way round. The radius is never the answer, too. */
export function pieceOfCircle(random) {
    const [angle, part, r] = pick(random, [[90, 4, 6], [90, 4, 8], [90, 4, 10], [90, 4, 12], [60, 6, 12], [120, 3, 6], [120, 3, 9], [120, 3, 12], [180, 2, 4], [180, 2, 6], [180, 2, 8], [45, 8, 4], [45, 8, 12], [72, 5, 10]]), draw = { figure: pieFigure(100 / part, [`${angle}°`, `r = ${r} cm`]) }, outer = integer(random, 4, 9), inner = integer(random, 2, outer - 1);
    return {
        key: `${angle},${r}`,
        steps: [
            { say: `Ganz herum sind es 360°. Wie oft passt das Stück mit ${angle}° in den Kreis?`, draw, line: `360 : ${angle} = _`, answer: part, help: `Leg in Gedanken ein Stück neben das andere, bis der Kreis voll ist.` },
            { say: 'Der ganze Kreis ist r\u00a0·\u00a0r\u00a0·\u00a0π groß. Das π lässt du stehen.', line: `${r} · ${r} = _`, answer: r * r, help: 'Nimm den Radius mit sich selbst mal.' },
            { say: 'Davon nimmst du den einen Teil. Das ist die Fläche vom Kreisausschnitt, mal π.', line: `${r * r} : ${part} = _`, answer: (r * r) / part, help: `Teil den ganzen Kreis in ${part} gleiche Stücke.` },
            { say: `Beim Bogen genauso: Ganz herum sind es 2 · ${r} = ${2 * r}, mal π. Davon wieder der eine Teil.`, line: `${2 * r} : ${part} = _`, answer: (2 * r) / part, help: `Der Weg ganz herum, geteilt durch ${part}.`, once: true },
            { say: `Ein Ring: außen ${outer} cm Radius, innen ${inner} cm. Zieh den kleinen Kreis vom großen ab.`, draw: null, line: `${outer * outer} ${MINUS} ${inner * inner} = _`, answer: outer * outer - inner * inner, help: `Groß: ${outer} · ${outer}, klein: ${inner} · ${inner}.`, once: true },
        ],
        alone: { draw, line: 'Fläche: _ · π cm²', answer: (r * r) / part, help: `Zuerst der ganze Kreis. Dann schau, wie oft ${angle}° in 360° passt.` },
    };
}

/** The mantle rolled out, the ground, both together; four triangles and a square. */
export function unrolled(random) {
    const r = integer(random, 2, 8), s = r + integer(random, 2, 6), draw = { figure: solidFigure('cone', { r: `r = ${r} cm`, s: `s = ${s} cm` }) }, a = 2 * integer(random, 2, 5), high = a / 2 + integer(random, 2, 6), pyramid = { figure: solidFigure('pyramid', { g: `a = ${a} cm`, s: `${high} cm` }) };
    return {
        key: `${r},${s}`,
        steps: [
            { say: 'Der Mantel vom Kegel ist r\u00a0·\u00a0s\u00a0·\u00a0π groß. Dabei ist s die Mantellinie, der schräge Weg nach oben.', draw, line: `${r} · ${s} = _`, answer: r * s, help: 'Radius mal Mantellinie. Das π lässt du stehen.' },
            { say: 'Unten sitzt noch ein Kreis: r\u00a0·\u00a0r\u00a0·\u00a0π.', line: `${r} · ${r} = _`, answer: r * r, help: 'Nimm den Radius mit sich selbst mal.' },
            { say: 'Mantel und Kreis sind zusammen die Oberfläche, wieder mal π.', line: `${r * s} + ${r * r} = _`, answer: r * s + r * r, help: 'Zähl die beiden Flächen zusammen.' },
            { say: 'Eine quadratische Pyramide hat außen vier gleiche Dreiecke. Wie groß ist eines davon?', draw: pyramid, line: `${a} · ${high} : 2 = _`, answer: (a * high) / 2, help: 'Grundseite mal Höhe vom Dreieck, davon die Hälfte. Nimm nicht die Höhe der Pyramide.', once: true },
            { say: 'Viermal dieses Dreieck, und unten das Quadrat dazu.', line: `4 · ${(a * high) / 2} + ${a * a} = _`, answer: 2 * a * high + a * a, help: `Zuerst 4 · ${(a * high) / 2}.`, once: true },
        ],
        alone: { draw, line: 'Oberfläche: _ · π cm²', answer: r * s + r * r, help: 'Mantel r · s und Kreis r · r, beides zusammen.' },
    };
}

const point = (name, x, y) => `${name}(${whole(x)}|${whole(y)})`;
/** Across and up are the short sides of a triangle. */
export function acrossAndUp(random) {
    const [dx, dy, far] = pick(random, [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [12, 5, 13], [5, 12, 13]]), x = integer(random, -4, 4), y = integer(random, -4, 4), stepped = 'Zähl die Schritte. Über die Null hinweg zählst du beide Seiten zusammen.';
    const given = `${point('A', x, y)} und ${point('B', x + dx, y + dy)}`;
    return {
        key: `${dx},${dy},${x},${y}`,
        given,
        steps: [
            { say: 'Die erste Zahl sagt, wie weit rechts ein Punkt liegt. Wie weit ist es waagrecht von A nach B?', line: `Von ${whole(x)} bis ${whole(x + dx)}: _`, answer: dx, help: stepped },
            { say: 'Die zweite Zahl sagt, wie hoch er liegt. Wie weit ist es senkrecht?', line: `Von ${whole(y)} bis ${whole(y + dy)}: _`, answer: dy, help: stepped },
            { say: 'Das sind die kurzen Seiten von einem rechtwinkligen Dreieck. Der Abstand ist die lange.', draw: { figure: sidesFigure([dx, dy], [`${dx}`, `${dy}`, '?']) }, line: `${dx} · ${dx} + ${dy} · ${dy} = _`, answer: far * far, help: `${dx * dx} und ${dy * dy} zusammen.` },
            { say: 'So viel ist der Abstand mal sich selbst. Zieh also noch die Wurzel.', line: `√${far * far} = _`, answer: far, help: `Welche Zahl mal sich selbst gibt ${far * far}?` },
        ],
        alone: { given, line: 'Abstand: _', answer: far, help: `Waagrecht ${dx}, senkrecht ${dy}. Dann hilft der Satz des Pythagoras.` },
    };
}

// What is measured at a few more shapes: rhombus and kite by their diagonals, parts of a circle and rings, the outside of cone, pyramid and ball, how far apart two points of the grid are.
// Placed after LehrplanPLUS: Realschule 6, 3 (rhombus and kite), 9, 3 and 4 (points in the grid, sectors), 10, 2 (surfaces); Gymnasium 8, 7 and 10, 5; Mittelschule 8, 3 and 4.
import { amount, commas, of } from './amount.js';
import { typed } from './answers.js';
import { integer, pick, shuffled } from './chance.js';
import { whole } from './notation.js';
import { kiteFigure, pieFigure, sidesFigure, solidFigure } from './shape-figures.js';

const cm = (number) => of(number, 'cm'), square = (number) => of(number, 'cm²'), PI_LONG = 'π\u00a0cm', PI_WIDE = 'π\u00a0cm²';

export function kites(random) {
    const way = integer(random, 0, 5), rhombus = integer(random, 0, 1), name = rhombus ? 'Raute' : 'Drachenviereck', e = 2 * integer(random, 2, 10), f = integer(random, 3, 15), all = e * f, half = all / 2;
    const drawn = (asked = -1) => kiteFigure(e, f, rhombus ? 0.5 : 0.3, [cm(e), cm(f)], asked), round = `Das Rechteck darum ist ${e} · ${f} = ${all} groß.`;
    if (way < 3) return amount(random, `${name}: Diagonalen ${cm(e)} und ${cm(f)}.  Flächeninhalt = ?`, 'cm²', half, [all, 2 * (e + f), e + f, half + e], `${round} Davon die Hälfte: ${all} : 2 = ${half}.`, drawn());
    if (way === 3) return amount(random, `${name}: ${square(half)} groß, eine Diagonale ${cm(e)}.  Die andere = ?`, 'cm', f, [f / 2, 2 * f, f + 1].filter(Number.isInteger), `Das Rechteck darum ist doppelt so groß: ${all}. ${all} : ${e} = ${f}.`, drawn(1));
    const a = integer(random, 3, 15), b = a + integer(random, 2, 9), h = integer(random, 2, a - 1);
    if (way === 4 && rhombus) return amount(random, `Raute: Seite ${cm(a)}, Höhe ${cm(h)}.  Flächeninhalt = ?`, 'cm²', a * h, [(a * h) / 2, 4 * a, 2 * (a + h)], `So groß wie ein Rechteck mit derselben Seite und Höhe: ${a} · ${h} = ${a * h}.`);
    if (rhombus) return amount(random, `Raute: Seite ${cm(a)}.  Umfang = ?`, 'cm', 4 * a, [2 * a, a * a, 3 * a], `Alle vier Seiten sind gleich lang: 4 · ${a} = ${4 * a}.`);
    return amount(random, `Drachenviereck: Seiten ${cm(a)} und ${cm(b)}.  Umfang = ?`, 'cm', 2 * (a + b), [a + b, a * b, 2 * a + b], `Jede Seite gibt es zweimal: 2 · ${a} + 2 · ${b} = ${2 * (a + b)}.`);
}

const PARTS = [[30, 1, 12], [36, 1, 10], [40, 1, 9], [45, 1, 8], [60, 1, 6], [72, 1, 5], [90, 1, 4], [120, 1, 3], [180, 1, 2], [240, 2, 3], [270, 3, 4], [300, 5, 6]]; // angle, and which part of 360° it is
/** One of these parts and a radius for it, so that the part of what the whole circle has comes out even. */
const fitting = (random, parts, whatOf) => pick(random, parts.flatMap((part) => Array.from({ length: 17 }, (_, n) => [part, n + 2])).filter(([[, , bottom], r]) => whatOf(r) % bottom === 0 && whatOf(r) > bottom));
/** 36 -> the 5/6 of it, in the words of an explanation. */
const share = (all, top, bottom) => (top === 1 ? `${all} : ${bottom} = ${all / bottom}.` : `${all} : ${bottom} = ${all / bottom}, davon ${top}: ${top} · ${all / bottom} = ${(top * all) / bottom}.`);
export function circleParts(random) {
    const way = integer(random, 0, 6);
    if (way > 5) {
        const outer = integer(random, 3, 13), inner = integer(random, 1, outer - 1), right = outer * outer - inner * inner;
        return typed(`Kreisring: außen ${cm(outer)}, innen ${cm(inner)} Radius.  Fläche = ? · ${PI_WIDE}`, right, `Großer Kreis: ${outer} · ${outer} = ${outer * outer}. Kleiner: ${inner} · ${inner} = ${inner * inner}. ${outer * outer} − ${inner * inner} = ${right}.`);
    }
    const long = way > 3, [[angle, top, bottom], r] = fitting(random, way === 3 ? PARTS.filter(([, up]) => up === 1) : PARTS, long ? (one) => 2 * one : (one) => one * one), all = long ? 2 * r : r * r, right = (top * all) / bottom, part = `${angle}° von 360° sind ${top}/${bottom}.`;
    const drawn = pieFigure((angle * 100) / 360, [`${right} · π`, `${angle}°`, `r = ${cm(r)}`]);
    if (long) return typed(`Kreisbogen: Radius ${cm(r)}, Winkel ${angle}°.  Länge = ? · ${PI_LONG}`, right, `${part} Ganz herum: 2 · ${r} = ${all}. ${share(all, top, bottom)}`, drawn);
    if (way < 3) return typed(`Kreisausschnitt: Radius ${cm(r)}, Winkel ${angle}°.  Fläche = ? · ${PI_WIDE}`, right, `${part} Der ganze Kreis: ${r} · ${r} = ${all}. ${share(all, top, bottom)}`, drawn);
    return amount(random, `Kreisausschnitt: Radius ${cm(r)}, Fläche ${right} · ${PI_WIDE}.  Winkel = ?`, '°', angle, [angle / 2, 2 * angle, right], `Der ganze Kreis: ${r} · ${r} = ${all}. ${all} : ${right} = ${bottom}, also 360° : ${bottom} = ${angle}°.`, pieFigure((angle * 100) / 360, [`${angle}°`, `r = ${cm(r)}`]));
}

const LEANING = [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13], [9, 12, 15], [12, 9, 15], [8, 15, 17], [15, 8, 17]]; // radius, height, side line
export function pointedSurfaces(random) {
    const way = integer(random, 0, 6), r = integer(random, 2, 10), s = r + integer(random, 1, 10), mantle = r * s, cone = solidFigure('cone', { r: `r = ${cm(r)}`, s: `s = ${cm(s)}` });
    if (way < 2) return typed(`Kegel: Radius ${cm(r)}, Mantellinie ${cm(s)}.  Mantelfläche = ? · ${PI_WIDE}`, mantle, `Mantelfläche = r · s · π, und ${r} · ${s} = ${mantle}.`, cone);
    if (way === 2) return typed(`Kegel: Radius ${cm(r)}, Mantellinie ${cm(s)}.  Oberfläche = ? · ${PI_WIDE}`, r * r + mantle, `Unten ein Kreis: ${r} · ${r} = ${r * r}. Der Mantel: ${r} · ${s} = ${mantle}. Zusammen ${r * r + mantle}, mal π.`, cone);
    if (way === 3) { const [radius, high, side] = pick(random, LEANING); return amount(random, `Kegel: Radius ${cm(radius)}, Höhe ${cm(high)}.  Mantellinie = ?`, 'cm', side, [radius + high, side + 1, side - 1], `Radius, Höhe und Mantellinie bilden ein rechtwinkliges Dreieck: ${radius} · ${radius} + ${high} · ${high} = ${side * side} = ${side}².`, sidesFigure([radius, high], [cm(radius), cm(high), cm(side)], 2)); }
    if (way === 4) return typed(`Kugel: Oberfläche ${whole(4 * r * r)} · ${PI_WIDE}.  Radius in cm`, r, `Oberfläche = 4 · r² · π. ${whole(4 * r * r)} : 4 = ${r * r}, und ${r} · ${r} = ${r * r}.`);
    const a = integer(random, 2, 12), high = integer(random, Math.max(3, Math.ceil(a / 2) + 1), 14), sides = 2 * a * high, faces = `Ein Dreieck: ${a} · ${high} : 2 = ${commas((a * high) / 2)}, vier davon ${sides}.`, body = solidFigure('pyramid', { g: `a = ${cm(a)}`, s: cm(high) });
    if (way === 5) return amount(random, `Quadratische Pyramide: a\u00a0=\u00a0${cm(a)}, Seitenhöhe ${cm(high)}.  Mantel = ?`, 'cm²', sides, [2 * sides, sides / 2, sides + a * a], faces, body);
    return amount(random, `Quadratische Pyramide: a\u00a0=\u00a0${cm(a)}, Seitenhöhe ${cm(high)}.  Oberfläche = ?`, 'cm²', a * a + sides, [sides, a * a + 2 * sides, a * high], `${faces} Unten ein Quadrat: ${a * a}. Zusammen ${a * a + sides}.`, body);
}

const RIGHT_ANGLED = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15]], point = (name, x, y) => `${name}(${whole(x)}|${whole(y)})`;
export function gridDistance(random) {
    const way = integer(random, 0, 5), x = integer(random, -8, 6), y = integer(random, -8, 6), [right, up] = [pick(random, [-1, 1]), pick(random, [-1, 1])], asks = (dx, dy) => `${point('A', x, y)} und ${point('B', x + right * dx, y + up * dy)}.  Abstand = `;
    if (way < 3) {
        const [short, long, all] = pick(random, RIGHT_ANGLED), [dx, dy] = shuffled(random, [short, long]);
        return typed(`${asks(dx, dy)}?`, all, `Waagrecht ${dx}, senkrecht ${dy}: ${dx} · ${dx} + ${dy} · ${dy} = ${all * all}. Und ${all} · ${all} = ${all * all}.`, sidesFigure([dx, dy], [String(dx), String(dy), String(all)], 2));
    }
    if (way === 5) { const far = integer(random, 2, 12), flat = integer(random, 0, 1); return typed(`${flat ? asks(far, 0) : asks(0, far)}?`, far, `Beide liegen ${flat ? 'auf einer Höhe' : 'übereinander'}. Von ${whole(flat ? x : y)} bis ${whole((flat ? x : y) + (flat ? right : up) * far)} sind es ${far}.`); }
    const dx = integer(random, 1, 7), dy = integer(random, 1, 7) , all = dx * dx + dy * dy;
    return typed(`${asks(dx, dy)}√?`, all, `Waagrecht ${dx}, senkrecht ${dy}: ${dx} · ${dx} + ${dy} · ${dy} = ${all}. Der Abstand ist die Wurzel daraus.`, sidesFigure([dx, dy], [String(dx), String(dy), `√${all}`], 2));
}

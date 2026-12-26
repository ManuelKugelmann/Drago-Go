// Other wings on a 3D form (data/dragonWingTypes.js), made of numbers like all its parts. Pure.
import { WING_TYPES } from '../../data/dragonWingTypes.js';
import { GRAIN } from './shade.js';
import { along, mirrored, mix, sheet, tube, unit } from './parts.js';

const DEGREE = Math.PI / 180;
const THICK = 0.0035, BOW = 0.045; // half of the skin, how far a wing bows to the side; heights of the dragon
const DIM = 0.3, WARMER = 0.45; // darker ones than this get so much of the hide's colour, else nothing on them can be seen
const RIM = 0.55; // how light the edge of another colour is
const PALE = [0.93, 0.96, 0.95];
const ROWS = [0, 0.4, 0.74, 1], BETWEEN = [1 / 3, 2 / 3]; // of a skin from its root to its edge, and between two rays

/** A value of a row between the one before i and i, on a curve through all of them. */
const between = (row, i, share) => row[i].map((next, k) => {
    const value = row[i - 1][k], before = (row[i - 2] ?? row[i - 1])[k], after = (row[i + 1] ?? row[i])[k], from = (next - before) / 2, to = (after - value) / 2;
    return value + share * (from + share * (3 * (next - value) - 2 * from - to + share * (2 * (value - next) + from + to)));
});
/** The same line with a point more between every two, so that a wrist is a bend and no corner. */
const rounded = (line) => line.flatMap((point, i) => (i ? [between(line, i, 0.5), point] : [point]));

/**
 * seat: { root: of the left wing, way: out along it, long: of the painted one }, colours: { wing, horns, hide }: each { lit, dark }
 * -> pieces of both wings; they lie in the plane the wing rests in, the pose folds them out
 */
export function wingsOfType(name, { root, way, long }, given) {
    const colours = Math.max(...given.wing.lit) < DIM ? { ...given, wing: { lit: mix(given.wing.lit, given.hide.lit, WARMER), dark: given.wing.dark } } : given;
    const { arm, fans = [], blades, over } = WING_TYPES[name], back = [-way[1], way[0], 0], pieces = [];
    const place = ([out, behind], aside = 0) => root.map((value, k) => value + (way[k] * out + back[k] * behind) * long + (k === 2 ? BOW * Math.sin(Math.PI * Math.min(1, Math.max(0, out))) + aside : 0));
    const go = ([out, behind], angle, far) => [out + Math.cos(angle * DEGREE) * far, behind + Math.sin(angle * DEGREE) * far];
    const line = arm && rounded(arm);
    if (arm) pieces.push(tube(line.map((at) => place(at)), line.map(([, , wide]) => wide * long), { tones: line.map((_, i) => mix(colours.hide.lit, colours.hide.dark, 0.25 + (0.35 * i) / line.length)), around: 6 }));
    for (const { from, rays, sag, bones, rim } of fans) {
        const { lit, dark } = colours.wing, edge = colours.horns, columns = [], shades = [], rows = rim < 1 ? [0, rim - 0.01, rim + 0.01, 1] : ROWS;
        rays.forEach(([angle, far], i) => {
            for (const share of i ? [...BETWEEN, 1] : [1]) {
                const [a, b] = i ? between(rays, i, share) : [angle, far], drawn = 1 - sag * Math.sin(Math.PI * share);
                columns.push(rows.map((row) => place(go(from, a, b * row * (1 - (1 - drawn) * row * row)))));
                const vein = share === 1 && !bones ? 0.3 : 0;
                shades.push(rows.map((row) => (row > rim ? mix(edge.dark, edge.lit, RIM) : mix(mix(dark, lit, Math.min(1, 0.25 + row)), dark, vein))));
            }
            if (bones) pieces.push(tube([0, 0.5, 1].map((share) => place(go(from, angle, far * share))), [1, 0.75, 0.2].map((share) => bones * long * share), { tones: [0.5, 0.65, 0.8].map((share) => mix(colours.hide.dark, colours.hide.lit, share)), around: 4 }));
        });
        const skin = sheet(columns, THICK, shades);
        skin.grain = [0, 1].flatMap(() => columns.flatMap((_, i) => rows.map((row) => [i / (BETWEEN.length + 1), GRAIN.skin + row])));
        pieces.push(skin);
    }
    const layer = ({ of, flat, list, sharp, round, veined, grain = 'feather', pale = 0 }, aside) => list.forEach(([out, behind, angle, far, wide], i) => {
        const [lit, dark] = [colours[of].lit, colours[of].dark].map((tone) => mix(tone, PALE, pale)), shares = sharp ? [0, 0.12, 0.4, 0.72, 0.92, 1] : [0, 0.16, 0.42, 0.72, 0.9, 1], widths = sharp ? [0.5, 0.75, 1, 0.8, 0.35, 0.02] : round ? [0.12, 0.5, 0.95, 0.96, 0.62, 0.05] : [0.35, 0.76, 1, 0.96, 0.66, 0.06], ends = [place([out, behind]), place(go([out, behind], angle, far))];
        const across = unit([ends[1][1] - ends[0][1], ends[0][0] - ends[1][0], 0]), line = shares.map((share) => place(go([out, behind], angle, far * share), aside + 0.003 * i)), deeper = i % 2 ? 0.12 : 0;
        const one = tube(line, widths.map((value) => value * wide * long), { flat, across, tones: shares.map((share) => mix(dark, lit, Math.max(0, (sharp ? 0.15 : 0.35) + 0.65 * share - deeper))), around: 4 });
        if (!sharp) one.grain = shares.flatMap((share) => Array.from({ length: 4 }, (_, k) => [Math.cos((k / 4) * Math.PI * 2), GRAIN[grain] + share]));
        pieces.push(one);
        if (veined) pieces.push(tube([0, 0.5, 0.94].map((share) => place(go([out, behind], angle, far * share), aside + 0.003 * i)), [0.011, 0.009, 0.002].map((value) => value * long * 1.5), { tones: [dark, dark, along([dark, lit], 0.4)], around: 4 }));
    });
    if (blades) layer(blades, 0);
    if (over) layer(over, 0.014);
    return pieces.flatMap((piece) => [piece, mirrored(piece)]);
}

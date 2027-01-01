// Trees without leaves, drawn by code into the sheet of plants (pictures.js) while it is winter on the real map: a bough for each mass of a crown, which the shader roots in the stem or in a limb, and whole
// bare trees for afar. How they grow: three/boughs.js. They are drawn as in an animated film: clear pointed strokes, a sunny and a shady side with an edge between them.
// Of a bough the picture holds its form instead of colours: red and green say where its surface looks, across and up, blue nothing; the shader lights it wherever it points (plant-materials.js).
import { bough, smooth } from '../../three/boughs.js';
import { canvasOf } from '../../drawn.js';

/** By level of a shoot: into how many strips side by side it is drawn, each looking another way, and how many pieces lie between two of its bends. */
const STRIPS = [6, 5, 3, 1], PIECES = [4, 4, 3, 2];
/** No line is finer than this, px: what is finer goes lost from a few steps away. */
const FINEST = 0.9;
/** A whole tree in its own colours: how bright each strip is by how much it looks to the light, and the light (up and to the left, as on all that is painted). */
const TONES = [[-0.55, 'rgb(70 54 50)'], [-0.05, 'rgb(96 77 69)'], [0.34, 'rgb(128 105 91)'], [2, 'rgb(164 138 117)']], LIGHT = [-0.5, 0.87];
/** Here and there a brown leaf still hangs: so many to a picture, in shares of it so large, in these colours. */
const LEFT = { many: 11, long: 0.050, wide: 0.022, colors: ['rgb(150 98 58)', 'rgb(172 122 70)', 'rgb(128 82 54)'] };

const facing = (x, up) => `rgb(${Math.round(128 + 127 * x)} ${Math.round(128 + 127 * up)} 0)`;
const painted = (x, up) => TONES.find(([to]) => x * LIGHT[0] + up * LIGHT[1] < to)[1];

function draw(size, shoots, colorOf, leaves = false) {
    const [canvas, ctx] = canvasOf(size, size), deepest = Math.max(...shoots.map(({ level }) => level));
    for (const shoot of [...shoots].reverse()) {
        const line = smooth(shoot, PIECES[shoot.level]), strips = STRIPS[shoot.level];
        const edge = ({ at: [x, y], half, way }, aside) => { const out = Math.max(half * size, FINEST / 2) * aside; return [x * size - way[1] * out, y * size + way[0] * out]; };
        for (let i = 0; i < line.length - 1; i++) for (let strip = 0; strip < strips; strip++) {
            // a strip reaches a little under the next one and the next piece, so that no seam is seen
            const [a, b] = [line[i], line[i + 1]], from = (strip / strips) * 2 - 1, to = Math.min(1, ((strip + 1.3) / strips) * 2 - 1), looks = strips > 1 ? ((strip + 0.5) / strips) * 2 - 1 : 0;
            ctx.fillStyle = ctx.strokeStyle = colorOf(-a.way[1] * looks, -a.way[0] * looks);
            ctx.beginPath();
            for (const spot of [edge(a, from), edge(a, to), edge(b, to), edge(b, from)]) ctx.lineTo(...spot);
            ctx.closePath(); ctx.fill();
            if (i < line.length - 2) { ctx.lineWidth = 0.6; ctx.stroke(); }
        }
    }
    if (leaves) {
        const ends = shoots.filter(({ level }) => level === deepest);
        for (let i = 0; i < LEFT.many; i++) {
            const [x, y] = ends[Math.floor((((i + 1) * 0.618) % 1) * ends.length)].points.at(-1);
            ctx.fillStyle = LEFT.colors[i % LEFT.colors.length];
            ctx.beginPath();
            ctx.ellipse(x * size, (y + LEFT.long / 2) * size, (LEFT.wide / 2) * size, (LEFT.long / 2) * size, 0.5 * (i % 3 - 1), 0, Math.PI * 2);
            ctx.fill();
        }
    }
    return canvas;
}

/** The bough of one mass of a crown, rooted in the middle of the lower edge; which: each card is another one. There are a dozen of them on a tree: few clear strokes each, or it would be a thicket. */
export const drawnTwigs = (size, which) => draw(size, bough(311 + which * 97, { turn: (which % 3 - 1) * 0.10, wide: 0.046, from: 2, deep: 3, fine: 0.6 }), facing, which === 1);

/** A whole tree for afar. column: a poplar, narrow and steep. */
export const drawnBare = (size, which, column) => draw(size, bough(733 + which * 131, column ? { wide: 0.052, open: 0.45, from: 1 } : { wide: 0.075, open: 1.15, from: 2 }), painted);

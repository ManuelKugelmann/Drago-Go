// The hiking map as a picture: old paper, the shade of the hills, lines of height, lake, woods, signs and ways, painted once for the size it has.
// What moves over it (we ourselves, a ring round a place) lies above it: hike.js.
import { artPath } from '../../art.js';
import { WOODS } from '../../data/hike.js';
import { letGo, unpacked } from '../../unpacked.js';
import { contours } from './land.js';

const INK = '#5b4430', WAY = '#93432b', PAPER = '#efdfb4', WATER = '#8db6bd', SHORE = '#4f7f8c', HEIGHT = '#a9713f';
const ROUND = { side: 0.52, top: 0.66, bottom: 0.5 }; // units of paper round the outermost crossings
const DASH = 0.66;              // of a stroke is drawn, the rest is the gap
const SHADED = 4;               // px of the window for one point of the shade
const LOW = [178, 190, 128], HIGH = [214, 170, 112], SIDE = [-0.62, -0.62]; // colours of valley and top; where the light comes from
const LETTERING = '700 {}px Georgia, serif';

/** Which map fits into a box of px: { across, down, tall, unit: px between two crossings beside each other }. */
export function fitOf({ width, height }) {
    const across = Math.max(3, Math.min(7, Math.floor(width / 84 - 2 * ROUND.side + 1))), unit = Math.min(124, width / (across - 1 + 2 * ROUND.side)), rows = height / unit;
    const down = Math.max(3, Math.min(6, Math.round((rows - ROUND.top - ROUND.bottom) / 1.02) + 1)), tall = Math.max(0.78, Math.min(1.3, (rows - ROUND.top - ROUND.bottom) / (down - 1)));
    return { across, down, tall };
}

/** All pictures of a map, by name; one that is missing is drawn. -> { of(name), leave() } */
export async function loadSigns(names) {
    const pictures = new Map(await Promise.all(names.map(async (name) => [name, await unpacked(artPath(name)).catch(() => null)])));
    return { of: (name) => pictures.get(name) ?? null, leave: () => pictures.forEach(letGo) };
}

/**
 * Paints the map of `hike` on the canvas, which is as large as its box says. pictures: loadSigns(). letters: of the compass, from north clockwise.
 * -> { at({ x, y }): px in the box, unit: px of one unit }
 */
export function paintMap(canvas, hike, { width, height, pictures, letters }) {
    const { land, seats, woods, band, home, market, signs } = hike, { across, down, tall } = land, sharp = Math.min(2, window.devicePixelRatio || 1);
    const unit = Math.min(width / (across - 1 + 2 * ROUND.side), height / ((down - 1) * tall + ROUND.top + ROUND.bottom)), left = (width - (across - 1) * unit) / 2, top = (height - ((down - 1) * tall + ROUND.top + ROUND.bottom) * unit) / 2 + ROUND.top * unit;
    const at = ({ x, y }) => [left + x * unit, top + y * unit], ctx = canvas.getContext('2d');
    Object.assign(canvas, { width: Math.round(width * sharp), height: Math.round(height * sharp) });
    ctx.scale(sharp, sharp);
    ctx.lineCap = ctx.lineJoin = 'round';
    const line = (points) => { ctx.beginPath(); points.forEach((point, i) => ctx[i ? 'lineTo' : 'moveTo'](...at(point))); };
    const put = (name, [x, y], size, turned = false) => {
        const picture = pictures.of(name);
        if (!picture) return false;
        const { width: w, height: h } = picture, scale = size / Math.sqrt(w * h);
        ctx.save(); ctx.translate(x, y); ctx.scale(turned ? -scale : scale, scale); ctx.drawImage(picture, -w / 2, -h / 2); ctx.restore();
        return true;
    };

    if (land.hills) shade();
    if (land.hills) heights();
    if (land.lake) lake(land.lake);
    woods.forEach((tree, i) => put(WOODS[tree.kind], at(tree), unit * 0.36 * tree.size, i % 2 === 1) || drawnTree(at(tree), tree));
    for (const [id, seat] of seats) { const name = id === home ? 'home' : id === market ? 'market' : signs.get(id); put(`hike/${name}`, at(seat), unit * 0.47) || drawnSign(at(seat), name); }
    ways();
    rose();
    return { at, unit };

    /** Valleys greenish, tops brownish, the sides away from the light darker: laid thinly over the paper, and gone towards its edge. */
    function shade() {
        const wide = Math.ceil(width / SHADED), high = Math.ceil(height / SHADED), small = Object.assign(document.createElement('canvas'), { width: wide, height: high }), pale = small.getContext('2d'), all = pale.createImageData(wide, high);
        const level = (i, j) => land.level({ x: (i * SHADED - left) / unit, y: (j * SHADED - top) / unit }), rows = Array.from({ length: high + 1 }, (_, j) => Array.from({ length: wide + 1 }, (__, i) => level(i, j)));
        for (let j = 0; j < high; j++) for (let i = 0; i < wide; i++) {
            const here = rows[j][i], fall = ((rows[j][i + 1] - here) * SIDE[0] + (rows[j + 1][i] - here) * SIDE[1]) * (unit / SHADED) * 0.055, up = Math.min(1, here / 5.5), n = (j * wide + i) * 4;
            const edge = Math.min(1, Math.min(i, wide - 1 - i, j, high - 1 - j) / 9), lit = 1 + Math.max(-0.3, Math.min(0.16, -fall));
            for (let c = 0; c < 3; c++) all.data[n + c] = (LOW[c] + (HIGH[c] - LOW[c]) * up) * lit;
            all.data[n + 3] = 150 * edge * edge * (3 - 2 * edge);
        }
        pale.putImageData(all, 0, 0);
        ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(small, 0, 0, wide * SHADED, high * SHADED); ctx.restore();
    }
    function heights() {
        ctx.save();
        ctx.beginPath(); ctx.rect(unit * 0.14, unit * 0.14, width - unit * 0.28, height - unit * 0.28); ctx.clip();
        const far = (x, y) => Math.min(...[...land.nodes.values(), ...seats.values(), ...woods].map((one) => Math.hypot(one.x - x, one.y - y)), ...(land.lake ? [Math.hypot(land.lake.x - x, land.lake.y - y) - land.lake.wide] : []), ...land.ways.flatMap((way) => way.points.filter((_, i) => i % 3 === 0).map((one) => Math.hypot(one.x - x, one.y - y) * 1.2)), x + y > 0.8 ? 9 : 0);
        for (const { level, pieces } of contours(land)) {
            Object.assign(ctx, { strokeStyle: HEIGHT, lineWidth: level % 5 ? 1.15 : 1.9, globalAlpha: 0.78 });
            ctx.beginPath();
            for (const [x1, y1, x2, y2] of pieces) { ctx.moveTo(...at({ x: x1, y: y1 })); ctx.lineTo(...at({ x: x2, y: y2 })); }
            ctx.stroke();
            const inside = pieces.filter(([x, y]) => x > -0.25 && y > -0.3 && x < across - 0.75 && y < (down - 1) * tall + 0.25), spots = [];
            for (const piece of inside.sort((a, b) => far(b[0], b[1]) - far(a[0], a[1]))) if (spots.length < 2 && spots.every(([x, y]) => Math.hypot(x - piece[0], y - piece[1]) > 1.6)) spots.push(piece);
            ctx.globalAlpha = 1;
            for (const [x1, y1, x2, y2] of spots) number(hike.base + level * band.lines, at({ x: (x1 + x2) / 2, y: (y1 + y2) / 2 }), Math.atan2(y2 - y1, x2 - x1));
        }
        ctx.restore();
    }
    /** A height on its line, written along it and never upside down. */
    function number(metres, [x, y], turn) {
        const upright = Math.abs(turn) > Math.PI / 2 ? turn + Math.PI : turn;
        ctx.save(); ctx.translate(x, y); ctx.rotate(upright);
        write(String(metres), 0, 0, Math.max(11, unit * 0.125), HEIGHT, 4);
        ctx.restore();
    }
    function write(words, x, y, size, colour, halo) {
        Object.assign(ctx, { font: LETTERING.replace('{}', size), textAlign: 'center', textBaseline: 'middle', strokeStyle: PAPER, lineWidth: halo, fillStyle: colour });
        ctx.strokeText(words, x, y); ctx.fillText(words, x, y);
    }
    function lake({ x, y, wide, high, turn }) {
        const shore = Array.from({ length: 40 }, (_, i) => { const a = (i / 40) * Math.PI * 2, r = 1 + 0.09 * Math.sin(a * 3 + x * 5) + 0.05 * Math.sin(a * 5 + y * 3), px = Math.cos(a) * wide * r, py = Math.sin(a) * high * r; return { x: x + px * Math.cos(turn) - py * Math.sin(turn), y: y + px * Math.sin(turn) + py * Math.cos(turn) }; });
        line(shore); ctx.closePath();
        Object.assign(ctx, { fillStyle: WATER, strokeStyle: SHORE, lineWidth: 1.6 });
        ctx.fill(); ctx.stroke();
        ctx.save(); ctx.clip();
        Object.assign(ctx, { strokeStyle: 'rgb(79 127 140 / 0.55)', lineWidth: 1.1 });
        for (const [dx, dy, long] of [[-0.12, -0.1, 0.16], [0.06, 0, 0.22], [-0.08, 0.1, 0.14]]) { line([0, 0.25, 0.5, 0.75, 1].map((t) => ({ x: x + dx + (t - 0.5) * long, y: y + dy * tall + Math.sin(t * Math.PI * 2) * 0.012 }))); ctx.stroke(); }
        ctx.restore();
    }
    function ways() {
        for (const { bare } of land.ways) { Object.assign(ctx, { strokeStyle: PAPER, lineWidth: unit * 0.085, globalAlpha: 0.8 }); line(bare); ctx.stroke(); }
        Object.assign(ctx, { globalAlpha: 1, strokeStyle: WAY, lineWidth: Math.max(3, unit * 0.042), lineCap: 'butt' });
        for (const way of land.ways) for (const part of strokesOf(way)) { line(part); ctx.stroke(); }
        ctx.lineCap = 'round';
        for (const node of land.nodes.values()) {
            ctx.beginPath(); ctx.arc(...at(node), Math.max(5, unit * 0.068), 0, 7);
            Object.assign(ctx, { fillStyle: '#fff6da', strokeStyle: WAY, lineWidth: 2.4 }); ctx.fill(); ctx.stroke();
        }
    }
    function rose() {
        const [x, y] = at(land.rose), size = unit * 0.6, half = size / 2 + unit * 0.09;
        star(x, y, size / 2);
        [...letters].forEach((letter, i) => write(letter, x + [0, half, 0, -half][i], y + [-half, 0, half, 0][i], Math.max(13, unit * 0.17), INK, 3));
    }
    /** Eight points in a ring, each half in the light and half in the shade; north is dark blue. */
    function star(x, y, r) {
        const point = (turn, long, wide, light, dark) => [[-1, light], [1, dark]].forEach(([side, colour]) => {
            ctx.save(); ctx.translate(x, y); ctx.rotate(turn); ctx.beginPath(); ctx.moveTo(0, -long); ctx.lineTo(side * wide, -wide); ctx.lineTo(0, 0); ctx.closePath(); ctx.fillStyle = colour; ctx.fill(); ctx.stroke(); ctx.restore();
        });
        Object.assign(ctx, { strokeStyle: INK, lineWidth: 1 });
        ctx.beginPath(); ctx.arc(x, y, r * 0.74, 0, 7); ctx.lineWidth = 2; ctx.stroke(); ctx.lineWidth = 0.9;
        for (let i = 0; i < 4; i++) point(Math.PI / 4 + (i * Math.PI) / 2, r * 0.66, r * 0.13, '#e6c98a', '#b98b45');
        for (let i = 0; i < 4; i++) point((i * Math.PI) / 2, r * 0.98, r * 0.16, i ? '#f3e3b6' : '#4a6a8c', i ? '#8a6a48' : '#2c4560');
    }
    function drawnTree([x, y], { size }) { ctx.beginPath(); ctx.arc(x, y, unit * 0.12 * size, 0, 7); Object.assign(ctx, { fillStyle: '#a9b87c', strokeStyle: INK, lineWidth: 1.2 }); ctx.fill(); ctx.stroke(); }
    function drawnSign([x, y], name) { ctx.beginPath(); ctx.arc(x, y, unit * 0.19, 0, 7); Object.assign(ctx, { fillStyle: '#f7ecc9', strokeStyle: INK, lineWidth: 1.6 }); ctx.fill(); ctx.stroke(); write(name.slice(0, 2), x, y, unit * 0.18, INK, 0.1); }
}

/** The strokes of a way as lines of their own: exactly as many as it counts. */
export function strokesOf({ bare, strokes }) {
    const gone = [0];
    for (let i = 1; i < bare.length; i++) gone.push(gone[i - 1] + Math.hypot(bare[i].x - bare[i - 1].x, bare[i].y - bare[i - 1].y));
    const step = gone.at(-1) / (strokes - 1 + DASH);
    const at = (far) => { const i = Math.max(1, gone.findIndex((one) => one >= far - 1e-9)), t = (far - gone[i - 1]) / (gone[i] - gone[i - 1]); return { x: bare[i - 1].x + (bare[i].x - bare[i - 1].x) * t, y: bare[i - 1].y + (bare[i].y - bare[i - 1].y) * t }; };
    return Array.from({ length: strokes }, (_, n) => { const from = n * step, to = Math.min(gone.at(-1), from + step * DASH); return [at(from), ...bare.filter((__, i) => gone[i] > from && gone[i] < to), at(to)]; });
}

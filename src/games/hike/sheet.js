// The hiking map as a picture, printed like a real one: valleys and hills in their colours, lines of height, fields, woods, water, ways in two widths with their numbers, houses and signs. Painted once for the size it has.
// What moves over it (we ourselves, a ring round a place) lies above it: hike.js.
import { artPath } from '../../art.js';
import { HIKE_GROWN, HIKE_LOOKS } from '../../data/hike.js';
import { letGo, unpacked } from '../../unpacked.js';
import { junctionsOf } from './junction.js';
import { contours } from './land.js';

const INK = '#4c3826', PAPER = '#fdf5dc';
const UNIT = [62, 112], PLACES = 19;   // px between two crossings at least and at most; so many of these squares fill a window if they can
const CLOSEST = 48, FEWEST = 12.5;      // in a very small window they stand closer, never closer than a finger is wide: fewer squares hold no net of ways
const SHADED = 3;                      // px of the window for one point of the colours
const PLACE_PX = 5;                    // px from the middle of a crossing to the outline of its trodden place at least
const LIGHT = [-0.62, -0.62];          // where it comes from
const ROOFS = ['#b5573c', '#a34a35', '#c06a45', '#8f5a48'], FIELDS = [['#e6cf86', '#cdae5f'], ['#c9cf83', '#a9b063'], ['#dcb878', '#bf9553']];

const writing = (unit) => Math.max(11, Math.min(15, unit * 0.148)); // px of the numbers at the ways

/** How large a land fits into a box of px, and how large its numbers are then: { wide, high, writing } in units of land.js. */
export function sizeOf({ width, height }) {
    const squares = (count) => Math.sqrt((width * height) / count), unit = Math.max(CLOSEST, Math.min(UNIT[1], Math.max(UNIT[0], squares(PLACES)), squares(FEWEST)));
    return { wide: width / unit, high: height / unit, writing: writing(unit) / unit };
}

/** All pictures of a map, by name; one that is missing is drawn. -> { of(name), leave() } */
export async function loadSigns(names) {
    const pictures = new Map(await Promise.all(names.map(async (name) => [name, await unpacked(artPath(name)).catch(() => null)])));
    return { of: (name) => pictures.get(name) ?? null, leave: () => pictures.forEach(letGo) };
}
export const picturesOf = (signs) => [...signs.map((sign) => `hike/${sign}`), ...HIKE_GROWN.fir, ...HIKE_GROWN.leafy, HIKE_GROWN.ground];

/**
 * Paints the map of `hike` on the canvas, which is as large as its box says. pictures: loadSigns(). letters: of the compass, from north clockwise. font: of the numbers.
 * -> { at({ x, y }): px in the box, unit: px of one unit }
 */
export function paintMap(canvas, hike, { width, height, pictures, letters, font }) {
    const { land, seats, tags, band, home, market, signs, grown: { woods, fields, houses } } = hike, look = HIKE_LOOKS[band.look], sharp = Math.min(2, window.devicePixelRatio || 1);
    const unit = Math.min(width / land.wide, height / land.high), left = (width - land.wide * unit) / 2, top = (height - land.high * unit) / 2;
    const at = ({ x, y }) => [left + x * unit, top + y * unit], ctx = canvas.getContext('2d');
    Object.assign(canvas, { width: Math.round(width * sharp), height: Math.round(height * sharp) });
    ctx.scale(sharp, sharp);
    ctx.lineCap = ctx.lineJoin = 'round';
    const line = (points) => { ctx.beginPath(); points.forEach((point, i) => ctx[i ? 'lineTo' : 'moveTo'](...at(point))); };
    const stroke = (strokeStyle, lineWidth) => { Object.assign(ctx, { strokeStyle, lineWidth }); ctx.stroke(); };
    const fill = (fillStyle) => { ctx.fillStyle = fillStyle; ctx.fill(); };
    /** foot: its lower edge stands there, not its middle */
    const put = (name, [x, y], size, { turned = false, foot = false } = {}) => {
        const picture = pictures.of(name);
        if (!picture) return false;
        const { width: w, height: h } = picture, scale = size / Math.sqrt(w * h);
        ctx.save(); ctx.translate(x, y); ctx.scale(turned ? -scale : scale, scale); ctx.drawImage(picture, -w / 2, foot ? -h * 0.94 : -h / 2); ctx.restore();
        return true;
    };

    ground();
    fields.forEach(field);
    floor();
    if (band.lines) heights();
    if (land.brook) { line(land.brook); stroke(look.shore, unit * 0.085); stroke(look.water, unit * 0.085 - 2.2); }
    if (land.lake) lake(land.lake);
    ways();
    land.bridges.forEach(bridge);
    const standing = [...woods.map((tree) => ({ ...tree, draw: plant })), ...houses.map((one) => ({ ...one, draw: house })), ...[...seats].map(([id, seat]) => ({ ...seat, y: seat.y + 0.18, sign: id === home ? 'home' : id === market ? 'market' : signs.get(id), draw: sign }))];
    standing.sort((a, b) => a.y - b.y).forEach((one) => one.draw(one));
    tags.forEach(({ x, y, text }) => write(text, ...at({ x, y }), writing(unit), INK, 4.5));
    rose();
    folds();
    return { at, unit };

    /** Valleys and hills in their colours, the sides away from the light darker, and soft patches of a brush over all of it. */
    function ground() {
        const wide = Math.ceil(width / SHADED) + 1, high = Math.ceil(height / SHADED) + 1, small = Object.assign(document.createElement('canvas'), { width: wide, height: high }), pale = small.getContext('2d'), all = pale.createImageData(wide, high);
        const rows = Array.from({ length: high + 1 }, (_, j) => Array.from({ length: wide + 1 }, (__, i) => land.level({ x: (i * SHADED - left) / unit, y: (j * SHADED - top) / unit })));
        for (let j = 0; j < high; j++) for (let i = 0; i < wide; i++) {
            const here = rows[j][i], fall = ((rows[j][i + 1] - here) * LIGHT[0] + (rows[j + 1][i] - here) * LIGHT[1]) * (unit / SHADED) * 0.06 * look.relief, up = Math.min(1, (look.layered ? Math.floor(here) + 0.12 * (here % 1) : here) / 5), n = (j * wide + i) * 4;
            const dabs = 0.018 * (Math.sin(i * 0.21 + Math.sin(j * 0.13) * 2) + Math.sin(j * 0.27 + Math.sin(i * 0.09) * 3)), lit = 1 + dabs + Math.max(-0.3, Math.min(0.14, -fall));
            for (let c = 0; c < 3; c++) all.data[n + c] = (look.low[c] + (look.high[c] - look.low[c]) * up) * lit;
            all.data[n + 3] = 255;
        }
        pale.putImageData(all, 0, 0);
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(small, 0, 0, wide * SHADED, high * SHADED);
        const grass = pictures.of(HIKE_GROWN.ground);
        if (!grass) return;
        const pattern = ctx.createPattern(grass, 'repeat');
        pattern.setTransform(new DOMMatrix().scale(0.42));
        ctx.save(); Object.assign(ctx, { globalCompositeOperation: 'soft-light', globalAlpha: look.layered ? 0.25 : 0.6, fillStyle: pattern }); ctx.fillRect(0, 0, width, height); ctx.restore();
    }
    /** A field: furrows, and a hedge round it. */
    function field({ x, y, wide, high, turn, kind }) {
        const [tone, furrow] = FIELDS[kind], [px, py] = at({ x, y }), w = wide * unit, h = high * unit;
        ctx.save(); ctx.translate(px, py); ctx.rotate(turn); ctx.transform(1, 0.12, -0.1, 1, 0, 0);
        ctx.beginPath(); ctx.roundRect(-w, -h, 2 * w, 2 * h, 5); fill(tone);
        ctx.save(); ctx.clip(); ctx.beginPath(); for (let i = -w; i < w; i += 5) { ctx.moveTo(i, -h); ctx.lineTo(i + 3, h); } stroke(furrow, 1.4); ctx.restore();
        ctx.beginPath(); ctx.roundRect(-w, -h, 2 * w, 2 * h, 5); stroke('rgb(92 104 56 / 0.75)', 1.5);
        ctx.restore();
    }
    /** Under the trees of a wood the ground is dark green, in one piece. */
    function floor() {
        ctx.save(); ctx.beginPath();
        for (const tree of woods) if (tree.deep) { const [x, y] = at(tree), r = unit * 0.155; ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, 7); }
        ctx.globalAlpha = 0.8; fill(look.wood); ctx.restore();
    }
    function heights() {
        const spots = [...land.nodes.values(), ...seats.values(), ...woods, ...houses, ...fields], ends = land.ways.flatMap(({ points }) => points.filter((_, i) => i % 3 === 0)), away = (x, y) => Math.min(...spots.map((one) => Math.hypot(one.x - x, one.y - y)), ...tags.map((one) => Math.hypot((one.x - x) * 0.7, one.y - y)), ...ends.map((one) => Math.hypot(one.x - x, one.y - y)), land.lake ? Math.hypot(land.lake.x - x, land.lake.y - y) - land.lake.wide : 9, Math.hypot(land.rose.x - x, land.rose.y - y) - 0.4, x - 0.2, y - 0.1, land.wide - 0.2 - x, land.high - 0.1 - y);
        for (const { level, pieces } of contours(land)) {
            ctx.beginPath();
            for (const [x1, y1, x2, y2] of pieces) { ctx.moveTo(...at({ x: x1, y: y1 })); ctx.lineTo(...at({ x: x2, y: y2 })); }
            ctx.globalAlpha = 0.85; stroke(look.line, 1.3); ctx.globalAlpha = 1;
            const chosen = [];
            for (const piece of pieces.filter((_, i) => i % 3 === 0).map((one) => [away(one[0], one[1]), one]).sort((a, b) => b[0] - a[0]).map(([, one]) => one)) if (chosen.length < 2 && chosen.every(([x, y]) => Math.hypot(x - piece[0], y - piece[1]) > 1.6)) chosen.push(piece);
            for (const [x1, y1, x2, y2] of chosen) number(hike.base + level * band.lines, at({ x: (x1 + x2) / 2, y: (y1 + y2) / 2 }), Math.atan2(y2 - y1, x2 - x1));
        }
    }
    /** A height on its line, written along it and never upside down. */
    function number(metres, [x, y], turn) {
        const upright = Math.abs(turn) > Math.PI / 2 ? turn + Math.PI : turn;
        ctx.save(); ctx.translate(x, y); ctx.rotate(upright);
        write(String(metres), 0, 0, Math.max(10, Math.min(12.5, unit * 0.12)), look.line, 3.5, 'rgb(246 232 194 / 0.9)');
        ctx.restore();
    }
    function write(words, x, y, size, colour, halo, pale = PAPER) {
        Object.assign(ctx, { font: `700 ${size}px ${font}`, textAlign: 'center', textBaseline: 'middle', strokeStyle: pale, lineWidth: halo, fillStyle: colour });
        ctx.strokeText(words, x, y); ctx.fillText(words, x, y);
    }
    function lake({ x, y, wide, high, turn, seed }) {
        const shore = Array.from({ length: 48 }, (_, i) => { const a = (i / 48) * Math.PI * 2, r = 1 + 0.1 * Math.sin(a * 2 + seed) + 0.08 * Math.sin(a * 3 + seed * 2) + 0.04 * Math.sin(a * 5 + seed), px = Math.cos(a) * wide * r, py = Math.sin(a) * high * r; return { x: x + px * Math.cos(turn) - py * Math.sin(turn), y: y + px * Math.sin(turn) + py * Math.cos(turn) }; });
        line(shore); ctx.closePath(); stroke(look.shore, 2.6); fill(look.water);
        ctx.save(); ctx.clip();
        line(shore); ctx.closePath(); ctx.globalAlpha = 0.35; stroke('#fff', unit * 0.09); ctx.globalAlpha = 0.6;
        for (const [dx, dy, long] of [[-0.14, -0.1, 0.16], [0.08, 0, 0.24], [-0.06, 0.11, 0.15]]) { line([0, 0.25, 0.5, 0.75, 1].map((t) => ({ x: x + dx + (t - 0.5) * long, y: y + dy + Math.sin(t * Math.PI * 2) * 0.013 }))); stroke(look.shore, 1.2); }
        ctx.restore();
    }
    /** A road is wider and has another colour, as on printed maps; where ways meet the ground is trodden (junction.js), and a road runs on through where a path meets it. */
    function ways() {
        const wide = (way) => unit * (way.road ? 0.088 : 0.062), worn = junctionsOf(land, PLACE_PX / unit).flatMap(({ place, corners }) => [place, ...corners]), shape = ({ outline }) => { line(outline); ctx.closePath(); };
        for (const way of land.ways) { line(way.points); stroke(look.edge, wide(way) + 2.4); }
        for (const one of worn) { shape(one); stroke(look.edge, 2.4); }
        for (const road of [false, true]) {
            for (const way of land.ways) if (Boolean(way.road) === road) { line(way.points); stroke(road ? look.road : look.way, wide(way)); }
            for (const one of worn) if (one.road === road) { shape(one); fill(road ? look.road : look.way); }
        }
    }
    function bridge({ x, y, turn }) {
        const [px, py] = at({ x, y }), long = unit * 0.1, side = unit * 0.062;
        ctx.save(); ctx.translate(px, py); ctx.rotate(turn);
        ctx.beginPath(); ctx.rect(-long, -side, 2 * long, 2 * side); fill('#d9c8a4');
        for (const edge of [-side, side]) { ctx.beginPath(); ctx.moveTo(-long * 1.25, edge * 1.35); ctx.lineTo(-long * 0.8, edge); ctx.lineTo(long * 0.8, edge); ctx.lineTo(long * 1.25, edge * 1.35); stroke(INK, 1.8); }
        ctx.restore();
    }
    function plant(tree) { put(HIKE_GROWN[tree.kind][tree.n], at(tree), unit * 0.23 * tree.size * look.tree, { turned: (tree.x * 97) % 2 > 1, foot: true }) || drawnTree(at(tree), tree); }
    function sign({ x, y, sign: name }) { const [px, py] = at({ x, y: y - 0.18 }); put(`hike/${name}`, [px, py], unit * 0.46) || drawnSign([px, py], name); }
    /** A small house seen a little from above: a wall in the light, a roof of two slopes. */
    function house({ x, y, size, tone }) {
        const [px, py] = at({ x, y }), w = unit * 0.075 * size, h = w * 0.8, roof = ROOFS[Math.floor(tone * ROOFS.length)], shape = (points, colour) => { ctx.beginPath(); points.forEach(([dx, dy], i) => ctx[i ? 'lineTo' : 'moveTo'](px + dx * w, py + dy * h)); ctx.closePath(); fill(colour); stroke(INK, 1); };
        shape([[-1, 0.9], [-1, -0.2], [0.3, 0.2], [0.3, 1.2]], '#efe2c4');
        shape([[0.3, 1.2], [0.3, 0.2], [0.75, -0.75], [1.2, -0.1], [1.2, 0.9]], '#d9c7a2');
        shape([[-1.15, -0.1], [-0.6, -1.15], [0.75, -0.8], [0.25, 0.35]], roof);
        shape([[0.75, -0.8], [1.35, 0], [1.15, -0.02]], roof);
    }
    function rose() {
        const [x, y] = at(land.rose), size = unit * 0.56, half = size / 2 + unit * 0.1;
        ctx.beginPath(); ctx.arc(x, y, half * 1.24, 0, 7); ctx.globalAlpha = 0.72; fill(PAPER); ctx.globalAlpha = 1;
        star(x, y, size / 2);
        [...letters].forEach((letter, i) => write(letter, x + [0, half, 0, -half][i], y + [-half, 0, half, 0][i], Math.max(12, unit * 0.15), INK, 3));
    }
    /** Eight points in a ring, each half in the light and half in the shade; north is dark blue. */
    function star(x, y, r) {
        const point = (turn, long, wide, light, dark) => [[-1, light], [1, dark]].forEach(([side, colour]) => {
            ctx.save(); ctx.translate(x, y); ctx.rotate(turn); ctx.beginPath(); ctx.moveTo(0, -long); ctx.lineTo(side * wide, -wide); ctx.lineTo(0, 0); ctx.closePath(); fill(colour); stroke(INK, 0.9); ctx.restore();
        });
        ctx.beginPath(); ctx.arc(x, y, r * 0.74, 0, 7); stroke(INK, 2);
        for (let i = 0; i < 4; i++) point(Math.PI / 4 + (i * Math.PI) / 2, r * 0.66, r * 0.13, '#e6c98a', '#b98b45');
        for (let i = 0; i < 4; i++) point((i * Math.PI) / 2, r * 0.98, r * 0.16, i ? '#f3e3b6' : '#4a6a8c', i ? '#8a6a48' : '#2c4560');
    }
    /** The map has been folded and carried about: a soft crease or two, light on one side and dark on the other. */
    function folds() {
        const crease = (x, y, dx, dy, w, h) => { const soft = ctx.createLinearGradient(x - dx, y - dy, x + dx, y + dy); [[0, 'rgb(76 56 38 / 0)'], [0.47, 'rgb(76 56 38 / 0.16)'], [0.5, 'rgb(255 250 230 / 0.5)'], [0.56, 'rgb(255 250 230 / 0.14)'], [1, 'rgb(255 250 230 / 0)']].forEach(([t, colour]) => soft.addColorStop(t, colour)); ctx.fillStyle = soft; ctx.fillRect(dx ? x - dx : 0, dy ? y - dy : 0, w, h); };
        const many = width > height ? 3 : 2;
        for (let i = 1; i < many; i++) crease((width * i) / many, 0, 12, 0, 24, height);
        if (height > 260) for (let i = 1; i < (height > width * 1.3 ? 3 : 2); i++) crease(0, (height * i) / (height > width * 1.3 ? 3 : 2), 0, 12, width, 24);
    }
    function drawnTree([x, y], { size, kind }) { ctx.beginPath(); ctx.arc(x, y - unit * 0.08, unit * 0.075 * size, 0, 7); fill(kind === 'fir' ? '#5f7f58' : '#8fa75f'); stroke(INK, 1); }
    function drawnSign([x, y], name) { ctx.beginPath(); ctx.arc(x, y, unit * 0.19, 0, 7); fill('#f7ecc9'); stroke(INK, 1.6); write(name.slice(0, 2), x, y, unit * 0.18, INK, 0.1); }
}

/** A round length for a bar below the map, as short as its numbers have room. per: so many of what it counts are one unit. -> { parts: [0, …, the last one], width: px of all of them } */
export function barOf(per, unit) {
    const one = [1, 2, 5, 10, 20, 50, 100, 200, 250, 500, 1000, 2000].find((length) => (length / per) * unit >= 36) ?? 2000;
    return { parts: [0, one, 2 * one], width: (2 * one * unit) / per };
}

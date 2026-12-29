// The picture of a goal on the page: a drawing in ink that gets its colours the nearer the goal is. Made here out of a painting of the place and the thing itself.
import { artPath } from '../art.js';
import { coloured, drawn, order } from './ink.js';
import { corners, piece, standing } from './page.js';

const FRAME = '#33211a', MARGIN = '#fff6e2', LINE = 2.2, EDGE = 5; // the ink round it, and the paper round that, px
const GROW_MS = 900, SHARP = 2; // points a px, on every screen: the ink line is as fine as they are

const arrived = (name) => { const image = Object.assign(new Image(), { src: artPath(name) }); return image.decode().then(() => image); };
const sizeOf = (image) => [image.naturalWidth || image.width, image.naturalHeight || image.height];

/** The place with the thing in it, in full colours, as points. */
function painted(place, thing, page, width, height) {
    const canvas = Object.assign(document.createElement('canvas'), { width, height }), ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(place, ...piece(sizeOf(place), width, height, page), 0, 0, width, height);
    if (thing) {
        const [x, y, w, h] = standing(sizeOf(thing), width, height, page.stands), shade = ctx.createRadialGradient(0, 0, 0, 0, 0, w * 0.55);
        shade.addColorStop(0, 'rgb(40 34 26 / 0.45)');
        shade.addColorStop(1, 'rgb(40 34 26 / 0)');
        ctx.save();
        ctx.translate(x + w / 2, y + h * 0.985);
        ctx.scale(1, 0.2);
        ctx.fillStyle = shade;
        ctx.fillRect(-w, -w, 2 * w, 2 * w);
        ctx.restore();
        ctx.drawImage(thing, x, y, w, h);
    }
    return ctx.getImageData(0, 0, width, height).data;
}

/**
 * page: { place, x, y, much, stands } of data/quests.js; thing: a picture or a canvas, or a promise of one; which of how many in the row.
 * -> { node: a canvas as large as the style sheet says, ready: once it can be shown, show(share): so much of it has its colours, stop() }
 */
export function drawing(page, thing, which, many) {
    const node = Object.assign(document.createElement('canvas'), { className: 'quests-drawing' }), ctx = node.getContext('2d');
    let made = null, share = 0, shown = 0, frame = 0, place = null, stands = null;
    const paint = () => {
        const { width, height, sheet, sheetCtx, points, lines, colours, when } = made, way = new Path2D();
        coloured(points.data, lines, colours, when, shown);
        sheetCtx.putImageData(points, 0, 0);
        const inset = EDGE * SHARP;
        corners(which, many, width, height).forEach(([x, y], i) => way[i ? 'lineTo' : 'moveTo'](inset + x * (width - 2 * inset), inset + y * (height - 2 * inset)));
        way.closePath();
        ctx.clearRect(0, 0, width, height);
        ctx.lineJoin = 'round';
        ctx.strokeStyle = ctx.fillStyle = MARGIN;
        ctx.lineWidth = inset * 2;
        ctx.stroke(way);
        ctx.save();
        ctx.clip(way);
        ctx.drawImage(sheet, 0, 0);
        ctx.restore();
        ctx.strokeStyle = FRAME;
        ctx.lineWidth = LINE * SHARP;
        ctx.stroke(way);
    };
    const build = () => {
        const width = Math.round(node.clientWidth * SHARP), height = Math.round(node.clientHeight * SHARP);
        if (!place || !width || !height || (made?.width === width && made.height === height)) return;
        const colours = painted(place, stands, page, width, height), sheet = Object.assign(document.createElement('canvas'), { width, height }), sheetCtx = sheet.getContext('2d');
        Object.assign(node, { width, height });
        made = { width, height, sheet, sheetCtx, colours, lines: drawn(colours, width, height), when: order(width, height), points: sheetCtx.createImageData(width, height) };
        paint();
    };
    const watch = new ResizeObserver(build);
    const ready = Promise.all([arrived(page.place), thing]).then(([ground, one]) => { place = ground; stands = one; watch.observe(node); build(); });
    return {
        node,
        ready,
        show(next, calm = false) {
            share = next;
            cancelAnimationFrame(frame);
            if (calm || !made) { shown = share; if (made) paint(); return; }
            const from = shown, since = performance.now();
            const step = (now) => {
                const t = Math.min(1, Math.max(0, (now - since) / GROW_MS));
                shown = from + (share - from) * (1 - (1 - t) ** 2);
                paint();
                if (t < 1) frame = requestAnimationFrame(step);
            };
            if (from !== share) frame = requestAnimationFrame(step);
        },
        stop() { cancelAnimationFrame(frame); watch.disconnect(); },
    };
}

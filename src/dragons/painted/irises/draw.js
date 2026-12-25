// Paints the light iris: dark rim, fine rays, upright pupil, the light in the eye. One picture for all eyes of a colour, kept.
import { IRIS_COLOURS } from '../../../data/dragonIrisColours.js';
import { paintNet } from '../rig/tool.js';
import { EDGE, inIris, pupilIn } from './place.js';

const SIDE = 128, R = SIDE / 2 / EDGE; // px
const DARK = '#1b1013', RAYS = 26;
const pictures = new Map();

const ellipse = (ctx, x, y, rx, ry, fill) => { ctx.fillStyle = fill; ctx.beginPath(); ctx.ellipse(x * R, y * R, rx * R, ry * R, 0, 0, Math.PI * 2); ctx.fill(); };

/** rays: how far it is seen on so many rays, clockwise from the right, where the snout lies over it */
function paint(colour, pupil, rays) {
    const { low, high } = IRIS_COLOURS[colour], canvas = Object.assign(document.createElement('canvas'), { width: SIDE, height: SIDE }), ctx = canvas.getContext('2d');
    ctx.translate(SIDE / 2, SIDE / 2);
    if (rays) {
        ctx.beginPath();
        rays.forEach((far, k) => { const turn = (k / rays.length) * Math.PI * 2, r = (far < 1 ? far : EDGE) * R; ctx.lineTo(Math.cos(turn) * r, Math.sin(turn) * r); });
        ctx.clip();
    }
    ellipse(ctx, 0, 0, 1, 1, DARK);
    const light = ctx.createLinearGradient(0, -0.8 * R, 0, 0.85 * R);
    light.addColorStop(0, DARK); // the shade of the lid
    light.addColorStop(0.28, high);
    light.addColorStop(1, low);
    ellipse(ctx, 0, 0.02, 0.88, 0.88, light);
    ctx.strokeStyle = high;
    ctx.lineWidth = 0.035 * R;
    ctx.globalAlpha = 0.45;
    for (let k = 0; k < RAYS; k++) {
        const turn = ((k + 0.5) / RAYS) * Math.PI * 2, from = k % 2 ? 0.5 : 0.62;
        ctx.beginPath();
        ctx.moveTo(Math.cos(turn) * from * R, Math.sin(turn) * from * R);
        ctx.lineTo(Math.cos(turn) * 0.86 * R, Math.sin(turn) * 0.86 * R);
        ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ellipse(ctx, 0, 0, pupil, 0.7, DARK);
    ellipse(ctx, -0.3, -0.44, 0.23, 0.2, '#fff');
    ellipse(ctx, 0.36, 0.4, 0.09, 0.08, 'rgb(255 255 255 / 0.85)');
    return canvas;
}

function pictureOf(colour, at, mood) {
    const pupil = pupilIn(mood), rays = at?.[4], key = `${colour} ${pupil} ${rays ?? ''}`;
    if (!pictures.has(key)) pictures.set(key, paint(colour, pupil, rays));
    return pictures.get(key);
}

/** Lays it over a painted eye. at: where the iris lies (data/dragonIrises.js), mood: of data/dragonMoods.js, seen: which places of the cell the net shows, or uv: those in the picture of the iris (place.js), tint: that of the dragon, whose light falls on the eye too, but not the colours of its skin; net: as for paintNet */
export const paintIris = (tool, { colour }, at, mood, { seen, uv = inIris(seen, at), tint, ...net }) => paintNet(tool, pictureOf(colour, at, mood), { ...net, uv, tint: { matrix: tint.matrix }, small: true, eye: true });

// A wheel of the "Räderwerk", cut out of painted wood for any number of teeth: a rim on spokes where it is large, a plain disc where it is small.
// Its light is the same all round, for it turns; the shade under it is another layer that stands still (gears.css).
import { artPath } from '../../art.js';
import { unpacked } from '../../unpacked.js';
import { TOOTH, outline } from './train.js';

const PLAIN = '#cfa266', LINE = '#3d2717', LIGHT = 'rgb(255 236 196 / 0.5)', SHADE = 'rgb(74 42 20 / 0.42)', RED = '#a8432f';
/** Tones laid over the wood, so that neighbours differ: as it is, reddish, darker. */
const TONES = ['', 'rgb(226 160 118)', 'rgb(196 172 148)', 'rgb(240 206 150)', 'rgb(204 150 116)'];
/** Teeth: from here on there is room for spokes. */
export const SPOKES_FROM = 14;
const TAU = 2 * Math.PI;

/** The wood; null where the picture is missing: then the wheels are of one plain colour. */
export const loadWood = () => unpacked(artPath('gears/wood')).catch(() => null);

/** So wide is the picture of a wheel, in units of its teeth. */
export const wheelWide = (teeth) => teeth + 2 * TOOTH.out + 0.5;

const closed = (points) => { const path = new Path2D(); points.forEach(([x, y], i) => (i ? path.lineTo(x, y) : path.moveTo(x, y))); path.closePath(); return path; };
const ring = (far) => { const path = new Path2D(); path.arc(0, 0, far, 0, TAU); return path; };

/** The holes between the spokes of a large wheel. */
function holes(teeth) {
    const path = new Path2D(), outer = teeth / 2 - Math.max(2.4, teeth * 0.09), inner = Math.max(2.4, teeth * 0.1), many = teeth < 22 ? 4 : teeth < 34 ? 5 : 6, half = Math.max(0.75, teeth * 0.034);
    for (let k = 0; k < many; k++) {
        const from = (k * TAU) / many, to = ((k + 1) * TAU) / many, a = Math.asin(half / outer), b = Math.asin(Math.min(0.9, half / inner));
        const part = new Path2D();
        part.arc(0, 0, outer, from + a, to - a);
        part.arc(0, 0, inner, to - b, from + b, true);
        part.closePath();
        path.addPath(part);
    }
    return path;
}

/** Paints it into the canvas, whose picture gets `px` pixels for every unit. tone: a number; mark: one tooth is red, so that one sees it go round. */
export function paintWheel(canvas, { teeth, px, tone = 0, mark = false, wood = null }) {
    const wide = wheelWide(teeth), side = Math.max(2, Math.round(wide * px)), ctx = canvas.getContext('2d'), rim = closed(outline(teeth)), spoked = teeth >= SPOKES_FROM, open = spoked ? holes(teeth) : null;
    canvas.width = canvas.height = side;
    ctx.setTransform(px, 0, 0, px, side / 2, side / 2);
    ctx.lineJoin = 'round';
    const body = new Path2D(rim);
    if (open) body.addPath(open);
    ctx.save();
    ctx.clip(body, 'evenodd');
    ctx.fillStyle = PLAIN;
    ctx.fillRect(-wide, -wide, 2 * wide, 2 * wide);
    // the boards are as wide on a small wheel as on a large one, as long as the picture is large enough
    if (wood) { const seen = Math.max(wide, 26); ctx.save(); ctx.rotate(tone * 1.1); ctx.drawImage(wood, -seen * 0.75, -seen * 0.75, seen * 1.5, seen * 1.5); ctx.restore(); }
    if (TONES[tone % TONES.length]) { ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = TONES[tone % TONES.length]; ctx.fillRect(-wide, -wide, 2 * wide, 2 * wide); ctx.globalCompositeOperation = 'source-over'; }
    if (mark) { ctx.fillStyle = RED; ctx.globalAlpha = 0.85; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, teeth, -0.29 * (TAU / teeth), 0.29 * (TAU / teeth)); ctx.arc(0, 0, teeth / 2 - 1.5, 0.29 * (TAU / teeth), -0.29 * (TAU / teeth), true); ctx.fill('evenodd'); ctx.globalAlpha = 1; }
    // the edges: a light one, and a shade a little further in
    for (const [style, width] of [[SHADE, 1.15], [LIGHT, 0.62]]) { ctx.strokeStyle = style; ctx.lineWidth = width; ctx.stroke(rim); if (open) ctx.stroke(open); }
    ctx.restore();
    ctx.strokeStyle = LINE;
    ctx.lineWidth = Math.max(0.17, 1.3 / px);
    ctx.stroke(rim);
    if (open) ctx.stroke(open);
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = Math.max(0.1, 0.9 / px);
    if (!spoked) ctx.stroke(ring(teeth / 2 - 1.75));
    ctx.globalAlpha = 1;
    // the hub
    const hub = Math.max(1.05, teeth * 0.055);
    ctx.fillStyle = '#6b5a50';
    ctx.fill(ring(hub));
    ctx.stroke(ring(hub));
    ctx.fillStyle = '#a3917f';
    ctx.fill(ring(hub * 0.5));
}

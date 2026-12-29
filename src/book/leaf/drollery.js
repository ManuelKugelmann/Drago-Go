// The small dragons that live in the margins of old handwritten books, drawn with a pen and laid out in colour.
import { shade, INK } from './gilding.js';
import { edgeOf } from './letter.js';

// Strokes that swell, [x, y, width], in a field of 100 x 76; it looks to the left.
const BODY = [[26, 21, 7], [35, 14, 8], [45, 22, 10], [47, 37, 15], [58, 50, 20], [73, 54, 14], [87, 49, 9], [94, 37, 6.5], [88, 27, 5.5], [79, 30, 4.5], [80, 38, 3.5], [86, 38, 2.5]];
const HEAD = [[30, 18, 9], [22, 19, 10.5], [14, 22, 8], [7, 24, 5]], HORNS = [[[28, 14, 4], [34, 7, 3], [42, 4, 1]], [[25, 14, 3.4], [28, 7, 2.6], [34, 2, 1]]];
const LEGS = [[[50, 52, 9], [44, 62, 6], [47, 70, 4], [38, 73, 2.4]], [[66, 58, 10], [62, 65, 6], [66, 71, 4], [57, 74, 2.4]]];
const WING = { root: [54, 42], tips: [[60, 3], [73, 11], [80, 21], [72, 40]], bow: 0.32 };

const pathOf = (points) => { const path = new Path2D(); points.forEach(([x, y], n) => (n ? path.lineTo(x, y) : path.moveTo(x, y))); path.closePath(); return path; };

/** x, y: where it stands (the middle of its feet), wide: px; colours: [body, wing]; from: where the line it stands on begins, which rolls in there. It looks to the left. */
export function drawDrollery(ctx, x, y, wide, [body, wing], from) {
    const by = wide / 100, solid = (points, colour) => { const path = pathOf(edgeOf(points)); ctx.stroke(path); return [path, colour]; };
    ctx.save();
    ctx.lineCap = 'round';
    for (const [broad, ink] of [[2.6, INK], [1.5, '#c8923a']]) {
        ctx.lineWidth = broad; ctx.strokeStyle = ink;
        ctx.beginPath(); ctx.moveTo(x + wide / 2, y); ctx.lineTo(from + 8, y);
        for (let t = 0; t <= 1; t += 0.05) { const r = 5 * (1 - t * 0.7), a = Math.PI / 2 + t * 8; ctx.lineTo(from + 8 + Math.cos(a) * r, y - 5 + Math.sin(a) * r); }
        ctx.stroke();
    }
    ctx.translate(x, y); ctx.scale(by, by); ctx.translate(-54, -74);
    ctx.lineJoin = ctx.lineCap = 'round';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    const fill = (parts) => parts.forEach(([path, colour]) => { ctx.fillStyle = colour; ctx.fill(path); });
    fill([solid(LEGS[1], shade(body, -0.22))]);
    // its wing: skin between ribs
    const { root, tips, bow } = WING, skin = new Path2D();
    skin.moveTo(...root); skin.quadraticCurveTo(46, 22, ...tips[0]);
    for (let n = 1; n < tips.length; n++) { const [a, b] = [tips[n - 1], tips[n]], middle = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; skin.quadraticCurveTo(middle[0] + (root[0] - middle[0]) * bow, middle[1] + (root[1] - middle[1]) * bow, ...b); }
    skin.closePath();
    ctx.lineWidth = 2.6; ctx.stroke(skin);
    const web = ctx.createLinearGradient(50, 4, 70, 44); web.addColorStop(0, shade(wing, 0.35)); web.addColorStop(1, shade(wing, -0.2));
    ctx.fillStyle = web; ctx.fill(skin);
    ctx.lineWidth = 1.1;
    for (const tip of tips.slice(1, -1)) { ctx.beginPath(); ctx.moveTo(...root); ctx.quadraticCurveTo(root[0] + (tip[0] - root[0]) * 0.35 - 2, root[1] + (tip[1] - root[1]) * 0.6, ...tip); ctx.stroke(); }
    ctx.lineWidth = 3;
    fill([...HORNS.map((horn) => solid(horn, '#ecd9a4')), solid(LEGS[0], body), solid(BODY, body), solid(HEAD, body)]);
    // light along its back, and what a fine brush adds: dots, eye, smile
    const back = edgeOf(BODY.slice(1, 9).map(([u, v, broad]) => [u, v, broad * 0.34]));
    ctx.save(); ctx.translate(1.6, -1.6); ctx.fillStyle = shade(body, 0.34); ctx.fill(pathOf(back)); ctx.restore();
    ctx.fillStyle = 'rgb(255 250 232 / 0.9)';
    for (const [u, v, r] of [[44, 27, 1.1], [48, 38, 1.4], [54, 47, 1.5], [62, 52, 1.5], [71, 54, 1.3], [80, 52, 1.1], [88, 46, 0.9]]) { ctx.beginPath(); ctx.arc(u, v, r, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#fff8e4'; ctx.beginPath(); ctx.ellipse(21, 17.6, 3.2, 2.7, -0.15, 0, 7); ctx.fill();
    ctx.lineWidth = 0.8; ctx.stroke();
    ctx.fillStyle = '#2c1a12'; ctx.beginPath(); ctx.arc(20.4, 17.8, 1.7, 0, 7); ctx.fill();
    ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(6, 24.6); ctx.quadraticCurveTo(15, 28.4, 21.5, 22); ctx.stroke();
    ctx.beginPath(); ctx.arc(7.6, 21.8, 0.8, 0, 7); ctx.fill();
    ctx.restore();
}

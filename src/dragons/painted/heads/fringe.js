// A comb of soft blades along the head: behind its outline from the side and the front, down its middle from behind.
import { INK, css, mix, onHead, stroke, way } from './brush.js';

function blade(ctx, { at: [x, y], turn, long, wide, hollow, seen }, { skin, shade, dark, horn: mid, light }, ink) {
    const [ux, uy] = way(turn), on = (up, side) => [x + ux * long * up + uy * wide * 0.5 * side, y + uy * long * up - ux * wide * 0.5 * side], tip = 0.25 * hollow;
    const shape = () => { ctx.beginPath(); ctx.moveTo(...on(-0.22, 0.75)); ctx.bezierCurveTo(...on(0.2, 1.25), ...on(0.62, 1.05 - 0.35 * (1 - hollow)), ...on(1, -tip)); ctx.bezierCurveTo(...on(0.62, -0.7 + 0.28 * hollow), ...on(0.2, -1.25 + 0.45 * hollow), ...on(-0.22, -0.8)); };
    const tone = ctx.createLinearGradient(...on(-0.15, 0), ...on(1, 0));
    for (const [t, colour] of [[0, seen ? skin : mix(skin, shade, 0.6)], [0.3, mix(skin, dark, 0.45)], [0.62, mid], [1, light]]) tone.addColorStop(t, css(colour));
    shape();
    ctx.fillStyle = tone;
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.beginPath();
    ctx.moveTo(...on(-0.2, -0.95));
    ctx.quadraticCurveTo(...on(0.45, -0.8 + 0.1 * hollow), ...on(1, -tip - 0.1));
    stroke(ctx, css(dark, 0.4), wide * 0.36);
    for (const side of [0.62, 0.25, -0.1]) {
        ctx.beginPath();
        ctx.moveTo(...on(0.12, side));
        ctx.quadraticCurveTo(...on(0.5, side), ...on(0.8, side * 0.45 - tip * 0.5));
        stroke(ctx, css(dark, 0.45), ink * 0.5);
    }
    ctx.restore();
    shape();
    stroke(ctx, css(INK), ink * (seen ? 0.75 : 0.9));
}

export function fringe(ctx, head, { from, to, at, down, long, lean, behind }, colours, ink) {
    const { wide, spot } = head;
    if (behind) {
        const count = Math.max(3, Math.round((to - from) * 11)), hollow = lean ? 1 : 0;
        const all = Array.from({ length: count }, (_, i) => { const t = i / (count - 1), { at: place, out } = spot(from + (to - from) * t, 0), far = wide * long * (hollow ? Math.sin(Math.PI * (0.24 + 0.62 * t)) : 1 - 0.32 * Math.abs(2 * t - 1)); return { at: place, turn: out + lean, long: far, wide: far * 0.86, hollow }; });
        for (const one of hollow ? all.toReversed() : all.toSorted((a, b) => a.long - b.long)) blade(ctx, one, colours, ink);
        return;
    }
    const count = 7, { out } = spot(at, 0), line = Array.from({ length: count }, (_, i) => { const t = i / (count - 1), deep = down * t - 0.03, { at: [x, y] } = spot(at, 0); return { at: [x + Math.sin((-lean * Math.PI) / 180) * deep * wide, y + deep * wide], t }; });
    onHead(ctx, head, () => { ctx.beginPath(); for (const { at: place } of line) ctx.lineTo(...place); stroke(ctx, css(colours.shade, 0.35), wide * 0.3); });
    for (const { at: place, t } of line) { // the lower ones stand nearer: they lie over the roots of those above
        const far = wide * long * Math.sin(Math.PI * (0.36 + 0.44 * t));
        blade(ctx, { at: [place[0], place[1] + far * 0.3], turn: (t ? 90 : out) + lean * 0.4, long: far, wide: far * 0.92, hollow: 0, seen: true }, colours, ink);
    }
}

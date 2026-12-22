// What lies on the ground: blades in a meadow, leaves on a forest floor, furrows, ripples, stones.
import { SIZE, TAU, dab, dabs, swathe, tone, wash } from './brush.js';

export function grass(paper) {
    const { ctx, between, at } = paper;
    wash(paper, 26, 0.12, 0.8);
    dabs(paper, 420, { length: [26, 54], width: [3, 7], light: [0.88, 0.98], warm: [-0.7, 0.2], alpha: 0.55 });
    // tufts: a few blades from one foot, dark ones first, the lit ones over them
    for (let i = 0; i < 300; i++) {
        const x = between(0, SIZE), y = between(0, SIZE), lean = swathe(x, y), blades = 3 + Math.floor(between(0, 4)), lit = between(0.98, 1.22);
        const fan = Array.from({ length: blades }, () => [between(-0.55, 0.55), between(12, 25)]);
        at(x, y, 30, () => {
            for (const [turn, l] of fan) {
                ctx.save();
                ctx.rotate(lean + turn);
                ctx.translate(l / 2, 0);
                ctx.fillStyle = tone(turn < 0 ? 0.86 : lit, turn < 0 ? -0.4 : 0.7, 0.85);
                dab(ctx, l, 2.4);
                ctx.restore();
            }
        });
    }
    // now and then a flower
    for (let i = 0; i < 26; i++) {
        const x = between(0, SIZE), y = between(0, SIZE), r = between(2, 3.6), color = i % 3 ? 'rgba(255, 252, 235, 0.95)' : 'rgba(255, 226, 120, 0.95)';
        at(x, y, 5, () => { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); });
    }
}

export function wood(paper) {
    const { ctx, between, at } = paper;
    wash(paper, 30, 0.18, 0.9);
    dabs(paper, 360, { length: [18, 40], width: [5, 10], light: [0.76, 0.95], warm: [-0.6, 0.5], alpha: 0.5, wild: 1.4 });
    // fallen leaves and spots of sun
    dabs(paper, 260, { length: [9, 17], width: [3, 6], light: [0.95, 1.22], warm: [0.1, 1], alpha: 0.75, wild: 3 });
    for (let i = 0; i < 16; i++) {
        const r = between(12, 34), x = between(0, SIZE), y = between(0, SIZE);
        at(x, y, r, () => { ctx.fillStyle = tone(1.3, 0.6, 0.22); ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.7, r, 0, TAU); ctx.fill(); });
    }
}

export function field(paper) {
    const { ctx, between } = paper;
    wash(paper, 14, 0.08, 0.6);
    // furrows, slightly wavy; sixteen of them, so they close at the edge
    for (let row = 0; row < 16; row++) {
        const y = (row + 0.5) * (SIZE / 16);
        for (let x = 0; x < SIZE; x += 9) {
            const wave = 4 * Math.sin((x / SIZE) * TAU * 2 + row);
            ctx.fillStyle = tone(between(0.84, 0.92), 0.3, 0.7);
            ctx.save(); ctx.translate(x, y + wave + 7); dab(ctx, between(16, 26), 4); ctx.restore();
            ctx.fillStyle = tone(between(1.04, 1.16), 0.5, 0.7);
            ctx.save(); ctx.translate(x, y + wave - 5); dab(ctx, between(14, 24), 4.5); ctx.restore();
        }
    }
}

export function water(paper) {
    wash(paper, 18, 0.1, 0.5);
    // long calm ripples, all lying the same way
    const wide = { wild: 0.05, follow: 0.05 };
    dabs(paper, 110, { length: [70, 170], width: [3, 7], light: [0.86, 0.95], warm: [-0.8, 0], alpha: 0.45, ...wide });
    dabs(paper, 90, { length: [50, 130], width: [2, 5], light: [1.08, 1.22], warm: [-0.6, 0], alpha: 0.5, ...wide });
    dabs(paper, 26, { length: [24, 60], width: [1.5, 3], light: [1.5, 1.8], alpha: 0.55, ...wide });
}

/** Pebbles of one size range, each with its shaded foot and lit top. */
function pebbles({ ctx, between, at }, count, size, light) {
    for (let i = 0; i < count; i++) {
        const x = between(0, SIZE), y = between(0, SIZE), r = between(...size), flat = between(0.6, 0.95), turned = between(0, TAU), l = between(...light), w = between(-0.5, 0.6);
        at(x, y, r + 3, () => {
            ctx.rotate(turned);
            ctx.fillStyle = tone(0.76, 0.2, 0.6);
            ctx.beginPath(); ctx.ellipse(1, 1.6, r, r * flat, 0, 0, TAU); ctx.fill();
            ctx.fillStyle = tone(l, w, 0.95);
            ctx.beginPath(); ctx.ellipse(0, 0, r, r * flat, 0, 0, TAU); ctx.fill();
        });
    }
}

export function gravel(paper) {
    wash(paper, 16, 0.12, 0.5);
    dabs(paper, 130, { length: [30, 70], width: [5, 12], light: [0.9, 1.1], warm: [-0.3, 0.5], alpha: 0.35 });
    pebbles(paper, 260, [2.5, 6], [0.98, 1.2]);
}

export function paving({ ctx, between }) {
    // stones in rows, every second row shifted by half a stone
    const rows = 12, cols = 10, h = SIZE / rows, w = SIZE / cols;
    ctx.fillStyle = tone(0.84, 0.2);
    ctx.fillRect(0, 0, SIZE, SIZE);
    for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
            const x = (col + (row % 2) / 2) * w, y = row * h, color = tone(between(0.95, 1.1), between(-0.4, 0.6));
            const cut = [between(2, 5), between(2, 5), between(3, 6), between(3, 6)];
            for (const ox of [0, -SIZE]) {
                ctx.fillStyle = color;
                ctx.beginPath();
                ctx.roundRect(x + ox + cut[0], y + cut[1], w - cut[0] - cut[2], h - cut[1] - cut[3], 9);
                ctx.fill();
                ctx.fillStyle = tone(1.2, 0.3, 0.35);
                ctx.save(); ctx.translate(x + ox + w / 2, y + h * 0.3); dab(ctx, w * 0.6, 3); ctx.restore();
            }
        }
    }
}

export function earth(paper) {
    wash(paper, 26, 0.1, 0.8);
    dabs(paper, 260, { length: [34, 84], width: [5, 13], light: [0.93, 1.08], warm: [-0.4, 0.6], alpha: 0.4 });
    dabs(paper, 90, { length: [14, 30], width: [2, 4], light: [0.8, 0.9], warm: [0, 0.6], alpha: 0.5 });
    pebbles(paper, 34, [2, 4.5], [1.02, 1.2]);
}

/** Bare rock: slabs that lie in layers, lit along their upper edge, with cracks and a little moss. */
export function rock(paper) {
    const { ctx, between, at } = paper;
    wash(paper, 26, 0.16, 0.6);
    for (let i = 0; i < 190; i++) {
        const x = between(0, SIZE), y = between(0, SIZE), w = between(26, 78), h = between(9, 24), lean = 0.16 * Math.sin((x / SIZE) * TAU) + between(-0.12, 0.12), l = between(0.86, 1.1), warm = between(-0.4, 0.5);
        const edge = Array.from({ length: 7 }, (_, n) => between(-0.3, 0.3) * h * (n % 6 ? 1 : 0.3));
        at(x, y, w, () => {
            ctx.rotate(lean);
            const slab = (dy, light, alpha) => {
                ctx.fillStyle = tone(light, warm, alpha);
                ctx.beginPath(); ctx.moveTo(-w, dy);
                edge.forEach((up, n) => ctx.lineTo(-w + ((n + 0.5) / 7) * w * 2, dy - h * 0.7 + up));
                ctx.lineTo(w, dy); ctx.quadraticCurveTo(0, dy + h * 0.8, -w, dy); ctx.fill();
            };
            slab(4, 0.62, 0.55); slab(0, l, 0.92);
            ctx.fillStyle = tone(l * 1.2, warm + 0.3, 0.6);
            ctx.save(); ctx.translate(between(-0.2, 0.2) * w, -h * 0.45); dab(ctx, w * 1.2, 3.2); ctx.restore();
        });
    }
    dabs(paper, 70, { length: [18, 52], width: [1.2, 2.6], light: [0.5, 0.66], alpha: 0.6, turn: 1.2, wild: 0.7, follow: 0.2 });
    dabs(paper, 60, { length: [12, 30], width: [4, 9], light: [0.86, 1.0], warm: [-1.6, -0.8], alpha: 0.4 });
}

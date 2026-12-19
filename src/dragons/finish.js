// The painterly finish of a dragon picture: the dragon is painted on its own layer, then gets a light wash
// from the upper left, a warm rim on the lit edge, a heavier line on the shaded edge and a brush grain.
import { seeded } from './random.js';

const AWAY_X = 0.42, AWAY_Y = 0.9; // screen direction away from the light, as in rig/draw.js
const GRAIN_SIZE = 160;
const GRAIN_STROKES = 520;
const GRAIN_SEED = 20261220;
const RIM = 'rgb(255,244,214)';
const SHADE = 'rgb(34,20,84)';
const HALO = 'rgba(255,252,240,0.95)';

let layer = null, edge = null, grain = null;

function blank(canvas, width, height) {
    if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, width, height);
    return ctx;
}

// Short light and dark brush strokes, all leaning one way; the same tile every time.
function grainTile() {
    const tile = document.createElement('canvas');
    const ctx = blank(tile, GRAIN_SIZE, GRAIN_SIZE);
    const chance = seeded(GRAIN_SEED);
    ctx.lineCap = 'round';
    for (let i = 0; i < GRAIN_STROKES; i++) {
        const x = chance() * GRAIN_SIZE, y = chance() * GRAIN_SIZE, length = 5 + chance() * 16, lean = -0.6 + (chance() - 0.5) * 0.5;
        const dx = Math.cos(lean) * length, dy = Math.sin(lean) * length;
        ctx.strokeStyle = chance() < 0.5 ? `rgba(255,250,235,${0.02 + chance() * 0.035})` : `rgba(40,24,90,${0.015 + chance() * 0.03})`;
        ctx.lineWidth = 1 + chance() * 3.5;
        // drawn nine times around the tile so strokes continue across its borders
        for (let ox = -1; ox <= 1; ox++) {
            for (let oy = -1; oy <= 1; oy++) {
                ctx.beginPath();
                ctx.moveTo(x + ox * GRAIN_SIZE, y + oy * GRAIN_SIZE);
                ctx.lineTo(x + dx + ox * GRAIN_SIZE, y + dy + oy * GRAIN_SIZE);
                ctx.stroke();
            }
        }
    }
    return tile;
}

// Tints the edge of the layer's silhouette that faces (towards = -1) or turns away from (1) the light.
function edgeBand(ctx, pixels, direction, color, alpha) {
    const e = blank(edge, layer.width, layer.height);
    e.drawImage(layer, 0, 0);
    e.globalCompositeOperation = 'destination-out';
    e.drawImage(layer, -direction * AWAY_X * pixels, -direction * AWAY_Y * pixels);
    e.globalCompositeOperation = 'source-in';
    e.fillStyle = color;
    e.fillRect(0, 0, edge.width, edge.height);
    ctx.globalAlpha = alpha;
    ctx.drawImage(edge, 0, 0);
    ctx.globalAlpha = 1;
}

/**
 * Paints with `paint(ctx)` (a context scaled to CSS px) and puts the finished picture on `target`,
 * a canvas context of width x height CSS px at `ratio` device pixels each. halo: a light glow around
 * the figure, so it stands out on a busy background.
 */
export function paintFinished(target, width, height, ratio, paint, { halo = false } = {}) {
    layer ??= document.createElement('canvas');
    edge ??= document.createElement('canvas');
    grain ??= grainTile();
    const w = Math.round(width * ratio), h = Math.round(height * ratio), unit = Math.max(1, Math.min(w, h) / 100);
    const ctx = blank(layer, w, h);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    paint(ctx);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-atop'; // from here on only the dragon itself takes paint
    const wash = ctx.createLinearGradient(w * 0.5 - AWAY_X * h * 0.5, h * 0.5 - AWAY_Y * h * 0.5, w * 0.5 + AWAY_X * h * 0.5, h * 0.5 + AWAY_Y * h * 0.5);
    wash.addColorStop(0, 'rgba(255,240,200,0.2)');
    wash.addColorStop(0.45, 'rgba(255,240,200,0)');
    wash.addColorStop(0.6, 'rgba(60,40,150,0)');
    wash.addColorStop(1, 'rgba(60,40,150,0.24)');
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, w, h);
    const stroke = Math.max(0.4, unit / 4.5); // brush strokes keep their size relative to the picture
    ctx.scale(stroke, stroke);
    ctx.fillStyle = ctx.createPattern(grain, 'repeat');
    ctx.fillRect(0, 0, w / stroke, h / stroke);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    edgeBand(ctx, unit * 1.3, 1, SHADE, 0.42);
    edgeBand(ctx, unit * 1.1, -1, RIM, 0.6);
    ctx.globalCompositeOperation = 'source-over';

    target.save();
    target.setTransform(1, 0, 0, 1, 0, 0);
    if (halo) {
        target.shadowColor = HALO;
        target.shadowBlur = unit * 3.2;
        target.drawImage(layer, 0, 0);
        target.drawImage(layer, 0, 0);
        target.shadowColor = 'transparent';
        target.shadowBlur = 0;
    }
    target.drawImage(layer, 0, 0);
    target.restore();
}

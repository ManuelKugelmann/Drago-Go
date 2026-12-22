// The worker that paints what lies on the ground, the walls and the roofs of the 3D map: brush dabs that follow the thing
// they show – blades in a meadow, leaves on a forest floor, stones, tiles, windows. Middle grey leaves the colour of the
// vertex as it is, lighter and darker, warmer and colder paint shifts it. It sends one painting after the other as
// { surface, pixels } to skins.js; the alpha tells where glass is.
import { canvasOf } from '../../drawn.js';
import { SKIN_PX as SIZE, SURFACE } from '../../three/surfaces.js';

const TAU = Math.PI * 2;

function randomFrom(seed) {
    let state = seed;
    return () => {
        state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
        return state / 4294967296;
    };
}

/** A tone around middle grey. light 1 = unchanged; warm -1..1 = from blue to golden. */
const tone = (light, warm = 0, alpha = 1) => {
    const part = (by) => Math.round(Math.min(255, Math.max(0, 128 * light * (1 + warm * by))));
    return `rgba(${part(0.16)}, ${part(0.05)}, ${part(-0.22)}, ${alpha})`;
};

/** A canvas whose edges meet: what is painted over one edge comes in at the other. */
function board(seed) {
    const [canvas, ctx] = canvasOf(SIZE, SIZE);
    ctx.fillStyle = tone(1);
    ctx.fillRect(0, 0, SIZE, SIZE);
    ctx.lineCap = ctx.lineJoin = 'round';
    const rnd = randomFrom(seed), between = (a, b) => a + rnd() * (b - a);
    /** paint(): draws around 0, 0. reach: how far it goes from there. */
    const at = (x, y, reach, paint) => {
        for (const ox of [-SIZE, 0, SIZE]) {
            for (const oy of [-SIZE, 0, SIZE]) {
                if (x + ox < -reach || y + oy < -reach || x + ox > SIZE + reach || y + oy > SIZE + reach) continue;
                ctx.save();
                ctx.translate(x + ox, y + oy);
                paint();
                ctx.restore();
            }
        }
    };
    return { canvas, ctx, rnd, between, at };
}

/** Large soft washes under the dabs: no surface is one flat colour. */
function wash({ ctx, between, at }, count, light, warm) {
    for (let i = 0; i < count; i++) {
        const r = between(50, 130), color = [1 + between(-light, light), between(-warm, warm)];
        const x = between(0, SIZE), y = between(0, SIZE), flat = between(0.5, 1), turned = between(0, TAU);
        at(x, y, r, () => {
            ctx.rotate(turned);
            ctx.scale(1, flat);
            const soft = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
            soft.addColorStop(0, tone(...color, 0.55));
            soft.addColorStop(1, tone(...color, 0));
            ctx.fillStyle = soft;
            ctx.fillRect(-r, -r, r * 2, r * 2);
        });
    }
}

/** One tapered brush dab along the x axis. */
function dab(ctx, length, width) {
    ctx.beginPath();
    ctx.moveTo(-length / 2, 0);
    ctx.quadraticCurveTo(-length * 0.1, -width, length / 2, 0);
    ctx.quadraticCurveTo(-length * 0.1, width, -length / 2, 0);
    ctx.fill();
}

/** Which way the brush moves at a place: slow curves that close at the edges, so the dabs lie in swathes. */
const swathe = (x, y) => 0.9 * Math.sin((x / SIZE) * TAU + 1.3 * Math.sin((y / SIZE) * TAU)) + 0.7 * Math.cos((y / SIZE) * TAU + 0.8);

/** follow: how much the dabs lie in swathes (0 = all the same way). */
function dabs(paper, count, { length, width, light, warm = [0, 0], alpha = 0.8, turn = 0, wild = 0.4, follow = 1 }) {
    const { ctx, between, at } = paper;
    for (let i = 0; i < count; i++) {
        const x = between(0, SIZE), y = between(0, SIZE), l = between(...length), w = between(...width);
        const color = tone(between(...light), between(...warm), alpha), angle = turn + follow * swathe(x, y) + between(-wild, wild);
        at(x, y, l, () => { ctx.rotate(angle); ctx.fillStyle = color; dab(ctx, l, w); });
    }
}

function grass(paper) {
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

function wood(paper) {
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

function field(paper) {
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

function water(paper) {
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

function gravel(paper) {
    wash(paper, 16, 0.12, 0.5);
    dabs(paper, 130, { length: [30, 70], width: [5, 12], light: [0.9, 1.1], warm: [-0.3, 0.5], alpha: 0.35 });
    pebbles(paper, 260, [2.5, 6], [0.98, 1.2]);
}

function paving({ ctx, between }) {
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

function earth(paper) {
    wash(paper, 26, 0.1, 0.8);
    dabs(paper, 260, { length: [34, 84], width: [5, 13], light: [0.93, 1.08], warm: [-0.4, 0.6], alpha: 0.4 });
    dabs(paper, 90, { length: [14, 30], width: [2, 4], light: [0.8, 0.9], warm: [0, 0.6], alpha: 0.5 });
    pebbles(paper, 34, [2, 4.5], [1.02, 1.2]);
}

/** Bare rock: slabs that lie in layers, lit along their upper edge, with cracks and a little moss. */
function rock(paper) {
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

function tiles({ ctx, between }) {
    // round-bottomed tiles, each row over the one below: painted from the eaves up. y runs down the roof
    const rows = 9, cols = 12, h = SIZE / rows, w = SIZE / cols;
    for (let row = rows; row >= -1; row--) {
        const y = row * h, seedRow = ((row % rows) + rows) % rows;
        for (let col = -1; col <= cols; col++) {
            const pick = Math.abs(Math.sin((((col + cols) % cols) + 1) * 12.99 + seedRow * 78.23) * 4375.5) % 1;
            const x = (col + (seedRow % 2) / 2) * w;
            ctx.fillStyle = tone(0.62, 0, 0.75);
            ctx.beginPath(); ctx.roundRect(x + 1, y, w - 1, h * 1.2, [0, 0, w * 0.45, w * 0.45]); ctx.fill();
            ctx.fillStyle = tone(0.88 + pick * 0.24, (pick * 7) % 1 - 0.35);
            ctx.beginPath(); ctx.roundRect(x + 1.5, y, w - 3, h * 1.12, [0, 0, w * 0.45, w * 0.45]); ctx.fill();
            ctx.fillStyle = tone(1.28, 0.5, 0.4);
            ctx.beginPath(); ctx.ellipse(x + w * 0.38, y + h * 0.72, w * 0.16, h * 0.2, 0.2, 0, TAU); ctx.fill();
        }
    }
    // moss and weather, over a few tiles at a time
    for (let i = 0; i < 26; i++) {
        ctx.fillStyle = tone(between(0.8, 1.15), between(-0.9, 0.4), 0.16);
        ctx.beginPath(); ctx.ellipse(between(60, SIZE - 60), between(50, SIZE - 50), between(24, 60), between(16, 44), 0, 0, TAU); ctx.fill();
    }
}

/** Plaster with four by four windows. The lowest row has doors. glass: the same places in white on black. */
function wall(paper, glass) {
    const { ctx, between } = paper, cell = SIZE / 4;
    wash(paper, 20, 0.07, 0.4);
    dabs(paper, 220, { length: [24, 60], width: [5, 11], light: [0.95, 1.07], warm: [-0.2, 0.4], alpha: 0.4, wild: 1.5 });
    const shutters = ['rgba(92, 138, 104, 1)', 'rgba(86, 122, 158, 1)', 'rgba(170, 92, 74, 1)', 'rgba(150, 118, 78, 1)'];
    const pane = (x, y, w, h, arch) => {
        const form = (pen, by) => { pen.beginPath(); pen.roundRect(x - by, y - by, w + by * 2, h + by * 2, arch ? [w * 0.5, w * 0.5, 2, 2] : 3); pen.fill(); };
        ctx.fillStyle = tone(0.8, 0.2, 0.6); form(ctx, 8);
        ctx.fillStyle = tone(1.12, 0.1); form(ctx, 6);
        ctx.fillStyle = 'rgba(62, 84, 108, 1)'; form(ctx, 0);
        glass.fillStyle = '#fff'; form(glass, 0);
        // the sky in the glass, and the bars of the window
        ctx.fillStyle = 'rgba(150, 186, 206, 0.5)';
        ctx.beginPath(); ctx.moveTo(x + 3, y + h * 0.55); ctx.lineTo(x + w * 0.65, y + 4); ctx.lineTo(x + w - 3, y + 4); ctx.lineTo(x + 3, y + h * 0.9); ctx.fill();
        for (const pen of [ctx, glass]) {
            pen.fillStyle = pen === ctx ? tone(1.1, 0.1) : '#000';
            pen.fillRect(x + w / 2 - 2, y, 4, h);
            pen.fillRect(x, y + h * 0.42, w, 4);
        }
    };
    for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 4; col++) {
            const x = col * cell, y = row * cell, pick = (row * 5 + col * 3) % 4;
            if (row === 3 && col === 1) {
                // a door with a round top and a step
                ctx.fillStyle = tone(1.12, 0.1); ctx.beginPath(); ctx.roundRect(x + 36, y + 30, 56, 98, [28, 28, 0, 0]); ctx.fill();
                ctx.fillStyle = shutters[2]; ctx.beginPath(); ctx.roundRect(x + 43, y + 37, 42, 91, [21, 21, 0, 0]); ctx.fill();
                ctx.fillStyle = 'rgba(70, 40, 30, 0.5)'; ctx.fillRect(x + 62, y + 40, 4, 88);
                ctx.fillStyle = tone(0.86); ctx.fillRect(x + 28, y + 120, 72, 8);
                continue;
            }
            const w = 38, h = 58, px = x + (cell - w) / 2, py = y + 34;
            if ((row + col) % 2 === 0) {
                // open shutters
                ctx.fillStyle = shutters[pick];
                for (const sx of [px - 24, px + w + 8]) {
                    ctx.beginPath(); ctx.roundRect(sx, py - 5, 16, h + 10, 2); ctx.fill();
                    ctx.fillStyle = 'rgba(40, 40, 40, 0.25)';
                    for (let line = 0; line < 6; line++) ctx.fillRect(sx + 2, py + line * 10, 12, 2);
                    ctx.fillStyle = shutters[pick];
                }
            }
            pane(px, py, w, h, row === 0 && col % 2 === 1);
            ctx.fillStyle = tone(0.72, 0.2, 0.7); ctx.fillRect(px - 9, py + h + 12, w + 18, 4);
            ctx.fillStyle = tone(1.14, 0.2); ctx.fillRect(px - 9, py + h + 6, w + 18, 7);
            if (pick === 1 && row > 0) {
                // a box of flowers on the sill
                for (let i = 0; i < 12; i++) {
                    ctx.fillStyle = i % 3 ? 'rgba(96, 142, 74, 1)' : i % 2 ? 'rgba(226, 96, 108, 1)' : 'rgba(246, 190, 90, 1)';
                    ctx.beginPath(); ctx.arc(px - 5 + (i / 11) * (w + 10), py + h + between(0, 7), between(3.5, 6), 0, TAU); ctx.fill();
                }
            }
        }
    }
}

/** The wall of a church: four bays with a tall pointed window each, buttresses between them, a ledge at the top. It is drawn taller than wide: a bay is narrow. */
function church(paper, glass) {
    const { ctx, between } = paper, bay = SIZE / 4;
    wash(paper, 18, 0.07, 0.4);
    dabs(paper, 260, { length: [14, 34], width: [6, 12], light: [0.93, 1.07], warm: [-0.2, 0.45], alpha: 0.45, wild: 0.25, follow: 0 });
    const arch = (pen, x, top, foot, half, by) => {
        const shoulder = top + 96;
        pen.beginPath(); pen.moveTo(x - half - by, foot + by * 2);
        pen.lineTo(x - half - by, shoulder); pen.quadraticCurveTo(x - half - by, top + 26 - by * 2, x, top - by * 3); pen.quadraticCurveTo(x + half + by, top + 26 - by * 2, x + half + by, shoulder);
        pen.lineTo(x + half + by, foot + by * 2); pen.closePath(); pen.fill();
    };
    const panes = ['#5b7fa8', '#6f98b8', '#4e6f9c', '#b0625c', '#d6a85a', '#6d9a80'];
    for (let col = 0; col < 4; col++) {
        const x = (col + 0.5) * bay, top = 92, foot = 388, half = 21;
        ctx.fillStyle = tone(0.78, 0.2, 0.7); arch(ctx, x + 2, top, foot, half, 9);
        ctx.fillStyle = tone(1.15, 0.2); arch(ctx, x, top, foot, half, 7);
        ctx.fillStyle = 'rgba(62, 84, 108, 1)'; arch(ctx, x, top, foot, half, 0);
        glass.fillStyle = '#fff'; arch(glass, x, top, foot, half, 0);
        // coloured panes, only inside the window
        ctx.save();
        ctx.beginPath(); ctx.rect(x - half, top + 60, half * 2, foot - top - 60); ctx.clip();
        for (let row = 0; row < 10; row++) {
            for (let part = 0; part < 4; part++) {
                ctx.globalAlpha = between(0.65, 0.95);
                ctx.fillStyle = panes[Math.floor(between(0, 1) ** 1.6 * panes.length)];
                ctx.fillRect(x - half + part * 10.5 + 0.5, top + 62 + row * 24, 9.5, 21);
            }
        }
        ctx.restore();
        // the stone in it
        for (const pen of [ctx, glass]) {
            pen.fillStyle = pen === ctx ? tone(1.12, 0.15) : '#000';
            pen.fillRect(x - 2, top + 40, 4, foot - top - 40);
            for (const y of [top + 84, top + 180]) pen.fillRect(x - half, y, half * 2, 6);
        }
        ctx.fillStyle = tone(0.74, 0.2, 0.6); ctx.fillRect(x - half - 8, foot + 22, half * 2 + 16, 10);
        ctx.fillStyle = tone(1.16, 0.2); ctx.fillRect(x - half - 10, foot + 10, half * 2 + 20, 14);
        // the buttress to its left, half of it on either side of the edge
        for (const at of col ? [col * bay] : [0, SIZE]) {
            ctx.fillStyle = tone(0.8, 0.1, 0.55); ctx.fillRect(at + 9, 56, 7, SIZE - 56);
            ctx.fillStyle = tone(1.1, 0.25); ctx.fillRect(at - 10, 60, 20, SIZE - 60);
            ctx.fillStyle = tone(1.2, 0.3); ctx.fillRect(at - 13, 50, 26, 16);
        }
    }
    ctx.fillStyle = tone(1.14, 0.25); ctx.fillRect(0, 0, SIZE, 24);
    ctx.fillStyle = tone(0.76, 0.15, 0.6); ctx.fillRect(0, 24, SIZE, 9);
    ctx.fillStyle = tone(0.9, 0.1, 0.8); ctx.fillRect(0, SIZE - 34, SIZE, 34);
    ctx.fillStyle = tone(1.12, 0.2); ctx.fillRect(0, SIZE - 42, SIZE, 9);
}

function lid(paper) {
    const { ctx } = paper;
    wash(paper, 16, 0.08, 0.5);
    dabs(paper, 170, { length: [30, 80], width: [6, 14], light: [0.94, 1.06], warm: [-0.4, 0.5], alpha: 0.4, wild: 0.2, follow: 0 });
    // seams of the sheets it is covered with
    for (let i = 0; i < 4; i++) {
        ctx.fillStyle = tone(0.82, 0.1, 0.5); ctx.fillRect(0, i * 128 + 60, SIZE, 3);
        ctx.fillStyle = tone(1.14, 0.2, 0.5); ctx.fillRect(0, i * 128 + 57, SIZE, 3);
        ctx.fillStyle = tone(0.86, 0.1, 0.4); ctx.fillRect((i * 128 + (i % 2) * 64 + 20) % SIZE, 0, 3, SIZE);
    }
}

/** Clouds: how much of one there is, black to white. Heaps of soft puffs, more of them along the foot. */
function sky({ ctx, between, at }) {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, SIZE, SIZE);
    for (let i = 0; i < 9; i++) {
        const x = between(0, SIZE), y = between(0, SIZE), wide = between(40, 105);
        const puffs = Array.from({ length: 16 }, () => { const s = between(-1, 1); return [s * wide, -Math.abs(between(0, 1)) * wide * 0.5 * (1 - s * s), between(0.16, 0.36) * wide * (1.1 - 0.6 * Math.abs(s))]; });
        at(x, y, wide * 1.6, () => {
            for (const [px, py, r] of puffs) {
                const soft = ctx.createRadialGradient(px, py, r * 0.15, px, py, r);
                soft.addColorStop(0, 'rgba(255, 255, 255, 0.6)');
                soft.addColorStop(0.65, 'rgba(255, 255, 255, 0.3)');
                soft.addColorStop(1, 'rgba(255, 255, 255, 0)');
                ctx.fillStyle = soft;
                ctx.fillRect(px - r, py - r, r * 2, r * 2);
            }
        });
    }
}

/** What is seen first is painted first. */
const PAINTERS = { grass, sky, wall, tiles, paving, church, wood, gravel, earth, water, field, lid, rock };
const GLAZED = [wall, church];

for (const [name, paint] of Object.entries(PAINTERS)) {
    const paper = board(97 + SURFACE[name] * 13), [, glass] = canvasOf(SIZE, SIZE);
    glass.fillRect(0, 0, SIZE, SIZE);
    paint(paper, glass);
    const from = paper.ctx.getImageData(0, 0, SIZE, SIZE).data, panes = GLAZED.includes(paint) ? glass.getImageData(0, 0, SIZE, SIZE).data : null;
    const pixels = new Uint8Array(from.length), row = SIZE * 4;
    // a picture starts at its top, a texture at its foot
    for (let y = 0; y < SIZE; y++) pixels.set(from.subarray(y * row, (y + 1) * row), (SIZE - 1 - y) * row);
    for (let i = 3; i < pixels.length; i += 4) pixels[i] = panes ? panes[((SIZE - 1 - Math.floor(i / row)) * row) + (i % row) - 3] : 0;
    postMessage({ surface: SURFACE[name], pixels }, [pixels.buffer]);
}
postMessage(null);

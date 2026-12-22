// The small painter of the map: brush textures, trees and plants drawn by code, the same on every device.

function randomFrom(seed) {
    let a = seed >>> 0;
    return () => {
        a = (a + 0x6d2b79f5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

export function shade(hex, amount) {
    const n = parseInt(hex.slice(1), 16);
    const mix = (c) => Math.round(Math.max(0, Math.min(255, amount > 0 ? c + (255 - c) * amount : c * (1 + amount))));
    return `rgb(${mix(n >> 16)},${mix((n >> 8) & 255)},${mix(n & 255)})`;
}

/** '#rrggbb' -> [r, g, b] in 0..1 */
export function rgbOf(hex) {
    const n = parseInt(hex.slice(1), 16);
    return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

/** A canvas and its pen; also in a worker, where there is no page. */
export function canvasOf(width, height) {
    const canvas = typeof document === 'undefined' ? new OffscreenCanvas(width, height) : document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    return [canvas, canvas.getContext('2d')];
}

/** A tileable square of short brush strokes in lighter and darker tones of one colour. */
export function brushPattern(base, seed, { size = 64, strokes = 46, length = 12, angle = -0.5, spread = 0.5, strength = 0.13 } = {}) {
    const [canvas, ctx] = canvasOf(size, size);
    const rnd = randomFrom(seed);
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, size, size);
    ctx.lineCap = 'round';
    for (let i = 0; i < strokes; i++) {
        const x = rnd() * size, y = rnd() * size;
        const a = angle + (rnd() - 0.5) * spread;
        const l = length * (0.5 + rnd());
        ctx.strokeStyle = shade(base, (rnd() - 0.5) * 2 * strength);
        ctx.globalAlpha = 0.55 + rnd() * 0.4;
        ctx.lineWidth = 2 + rnd() * 3.5;
        // Draw each stroke nine times so it wraps around the edges.
        for (const ox of [-size, 0, size]) {
            for (const oy of [-size, 0, size]) {
                ctx.beginPath();
                ctx.moveTo(x + ox, y + oy);
                ctx.lineTo(x + ox + Math.cos(a) * l, y + oy + Math.sin(a) * l);
                ctx.stroke();
            }
        }
    }
    return ctx.getImageData(0, 0, size, size);
}

/** One painted tree, 96 x 120 px (drawn at half size). kind 0..3: two leaf trees, a fir, a blossom tree. */
export function treeImage(kind) {
    const [canvas, ctx] = canvasOf(96, 120);
    const rnd = randomFrom(900 + kind * 31);
    const greens = ['#6fb457', '#58a650', '#3f8f5a', '#e7a0b4'][kind];
    // soft shadow on the ground
    ctx.fillStyle = 'rgba(60, 70, 40, 0.28)';
    ctx.beginPath();
    ctx.ellipse(50, 112, 26, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    // trunk
    ctx.fillStyle = '#8a6238';
    ctx.beginPath();
    ctx.roundRect(43, 74, 10, 38, 4);
    ctx.fill();
    ctx.fillStyle = '#6d4a28';
    ctx.fillRect(43, 78, 4, 32);

    const dab = (x, y, r, color, alpha = 1) => {
        ctx.globalAlpha = alpha;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.ellipse(x, y, r, r * (0.78 + rnd() * 0.3), rnd() * 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
    };
    const blobs = [];
    if (kind === 2) {
        // fir: three tiers, narrow at the top
        for (let tier = 0; tier < 3; tier++) {
            const y = 82 - tier * 24, half = 30 - tier * 8;
            for (let i = 0; i < 7; i++) blobs.push([48 + (i / 6 - 0.5) * 2 * half, y - Math.abs(i / 6 - 0.5) * -6 - rnd() * 6, 9 + rnd() * 4]);
            blobs.push([48, y - 14, 11]);
        }
        blobs.push([48, 20, 7]);
    } else {
        for (let i = 0; i < 16; i++) {
            const a = rnd() * Math.PI * 2, d = rnd() * 22;
            blobs.push([48 + Math.cos(a) * d * 1.15, 48 + Math.sin(a) * d * 0.9, 13 + rnd() * 9]);
        }
    }
    // dark outline behind, then the body, then shadow below-left and light above-right
    for (const [x, y, r] of blobs) dab(x, y, r + 2.5, shade(greens, -0.45));
    for (const [x, y, r] of blobs) dab(x, y, r, shade(greens, (rnd() - 0.5) * 0.16));
    for (const [x, y, r] of blobs) dab(x - r * 0.3, y + r * 0.35, r * 0.6, shade(greens, -0.22), 0.5);
    for (const [x, y, r] of blobs) dab(x + r * 0.3, y - r * 0.38, r * 0.5, shade(greens, 0.32), 0.6);
    for (let i = 0; i < 9; i++) {
        const [x, y, r] = blobs[Math.floor(rnd() * blobs.length)];
        dab(x + r * 0.25, y - r * 0.45, 2.5 + rnd() * 2, shade(greens, 0.55), 0.8);
    }
    return ctx.getImageData(0, 0, 96, 120);
}

/** Small things on the meadow, 56 x 48 px (drawn at half size). kind 0: grass tuft, 1 and 2: flowers, 3: bush. */
export function decorImage(kind) {
    const [canvas, ctx] = canvasOf(56, 48);
    const rnd = randomFrom(500 + kind * 17);
    ctx.lineCap = 'round';
    if (kind === 3) {
        ctx.fillStyle = 'rgba(60, 70, 40, 0.25)';
        ctx.beginPath();
        ctx.ellipse(28, 43, 18, 4, 0, 0, Math.PI * 2);
        ctx.fill();
        for (const tone of [-0.4, 0, 0.25]) {
            for (let i = 0; i < 7; i++) {
                ctx.fillStyle = shade('#5aa558', tone + (rnd() - 0.5) * 0.1);
                ctx.beginPath();
                const grow = tone < 0 ? 2 : 0, lift = tone > 0 ? -4 : 0;
                ctx.ellipse(12 + i * 5.2 + rnd() * 3, 32 - Math.sin((i / 6) * Math.PI) * 9 + lift, 8 + grow - (tone > 0 ? 4 : 0), 7 + grow - (tone > 0 ? 3 : 0), 0, 0, Math.PI * 2);
                ctx.fill();
            }
        }
        return ctx.getImageData(0, 0, 56, 48);
    }
    // blades of grass
    for (let i = 0; i < 11; i++) {
        const x = 12 + rnd() * 32, lean = (rnd() - 0.5) * 12, tall = 12 + rnd() * 14;
        ctx.strokeStyle = shade('#5f9f48', (rnd() - 0.5) * 0.5);
        ctx.lineWidth = 2 + rnd() * 1.5;
        ctx.beginPath();
        ctx.moveTo(x, 44);
        ctx.quadraticCurveTo(x + lean * 0.3, 44 - tall * 0.6, x + lean, 44 - tall);
        ctx.stroke();
    }
    if (kind > 0) {
        const petals = kind === 1 ? '#ffd84d' : '#ffffff';
        const heart = kind === 1 ? '#e8892b' : '#ffd84d';
        for (let i = 0; i < 4; i++) {
            const x = 14 + rnd() * 28, y = 18 + rnd() * 14;
            ctx.fillStyle = petals;
            for (let p = 0; p < 5; p++) {
                ctx.beginPath();
                ctx.arc(x + Math.cos((p / 5) * Math.PI * 2) * 3.2, y + Math.sin((p / 5) * Math.PI * 2) * 3.2, 2.6, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.fillStyle = heart;
            ctx.beginPath();
            ctx.arc(x, y, 2, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    return ctx.getImageData(0, 0, 56, 48);
}

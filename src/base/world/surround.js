// The rock around the opening the camera flies through: on a wide screen it goes on beside and above the arch.
// The arch's own rim is mirrored over the seam, so its ink lines run on; then comes the home's rock, which sinks into the dark.
const FINE = 44; // px per world unit
const OUT = 14, UP = 8; // how far the rock is painted, world units; beyond that it is DARK
const RIM = 0.65; // so much of the arch is solid rock all along its outer edges, world units
const FOOT = 0.58; // the arch ends this much above the lower edge of its picture
const INK = '#1b110d';
const STONES = 6.5; // one picture of the rock covers so much
const BROWN = '#80615c', DARK = '#1c1211';

export function canvasOf(width, height) {
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(width * FINE);
    canvas.height = Math.round(height * FINE);
    return canvas;
}

/** The rock with nothing on it, in the brown of the arch. stones: how much of the world one picture of it covers */
export function bare(canvas, rock, stones = STONES) {
    const ctx = canvas.getContext('2d'), size = stones * FINE;
    ctx.fillStyle = '#8a7563';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    if (rock) for (let x = 0; x < canvas.width; x += size) for (let y = 0; y < canvas.height; y += size) ctx.drawImage(rock, x, y, size, size);
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = BROWN;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.globalCompositeOperation = 'source-over';
    return canvas;
}

export function fade(ctx, [x0, y0, x1, y1], stops) {
    const tone = ctx.createLinearGradient(x0 * FINE, y0 * FINE, x1 * FINE, y1 * FINE);
    for (const [at, colour] of stops) tone.addColorStop(at, colour);
    ctx.fillStyle = tone;
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
}
const SINK = [[0, `${DARK}00`], [1, DARK]];

/** Rounded stones end on the ground, with an ink line, as the arch does. y: world units from the top of the canvas; out: how wide it is. */
export function foot(ctx, y, out = OUT) {
    const line = new Path2D(), below = new Path2D();
    line.moveTo(0, y * FINE);
    for (let x = 0, i = 0; x < out; i++) {
        const wide = 1.1 + ((i * 5) % 4) * 0.35;
        line.quadraticCurveTo((x + wide / 2) * FINE, (y + 0.22 + ((i * 3) % 4) * 0.09) * FINE, (x + wide) * FINE, y * FINE);
        x += wide;
    }
    below.addPath(line);
    below.lineTo(ctx.canvas.width * 2, ctx.canvas.height * 2);
    below.lineTo(0, ctx.canvas.height * 2);
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = '#000';
    ctx.fill(below);
    ctx.globalCompositeOperation = 'source-over';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 0.05 * FINE;
    ctx.stroke(line);
}

// Beside the arch, as seen on the right; the left one is painted the same way and laid turned round.
function beside(arch, { width, height }, rock, side) {
    const canvas = bare(canvasOf(OUT, UP + height), rock), rim = canvasOf(RIM, UP + height), ctx = rim.getContext('2d');
    for (const over of [1, -1]) { // beside it, and once more turned over in the corner above
        ctx.setTransform(side < 0 ? FINE : -FINE, 0, 0, over * FINE, side < 0 ? 0 : width * FINE, UP * FINE);
        ctx.drawImage(arch, 0, 0, width, height);
    }
    ctx.resetTransform();
    ctx.globalCompositeOperation = 'destination-in';
    fade(ctx, [0, 0, RIM, 0], [[0, '#000'], [0.45, '#000'], [1, '#0000']]);
    const onto = canvas.getContext('2d');
    onto.drawImage(rim, 0, 0);
    fade(onto, [0, 0, OUT, 0], SINK);
    fade(onto, [0, UP, 0, 0], SINK);
    foot(onto, UP + height - FOOT);
    return canvas;
}

function above(arch, { width, height }, rock) {
    const canvas = bare(canvasOf(width, UP), rock), rim = canvasOf(width, UP), ctx = rim.getContext('2d');
    ctx.setTransform(FINE, 0, 0, -FINE, 0, UP * FINE);
    ctx.drawImage(arch, 0, 0, width, height);
    ctx.resetTransform();
    ctx.globalCompositeOperation = 'destination-in';
    fade(ctx, [0, UP, 0, UP - RIM], [[0, '#000'], [0.45, '#000'], [1, '#0000']]);
    const onto = canvas.getContext('2d');
    onto.drawImage(rim, 0, 0);
    fade(onto, [0, UP, 0, 0], SINK);
    return canvas;
}

/** frame: of data/worlds.js. arch, rock: their pictures (rock may be missing). Lays the panels round the arch. */
export function surround(stage, frame, arch, rock) {
    const FAR = 40, { width, height, y, z } = frame, half = width / 2, top = y + height;
    const upright = (left, right, low, high) => [[left, low, z], [right, low, z], [left, high, z], [right, high, z]];
    // past the painted part the last pixels go on, and those are plain dark
    for (const side of [-1, 1]) {
        const picture = beside(arch, frame, rock, side), more = FAR / OUT, tall = UP + height, over = (FAR - UP) / tall, uv = [0, -over, more, 1];
        if (side > 0) stage.panel('rock1', upright(half, half + FAR, y, top + FAR), picture, uv);
        else stage.panel('rock-1', upright(-half - FAR, -half, y, top + FAR), picture, [more, -over, 0, 1]);
    }
    stage.panel('rock', upright(-half, half, top, top + FAR), above(arch, frame, rock), [0, 1 - FAR / UP, 1, 1]);
}

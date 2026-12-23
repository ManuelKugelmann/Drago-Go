// Funkel, the small star of the story (src/data/story.js): it sits on every shrine until it flies home.
const INK = '#4a2c18';
const SOFT = 0.24; // how round its points are, as a share of its size

function dot(ctx, x, y, rx, ry, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
}

function star(ctx, x, y, r) {
    ctx.beginPath();
    for (let n = 0; n < 10; n++) {
        const turn = -Math.PI / 2 + n * Math.PI / 5, far = n % 2 ? r * 0.56 : r;
        ctx.lineTo(x + Math.cos(turn) * far, y + Math.sin(turn) * far);
    }
    ctx.closePath();
}

/** Its middle at x, y; r: from there to the tips. */
export function drawFunkel(ctx, x, y, r) {
    const light = ctx.createRadialGradient(x, y, r * 0.5, x, y, r * 2);
    light.addColorStop(0, 'rgb(255 238 160 / 0.75)');
    light.addColorStop(0.5, 'rgb(255 228 130 / 0.28)');
    light.addColorStop(1, 'rgb(255 228 130 / 0)');
    dot(ctx, x, y, r * 2, r * 2, light);

    // the same star three times, each with a thinner line around it: ink, rim, body
    const inner = r * (1 - SOFT), body = ctx.createRadialGradient(x - r * 0.25, y - r * 0.35, r * 0.1, x, y, r);
    body.addColorStop(0, '#fff6bf');
    body.addColorStop(0.5, '#ffdc62');
    body.addColorStop(1, '#f7b03a');
    ctx.lineJoin = 'round';
    for (const [color, wide] of [[INK, SOFT * 2 + 0.16], ['#ffc64a', SOFT * 2], [body, SOFT * 2 - 0.12]]) {
        ctx.fillStyle = ctx.strokeStyle = color;
        ctx.lineWidth = r * wide;
        star(ctx, x, y, inner);
        ctx.fill();
        ctx.stroke();
    }

    for (const side of [-1, 1]) {
        dot(ctx, x + side * r * 0.42, y + r * 0.24, r * 0.12, r * 0.07, 'rgb(240 120 100 / 0.6)');
        dot(ctx, x + side * r * 0.23, y + r * 0.02, r * 0.115, r * 0.165, INK);
        dot(ctx, x + side * r * 0.23 - r * 0.035, y - r * 0.05, r * 0.048, r * 0.058, '#ffffff');
    }
    ctx.strokeStyle = INK;
    ctx.lineWidth = r * 0.07;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(x, y + r * 0.17, r * 0.11, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
}

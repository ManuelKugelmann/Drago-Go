// What all drawn parts of a head share. Colours are [red, green, blue], 0..255.
export const INK = [26, 24, 32];
export const css = ([r, g, b], alpha = 1) => `rgba(${Math.round(r)},${Math.round(g)},${Math.round(b)},${alpha})`;
export const mix = (a, b, t) => a.map((v, k) => v + (b[k] - v) * t);
export const way = (degrees) => [Math.cos((degrees * Math.PI) / 180), -Math.sin((degrees * Math.PI) / 180)];

/** A soft line through all points, as the current path. */
export function trace(ctx, points, shut = false) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (let i = 1; i < points.length - 1; i++) ctx.quadraticCurveTo(...points[i], (points[i][0] + points[i + 1][0]) / 2, (points[i][1] + points[i + 1][1]) / 2);
    ctx.lineTo(...points.at(-1));
    if (shut) ctx.closePath();
}

export function stroke(ctx, colour, wide) {
    ctx.lineJoin = ctx.lineCap = 'round';
    ctx.strokeStyle = colour;
    ctx.lineWidth = wide;
    ctx.stroke();
}

/** Only on the head: what is drawn in here does not go beyond the line of its skull. */
export function onHead(ctx, { line, wide }, draw) {
    ctx.save();
    ctx.beginPath();
    for (const point of [...line, [line.at(-1)[0], line.at(-1)[1] + wide], [line[0][0], line[0][1] + wide]]) ctx.lineTo(...point);
    ctx.clip();
    draw();
    ctx.restore();
}

/** A soft shadow on the head. */
export function shadow(ctx, head, [x, y], wide, tall, turn, colour, alpha) {
    onHead(ctx, head, () => {
        ctx.translate(x, y);
        ctx.rotate(turn);
        ctx.scale(1, tall / wide);
        const tone = ctx.createRadialGradient(0, 0, wide * 0.35, 0, 0, wide);
        tone.addColorStop(0, css(colour, alpha));
        tone.addColorStop(1, css(colour, 0));
        ctx.fillStyle = tone;
        ctx.fillRect(-wide, -wide, 2 * wide, 2 * wide);
    });
}

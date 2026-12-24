// Soft pictures without a painting: a light, a shadow.

/** A round soft light in a colour. -> canvas */
export function shineOf(colour) {
    const canvas = Object.assign(document.createElement('canvas'), { width: 64, height: 64 }), ctx = canvas.getContext('2d'), tone = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    for (const [at, value] of [[0, '#fffbe8'], [0.13, `${colour}e0`], [0.32, `${colour}5a`], [1, `${colour}00`]]) tone.addColorStop(at, value);
    ctx.fillStyle = tone;
    ctx.fillRect(0, 0, 64, 64);
    return canvas;
}

/** The flat shadow under whatever stands on the ground. -> canvas */
export function shadow() {
    const canvas = Object.assign(document.createElement('canvas'), { width: 64, height: 16 }), ctx = canvas.getContext('2d');
    ctx.scale(1, 0.25);
    const tone = ctx.createRadialGradient(32, 32, 4, 32, 32, 32);
    for (const [at, value] of [[0, 0.62], [0.55, 0.4], [1, 0]]) tone.addColorStop(at, `rgba(22,15,18,${value})`);
    ctx.fillStyle = tone;
    ctx.fillRect(0, 0, 64, 64);
    return canvas;
}

// The shade that lies in an opening of the main cavern: on the stones that shut it and, lighter, on what is seen through it. Measured in the painting (data/hollowShade.js).
const WIDE = 40, HIGH = 28; // px: it is soft
const RIM = { above: 0.34, beside: 0.2, much: 0.55 }; // the arch throws its own shadow: so far into the opening from above and from the sides (shares of it), and how dark it is at the very edge
const mix = (a, b, t) => a + (b - a) * t;

/** The shade at a spot of an opening. corners: of SHADES; x, y: 0 .. 1 from its upper left corner; much: 0 .. 1, how much of it. -> [red, green, blue 0 .. 255, how much 0 .. 1]. Pure. */
export function shadeAt(corners, x, y, much = 1) {
    const [r, g, b, shade] = [0, 1, 2, 3].map((part) => mix(mix(corners[0][part], corners[1][part], x), mix(corners[2][part], corners[3][part], x), y));
    const from = (way, reach) => Math.max(0, 1 - Math.max(0, way) / reach) ** 1.6, rim = RIM.much * Math.max(from(y, RIM.above), from(Math.min(x, 1 - x), RIM.beside));
    return [r, g, b, (shade + (1 - shade) * rim) * much];
}

/** -> canvas */
export function shadePicture(corners, much) {
    const canvas = Object.assign(document.createElement('canvas'), { width: WIDE, height: HIGH }), ctx = canvas.getContext('2d'), image = ctx.createImageData(WIDE, HIGH);
    for (let y = 0, at = 0; y < HIGH; y++) for (let x = 0; x < WIDE; x++, at += 4) {
        const [r, g, b, a] = shadeAt(corners, x / (WIDE - 1), y / (HIGH - 1), much);
        image.data.set([r, g, b, a * 255], at);
    }
    ctx.putImageData(image, 0, 0);
    return canvas;
}

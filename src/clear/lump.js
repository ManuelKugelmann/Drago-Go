// A piece of rubble drawn by code, for when its picture is missing: it can be seen and tapped all the same.
const COLOURS = { stone: ['#a39c8e', '#6f695f'], wood: ['#8d6a45', '#5a4029'], crystal: ['#c3c6dc', '#8184a8'], fibre: ['#8c9a4e', '#56642c'] };
const EDGE = [[0, 0.98], [0.04, 0.5], [0.2, 0.2], [0.46, 0.04], [0.74, 0.14], [0.95, 0.48], [1, 0.98]]; // shares of its width and height
const LIT = [[0.2, 0.2], [0.46, 0.04], [0.74, 0.14], [0.6, 0.42], [0.3, 0.46]]; // the light falls from above

/** material: of care/materials.js. shape: width / height. -> a canvas */
export function lump(material, shape = 1.3) {
    const canvas = document.createElement('canvas'), high = 160, wide = Math.round(high * shape), pen = canvas.getContext('2d'), [light, dark] = COLOURS[material] ?? COLOURS.stone;
    canvas.width = wide;
    canvas.height = high;
    for (const [points, colour] of [[EDGE, dark], [LIT, light]]) {
        pen.beginPath();
        for (const [x, y] of points) pen.lineTo(x * wide, y * high);
        pen.closePath();
        pen.fillStyle = colour;
        pen.fill();
    }
    return canvas;
}

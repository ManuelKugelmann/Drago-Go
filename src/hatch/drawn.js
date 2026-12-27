// The egg, its shells, its bed and the ember crystal drawn by code, for when a picture is missing. Each is as large as the painted one: [width, height] in px.
export const SIZE = { egg: [300, 390], bed: [520, 200], crystal: [130, 170], mist: [400, 260] };
const CRACK = [[0.02, 0.5], [0.16, 0.42], [0.27, 0.53], [0.4, 0.43], [0.52, 0.55], [0.64, 0.44], [0.76, 0.54], [0.87, 0.43], [0.98, 0.5]]; // where the shell parts, shares of the egg
const LINES = { 1: CRACK.slice(1, 6), 2: CRACK };

const sheet = ([width, height]) => { const canvas = Object.assign(document.createElement('canvas'), { width, height }); return [canvas, canvas.getContext('2d'), width, height]; };
function outline(pen, w, h) {
    pen.beginPath();
    pen.moveTo(w * 0.5, h * 0.02);
    pen.bezierCurveTo(w * 0.8, h * 0.02, w * 0.98, h * 0.4, w * 0.98, h * 0.63);
    pen.bezierCurveTo(w * 0.98, h * 0.87, w * 0.78, h * 0.99, w * 0.5, h * 0.99);
    pen.bezierCurveTo(w * 0.22, h * 0.99, w * 0.02, h * 0.87, w * 0.02, h * 0.63);
    pen.bezierCurveTo(w * 0.02, h * 0.4, w * 0.2, h * 0.02, w * 0.5, h * 0.02);
    pen.closePath();
}
/** part: +1 the shell over the crack, -1 the one under it, 0 the whole */
function shell(part) {
    const [canvas, pen, w, h] = sheet(SIZE.egg), tone = pen.createRadialGradient(w * 0.36, h * 0.3, 10, w * 0.5, h * 0.55, h * 0.62);
    if (part) {
        pen.beginPath();
        for (const [x, y] of [[0, 0.5], ...CRACK, [1, 0.5]]) pen.lineTo(x * w, y * h);
        pen.lineTo(w, part > 0 ? 0 : h);
        pen.lineTo(0, part > 0 ? 0 : h);
        pen.clip();
    }
    for (const [at, colour] of [[0, '#f3ecdd'], [0.55, '#d9cfbc'], [1, '#9c9283']]) tone.addColorStop(at, colour);
    outline(pen, w, h);
    pen.fillStyle = tone;
    pen.fill();
    pen.strokeStyle = 'rgb(74 62 54 / 0.55)';
    pen.lineWidth = 3;
    pen.stroke();
    return canvas;
}
function within() {
    const [canvas, pen, w, h] = sheet(SIZE.egg);
    pen.drawImage(shell(-1), 0, 0);
    pen.fillStyle = '#7b6a58';
    pen.beginPath();
    pen.ellipse(w * 0.5, h * 0.52, w * 0.46, h * 0.09, 0, 0, Math.PI * 2);
    pen.fill();
    return canvas;
}
function crack(step, colour, width) {
    const [canvas, pen, w, h] = sheet(SIZE.egg);
    pen.beginPath();
    for (const [x, y] of LINES[step]) pen.lineTo(x * w, y * h);
    Object.assign(pen, { strokeStyle: colour, lineWidth: width, lineJoin: 'round', lineCap: 'round' });
    pen.stroke();
    return canvas;
}
/** front: only the stones before the egg */
function bed(front) {
    const [canvas, pen, w, h] = sheet(SIZE.bed), many = 13;
    if (!front) { pen.fillStyle = '#4b3a34'; pen.beginPath(); pen.ellipse(w / 2, h * 0.5, w * 0.42, h * 0.34, 0, 0, Math.PI * 2); pen.fill(); }
    for (let i = 0; i < many; i++) {
        const turn = (i / many) * Math.PI * 2, x = w / 2 + Math.cos(turn) * w * 0.41, y = h * 0.5 + Math.sin(turn) * h * 0.33;
        if (Math.sin(turn) > 0 !== front) continue;
        pen.fillStyle = i % 2 ? '#8f8578' : '#7d746a';
        pen.beginPath();
        pen.ellipse(x, y, w * 0.095, h * 0.155, 0, 0, Math.PI * 2);
        pen.fill();
    }
    return canvas;
}
function soft([width, height], colour) {
    const [canvas, pen] = sheet([width, height]), tone = pen.createRadialGradient(0, 0, 0, 0, 0, 1);
    for (const [at, much] of [[0, 1], [0.35, 0.62], [0.7, 0.18], [1, 0]]) tone.addColorStop(at, `rgb(${colour} / ${much})`);
    pen.setTransform(width / 2, 0, 0, height / 2, width / 2, height / 2);
    pen.fillStyle = tone;
    pen.fillRect(-1, -1, 2, 2);
    return canvas;
}
function crystal() {
    const [canvas, pen, w, h] = sheet(SIZE.crystal);
    for (const [points, colour] of [[[[0.5, 0.02], [0.8, 0.26], [0.72, 0.98], [0.28, 0.98], [0.2, 0.26]], '#a9a3ad'], [[[0.5, 0.02], [0.5, 0.98], [0.28, 0.98], [0.2, 0.26]], '#cfc9cf'], [[[0.42, 0.45], [0.56, 0.36], [0.6, 0.7], [0.44, 0.74]], '#e8a463']]) {
        pen.beginPath();
        for (const [x, y] of points) pen.lineTo(x * w, y * h);
        pen.closePath();
        pen.fillStyle = colour;
        pen.fill();
    }
    return canvas;
}

export const DRAWN = {
    egg: () => shell(0), 'shell-low': within, 'shell-low-front': () => shell(-1), 'shell-top': () => shell(1),
    'crack-1': () => crack(1, '#4a3c33', 4), 'crack-2': () => crack(2, '#4a3c33', 5), 'crack-1-glow': () => crack(1, '#fff', 9), 'crack-2-glow': () => crack(2, '#fff', 11),
    bed: () => bed(false), 'bed-front': () => bed(true), 'bed-glow': () => soft(SIZE.bed, '255 255 255'),
    'ember-crystal': crystal, 'ember-crystal-glow': () => soft(SIZE.crystal, '255 255 255'),
    'mist-1': () => soft(SIZE.mist, '104 88 112'), 'mist-2': () => soft(SIZE.mist, '92 84 104'), 'mist-3': () => soft(SIZE.mist, '110 100 108'),
};

// What stands in a single cell of the land, and the small pictures of the things the child holds. Drawn by code.
// spot(u, v): where a point of the cell is on the canvas, u and v from 0 to 1.
import { artPath } from '../art.js';
import { LOOKS, PICTURES, PIECES } from '../data/land.js';
import { drawTimber } from './beam-drawn.js';
import { drawPiece } from './built/small.js';

function line(pen, spot, points) {
    points.forEach(([u, v], n) => (n ? pen.lineTo(...spot(u, v)) : pen.moveTo(...spot(u, v))));
}

export function drawLadder(pen, look, spot) {
    pen.lineCap = 'round';
    pen.beginPath();
    for (const v of [0.18, 0.5, 0.82]) line(pen, spot, [[0.24, v], [0.76, v]]);
    pen.strokeStyle = look.fill;
    pen.lineWidth = 4;
    pen.stroke();
    pen.beginPath();
    for (const u of [0.24, 0.76]) line(pen, spot, [[u, 0], [u, 1]]);
    pen.strokeStyle = look.rim;
    pen.lineWidth = 5;
    pen.stroke();
}

export function drawLamp(pen, look, spot) {
    pen.beginPath();
    line(pen, spot, [[0.3, 1], [0.38, 0.78], [0.62, 0.78], [0.7, 1]]);
    pen.closePath();
    pen.fillStyle = look.rim;
    pen.fill();
    pen.beginPath();
    line(pen, spot, [[0.5, 0.1], [0.72, 0.42], [0.6, 0.8], [0.4, 0.8], [0.28, 0.42]]);
    pen.closePath();
    pen.fillStyle = look.fill;
    pen.fill();
    pen.strokeStyle = look.rim;
    pen.lineWidth = 1.5;
    pen.stroke();
}

/** The light of a lamp in the evening and at night. */
export function glow(pen, colour, [x, y], reach) {
    const light = pen.createRadialGradient(x, y, 0, x, y, reach);
    light.addColorStop(0, `${colour}aa`);
    light.addColorStop(0.35, `${colour}44`);
    light.addColorStop(1, `${colour}00`);
    pen.fillStyle = light;
    pen.fillRect(x - reach, y - reach, reach * 2, reach * 2);
}

function hand(pen, spot) {
    pen.beginPath();
    pen.roundRect(...spot(0.24, 0.46), spot(0.76, 0)[0] - spot(0.24, 0)[0], spot(0, 0.9)[1] - spot(0, 0.46)[1], 9);
    for (const [u, v] of [[0.24, 0.26], [0.375, 0.14], [0.51, 0.12], [0.645, 0.2]]) pen.roundRect(...spot(u, v), spot(0.115, 0)[0] - spot(0, 0)[0], spot(0, 0.6)[1] - spot(0, 0.26)[1], 4);
    pen.fillStyle = '#f0cfa6';
    pen.fill();
    pen.strokeStyle = '#8a5f3c';
    pen.lineWidth = 1.5;
    pen.stroke();
    pen.beginPath();
    line(pen, spot, [[0.25, 0.62], [0.1, 0.48], [0.16, 0.4], [0.3, 0.5]]);
    pen.fill();
    pen.stroke();
}

function spyglass(pen, spot) {
    const tube = (from, to, wide, colour) => { pen.beginPath(); line(pen, spot, [from, to]); pen.strokeStyle = colour; pen.lineWidth = wide; pen.stroke(); };
    pen.lineCap = 'butt';
    tube([0.14, 0.8], [0.44, 0.52], 7, '#8d6a45');
    tube([0.42, 0.54], [0.66, 0.32], 10, '#a5825b');
    tube([0.64, 0.34], [0.84, 0.16], 13, '#8d6a45');
    for (const [from, to, wide] of [[[0.4, 0.56], [0.45, 0.51], 12], [[0.62, 0.36], [0.67, 0.31], 15], [[0.82, 0.18], [0.87, 0.13], 17]]) tube(from, to, wide, '#d9b45a');
}

function shovel(pen, spot) {
    pen.lineCap = 'round';
    pen.beginPath();
    line(pen, spot, [[0.78, 0.12], [0.42, 0.56]]);
    pen.strokeStyle = '#8d6a45';
    pen.lineWidth = 5;
    pen.stroke();
    pen.beginPath();
    line(pen, spot, [[0.7, 0.08], [0.86, 0.2]]);
    pen.stroke();
    pen.beginPath();
    line(pen, spot, [[0.3, 0.48], [0.52, 0.66], [0.3, 0.92], [0.12, 0.9], [0.1, 0.72]]);
    pen.closePath();
    pen.fillStyle = '#aab0b8';
    pen.fill();
    pen.strokeStyle = '#6c727a';
    pen.lineWidth = 1.5;
    pen.stroke();
}

const SHARP = 2; // pixels per px of the pictures in the row of things: enough for a row shown larger in a large window (land.css)

/** The place that turns the page of the row: a leaf with its corner turned up, and a dot for every page, the one that lies there filled. */
export function drawTurn(canvas, page, pages, size = 44) {
    const pen = canvas.getContext('2d'), sharp = SHARP, spot = (u, v) => [u * size, v * size];
    canvas.width = canvas.height = Math.round(size * sharp);
    pen.scale(sharp, sharp);
    pen.beginPath();
    line(pen, spot, [[0.22, 0.1], [0.78, 0.1], [0.78, 0.5], [0.58, 0.7], [0.22, 0.7]]);
    pen.closePath();
    pen.fillStyle = '#f3e3c2';
    pen.fill();
    pen.strokeStyle = '#7d5a34';
    pen.lineWidth = 1.5;
    pen.lineJoin = 'round';
    pen.stroke();
    pen.beginPath();
    line(pen, spot, [[0.78, 0.5], [0.58, 0.5], [0.58, 0.7]]);
    pen.closePath();
    pen.fillStyle = '#d2ab74';
    pen.fill();
    pen.stroke();
    for (let n = 0; n < pages; n++) {
        pen.beginPath();
        pen.arc(...spot(0.5 + (n - (pages - 1) / 2) * 0.17, 0.87), 3, 0, Math.PI * 2);
        pen.fillStyle = n === page ? '#2f1c10' : '#2f1c1055';
        pen.fill();
    }
}

/** The picture of a tool or a piece (data/land.js) on a canvas of its own: painted as soon as its picture is there. */
export function pictureOf(name, size = 44) {
    const canvas = document.createElement('canvas'), pen = canvas.getContext('2d'), sharp = SHARP, spot = (u, v) => [u * size, v * size];
    canvas.width = canvas.height = Math.round(size * sharp);
    pen.scale(sharp, sharp);
    if (name === 'hand') hand(pen, spot);
    else if (name === 'spyglass') spyglass(pen, spot);
    else if (name === 'shovel') shovel(pen, spot);
    else if (name === 'ladder') drawLadder(pen, LOOKS.ladder, (u, v) => spot(0.14 + u * 0.72, 0.06 + v * 0.88));
    else if (name === 'lamp') drawLamp(pen, LOOKS.lamp, (u, v) => spot(0.1 + u * 0.8, 0.04 + v * 0.9));
    else if (name === 'beam') drawTimber(pen, spot(0.2, 0.78), spot(0.8, 0.24), size * 0.2, LOOKS.plank);
    else if (PIECES[name]) drawPiece(pen, name, null, size);
    const art = PICTURES[name] ?? LOOKS[name]?.tile?.art;
    if (!art) return canvas;
    const image = new Image();
    image.onload = () => {
        pen.clearRect(0, 0, size, size);
        if (PICTURES[name]) pen.drawImage(image, 0, 0, size, size); else drawPiece(pen, name, image, size);
    };
    image.src = artPath(art);
    return canvas;
}

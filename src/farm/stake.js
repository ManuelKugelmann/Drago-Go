// The little board on a stake that says what was sown in a bed: the fruit is painted on it. Drawn by code, once for each crop.
import { sizeOf } from '../unpacked.js';

const WIDE = 96, HIGH = 150, BOARD = 84;
const made = new Map();

/** fruit: its unpacked picture. -> canvas */
export function signOf(crop, fruit) {
    if (made.has(crop)) return made.get(crop);
    const canvas = Object.assign(document.createElement('canvas'), { width: WIDE, height: HIGH }), ctx = canvas.getContext('2d');
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#4a3320';
    ctx.lineWidth = 2;
    ctx.fillStyle = '#8a6238';
    ctx.beginPath();
    ctx.moveTo(43, 60); ctx.lineTo(54, 60); ctx.lineTo(53, HIGH - 4); ctx.lineTo(49, HIGH); ctx.lineTo(44, HIGH - 5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    const wood = ctx.createLinearGradient(0, 4, 0, BOARD);
    wood.addColorStop(0, '#d3ae78');
    wood.addColorStop(1, '#b98d55');
    ctx.fillStyle = wood;
    ctx.beginPath();
    ctx.moveTo(6, 8); ctx.lineTo(88, 5); ctx.lineTo(91, BOARD - 4); ctx.lineTo(4, BOARD);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgb(74 51 32 / 0.28)';
    ctx.lineWidth = 1.4;
    for (const y of [28, 50, 69]) { ctx.beginPath(); ctx.moveTo(8, y); ctx.quadraticCurveTo(48, y + 4, 88, y - 1); ctx.stroke(); }
    const [w, h] = sizeOf(fruit), scale = 62 / Math.max(w, h);
    ctx.drawImage(fruit, 48 - (w * scale) / 2, 45 - (h * scale) / 2, w * scale, h * scale);
    made.set(crop, canvas);
    return canvas;
}

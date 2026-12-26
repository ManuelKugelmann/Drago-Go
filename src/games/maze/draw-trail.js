// "Rechenhöhle": the trail as many feet have trodden it, dabbed on a sheet that lies flat on the ground (maze.css: .maze-floor).
import { GROUND } from './layout.js';

const STEP = 7; // units from dab to dab
const WIDE = 25; // units: half the width of the trail
const SAND = [[126, 113, 92], [168, 150, 120], [193, 175, 143]]; // from its edge to where most feet go
const STONES = ['#8f877b', '#a59c8d', '#746d64'];

/** Points in even steps along a line of points. */
function* along(points) {
    let rest = 0;
    for (let i = 1; i < points.length; i++) {
        const [[x, y], [toX, toY]] = [points[i - 1], points[i]], long = Math.hypot(toX - x, toY - y);
        for (; rest < long; rest += STEP) yield [x + (toX - x) * rest / long, y + (toY - y) * rest / long];
        rest -= long;
    }
}

export function drawTrail(canvas, ways, random) {
    const paint = canvas.getContext('2d');
    if (!paint) return;
    const near = (reach) => (random() - 0.5) * 2 * reach;
    paint.clearRect(0, 0, canvas.width, canvas.height);
    paint.save();
    paint.translate(GROUND.reach, 0);
    SAND.forEach((color, layer) => {
        const size = WIDE * (1.45 - 0.38 * layer);
        for (const [x, y] of ways.flatMap((way) => [...along(way)])) {
            const [atX, atY, wide] = [x + near(6), y + near(6), size * (0.8 + 0.4 * random())], soft = paint.createRadialGradient(atX, atY, 0, atX, atY, wide);
            soft.addColorStop(0, `rgb(${color.join(' ')} / 0.34)`);
            soft.addColorStop(0.55, `rgb(${color.join(' ')} / 0.24)`);
            soft.addColorStop(1, `rgb(${color.join(' ')} / 0)`);
            paint.fillStyle = soft;
            paint.fillRect(atX - wide, atY - wide, 2 * wide, 2 * wide);
        }
    });
    for (const [x, y] of ways.flatMap((way) => [...along(way)])) { // small stones lie where fewer feet go
        if (random() > 0.5) continue;
        const [atX, atY, size] = [x + (random() < 0.5 ? -1 : 1) * WIDE * (0.7 + 0.7 * random()), y + near(8), 1.2 + 2.2 * random() ** 2];
        paint.fillStyle = 'rgb(30 28 30 / 0.45)';
        paint.beginPath(); paint.ellipse(atX + 0.8, atY + 1.2, size * 1.25, size, 0, 0, 7); paint.fill();
        paint.fillStyle = STONES[Math.floor(random() * STONES.length)];
        paint.beginPath(); paint.ellipse(atX, atY, size * 1.1, size * 0.9, 0, 0, 7); paint.fill();
    }
    paint.restore();
}

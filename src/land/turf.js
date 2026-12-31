// Draws the turf that hangs over the edges of open holes (lips.js). Canvas 2D.
import { turfAt } from './lips.js';

const UNDER = { down: 3, colour: 'rgb(24 14 8 / 0.4)' }, ROOT = 1.1, LINE = 0.6; // the shade under it; px of a root, and round a blade

/** looks: LOOKS of data/land.js in the light of the hour; at: where the lawn ends there, px; lip: of lipsIn() */
export function drawTurf(pen, { looks, seed, at: [x, y], lip }) {
    const { sod, blades, roots } = turfAt(lip, seed), { lawn, root: rooted } = looks, tone = (list, share) => list[Math.floor(share * list.length)];
    const outline = () => {
        pen.beginPath();
        sod.forEach(([px, py], n) => { const [nextX, nextY] = sod[(n + 1) % sod.length], middle = [(px + nextX) / 2, (py + nextY) / 2]; if (n) pen.quadraticCurveTo(px, py, ...middle); else pen.moveTo(...middle); });
        pen.quadraticCurveTo(...sod[0], (sod[0][0] + sod[1][0]) / 2, (sod[0][1] + sod[1][1]) / 2);
        pen.closePath();
    };
    pen.save();
    pen.translate(x, y);
    pen.scale(lip.side, 1);
    pen.lineCap = 'round';
    pen.lineWidth = ROOT;
    for (const { tone: share, from, bend, to } of roots) {
        pen.strokeStyle = tone(rooted.strands, share);
        pen.beginPath();
        pen.moveTo(...from);
        pen.quadraticCurveTo(...bend, ...to);
        pen.stroke();
    }
    pen.translate(0, UNDER.down);
    outline();
    pen.fillStyle = UNDER.colour;
    pen.fill();
    pen.translate(0, -UNDER.down);
    outline();
    pen.fillStyle = lawn.fill;
    pen.fill();
    pen.lineWidth = LINE;
    pen.strokeStyle = lawn.rim;
    for (const { tone: share, root, bend, tip } of blades) {
        pen.beginPath();
        pen.moveTo(...root[0]);
        pen.quadraticCurveTo(...bend[0], ...tip);
        pen.quadraticCurveTo(...bend[1], ...root[1]);
        pen.fillStyle = tone(lawn.blades, share);
        pen.fill();
        pen.stroke();
    }
    pen.restore();
}

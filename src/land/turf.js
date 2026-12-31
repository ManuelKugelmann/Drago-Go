// Draws the turf that hangs over the edges of open holes (lips.js). Canvas 2D.
import { bladeOn } from '../kit/grass.js';
import { turfAt } from './lips.js';
import { LINE } from './strands.js';

const UNDER = { down: 3, colour: 'rgb(24 14 8 / 0.4)' }, ROOT = 1.1; // the shade under it; px of a root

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
    for (const blade of blades) {
        pen.beginPath();
        bladeOn(pen, blade);
        pen.fillStyle = tone(lawn.blades, blade.tone);
        pen.fill();
        pen.stroke();
    }
    pen.restore();
}

// A beam of the land as it is seen from the side: squared timber from joint to joint, a little longer than the way between them, with a peg in every joint.
// Drawn, in the colours of the land's boards.
import { BEAMS, CELL_PX as CELL, LOOKS } from '../data/land.js';
import { pointOf } from './joints.js';

const LIGHT = 'rgb(255 255 255 / 0.28)', SHADE = 'rgb(58 34 15 / 0.24)'; // on the upper edge of the timber, and on its lower one
const OVER = 0.55, PEG = 0.24; // of its width: so far it stands out over a joint; a peg is so large

/** Timber from one point of the canvas to another, `wide` px thick, in the colours of `look` ({ fill, rim, marks }). */
export function drawTimber(pen, from, to, wide, look) {
    const long = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1, over = wide * OVER;
    pen.save();
    pen.translate(...from);
    pen.rotate(Math.atan2(to[1] - from[1], to[0] - from[0]));
    const lower = Math.abs(Math.atan2(to[1] - from[1], to[0] - from[0])) > Math.PI / 2 ? -1 : 1; // which of its long edges lies below
    pen.beginPath();
    pen.roundRect(-over, -wide / 2, long + 2 * over, wide, wide * 0.16);
    pen.fillStyle = look.fill;
    pen.fill();
    pen.fillStyle = LIGHT;
    pen.fillRect(-over + 1, -lower * wide / 2 + (lower > 0 ? 1 : -wide * 0.22 - 1), long + 2 * over - 2, wide * 0.22);
    pen.fillStyle = SHADE;
    pen.fillRect(-over + 1, lower * wide / 2 - (lower > 0 ? wide * 0.34 : 0), long + 2 * over - 2, wide * 0.34);
    pen.fillStyle = look.marks;
    for (let at = wide * 1.4, n = 0; at < long - wide; at += wide * 3.1, n++) pen.fillRect(at, (n % 2 ? 0.12 : -0.16) * wide, wide * 1.3, 1.2); // the grain
    pen.beginPath();
    pen.roundRect(-over, -wide / 2, long + 2 * over, wide, wide * 0.16);
    pen.strokeStyle = look.rim;
    pen.lineWidth = 1.6;
    pen.stroke();
    pen.fillStyle = look.rim;
    for (const at of [0, long]) { pen.beginPath(); pen.arc(at, 0, wide * PEG, 0, Math.PI * 2); pen.fill(); }
    pen.restore();
}

/**
 * A beam in the land. spotOf(x, y): a point of the land (cells) on the canvas; look: the boards' colours in the light of the hour.
 * meant: null: it lies there; 'set': the finger is about to lay it; 'not': it cannot lie there; 'dig': the shovel is about to take it.
 */
export function drawBeam(pen, beam, spotOf, look, meant = null) {
    const from = spotOf(...pointOf(beam.a)), to = spotOf(...pointOf(beam.b)), wide = BEAMS.wide * CELL;
    if (meant === 'not') {
        pen.beginPath();
        pen.moveTo(...from);
        pen.lineTo(...to);
        pen.lineCap = 'round';
        pen.strokeStyle = LOOKS.ghost.dig;
        pen.lineWidth = 3;
        pen.setLineDash([7, 7]);
        pen.stroke();
        pen.setLineDash([]);
        return;
    }
    pen.globalAlpha = meant === 'set' ? 0.62 : 1;
    drawTimber(pen, from, to, wide, look);
    pen.globalAlpha = 1;
    if (!meant) return;
    pen.beginPath();
    pen.moveTo(...from);
    pen.lineTo(...to);
    pen.lineCap = 'round';
    pen.strokeStyle = meant === 'dig' ? LOOKS.ghost.dig : LOOKS.ghost.set;
    pen.globalAlpha = 0.5;
    pen.lineWidth = wide + 6;
    pen.setLineDash(meant === 'dig' ? [6, 9] : []);
    pen.stroke();
    pen.setLineDash([]);
    pen.globalAlpha = 1;
}

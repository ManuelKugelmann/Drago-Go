// The strength of the wings, seen at the dragon: a ring over its back with one piece for every beat of the wings. Flying
// empties it piece by piece, sliding fills it again; with none left it trembles.
import { WINGS } from './wings.js';

const BEATS = Math.round(1 / WINGS.beat);
const AT = [-44, -84], RADIUS = 17, THICK = 7, GAP = 0.16; // world units from the point under its belly; radians between two pieces
const LEAST = 11; // px of the screen the ring's radius is at least: it has to be read on a small phone
const FULL = '#9cc35a', LOW = '#e3a23c', BED = 'rgb(46 34 24 / 0.5)', EDGE = 'rgb(255 250 236 / 0.85)';
const QUIET = 0.6, EASE = 3; // how clear it is while it is full and the dragon on the ground, and how fast that changes a second
const TAU = Math.PI * 2;

const towards = (now, aim, most) => now + Math.sign(aim - now) * Math.min(Math.abs(aim - now), most);

/** Drawn at the dragon, before it is turned. scene.shown: how clear the ring is. scene.scale: px of the screen per unit. */
export function drawStrength(ctx, scene, run, dt) {
    const p = run.rider, grown = Math.max(1, LEAST / (RADIUS * scene.scale)), radius = RADIUS * grown, thick = THICK * grown;
    scene.shown = towards(scene.shown, p.ground && p.strength >= 1 ? QUIET : 1, EASE * dt);
    const x = AT[0] + (p.tired > 0 ? Math.sin(run.t * 42) * 1.6 : 0), y = AT[1] - (radius - RADIUS), clear = ctx.globalAlpha;
    ctx.globalAlpha = clear * scene.shown;
    ctx.lineCap = 'butt';
    ctx.strokeStyle = EDGE;
    ctx.lineWidth = thick + 3;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, TAU);
    ctx.stroke();
    ctx.lineWidth = thick;
    for (let i = 0; i < BEATS; i++) {
        const from = -Math.PI / 2 + (i / BEATS) * TAU + GAP / 2, to = -Math.PI / 2 + ((i + 1) / BEATS) * TAU - GAP / 2;
        const share = Math.max(0, Math.min(1, p.strength * BEATS - i));
        ctx.strokeStyle = BED;
        ctx.beginPath();
        ctx.arc(x, y, radius, from, to);
        ctx.stroke();
        if (share <= 0) continue;
        ctx.strokeStyle = p.strength * BEATS <= 2 ? LOW : FULL; // the last two beats are told by their colour
        ctx.beginPath();
        ctx.arc(x, y, radius, from, from + (to - from) * share);
        ctx.stroke();
    }
    // a wing in its middle says what the ring measures
    ctx.fillStyle = EDGE;
    ctx.beginPath();
    ctx.moveTo(x - radius * 0.5, y + radius * 0.22);
    ctx.quadraticCurveTo(x - radius * 0.1, y - radius * 0.62, x + radius * 0.52, y - radius * 0.3);
    ctx.quadraticCurveTo(x + radius * 0.34, y - radius * 0.02, x + radius * 0.2, y + radius * 0.02);
    ctx.quadraticCurveTo(x + radius * 0.14, y + radius * 0.22, x - radius * 0.02, y + radius * 0.2);
    ctx.quadraticCurveTo(x - radius * 0.1, y + radius * 0.4, x - radius * 0.5, y + radius * 0.22);
    ctx.fill();
    ctx.globalAlpha = clear;
}
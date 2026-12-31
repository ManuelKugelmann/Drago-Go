// The strength of the wings, seen at the dragon: a small fan of feathers over its back, one for every beat of the wings. Flying
// empties them one by one, from the lowest up, sliding fills them again; with none left the fan trembles. It is there only while it tells something:
// it comes with the first beat and goes again when the dragon slides with all feathers full.
import { WINGS } from './wings.js';

const BEATS = Math.round(1 / WINGS.beat);
const AT = [-34, -70], LONG = 40; // world units from the point under its belly to where the quills meet; how long the longest feather is
const LEAST = 23; // px of the screen the longest feather is at least: it has to be read on a small phone
const FAN = { from: -3.0, to: -0.96, short: 0.7 }; // radians from the lowest feather to the highest, and how long the lowest is beside it
const FULL = ['#fbf1d3', '#dcc084'], LOW = ['#f4c07a', '#cf7c3c'], EMPTY = ['#9a948d', '#847c75'], LINE = '#5b4733'; // lit and shaded side of a feather
const QUILL = 0.26; // share of a feather that is bare
const QUIET = 0, EASE = 3; // how clear it is while it is full and the dragon on the ground, and how fast that changes a second

const towards = (now, aim, most) => now + Math.sign(aim - now) * Math.min(Math.abs(aim - now), most);

/** The outline of a feather that lies along x, its quill at 0: nearly even in width, a round tip, one split in its lower edge. */
function feather(long) {
    const wide = long * 0.15, path = new Path2D();
    path.moveTo(long * QUILL, 0);
    path.bezierCurveTo(long * 0.34, -wide * 0.8, long * 0.6, -wide * 0.95, long * 0.84, -wide * 0.95);
    path.bezierCurveTo(long * 0.97, -wide * 0.95, long * 1.03, -wide * 0.1, long * 0.96, wide * 0.45);
    path.bezierCurveTo(long * 0.92, wide * 0.85, long * 0.82, wide * 1.08, long * 0.74, wide * 1.1);
    path.lineTo(long * 0.68, wide * 0.62);
    path.lineTo(long * 0.64, wide * 1.12);
    path.bezierCurveTo(long * 0.5, wide * 1.08, long * 0.34, wide * 0.8, long * QUILL, 0);
    return path;
}

const longOf = (long, k) => long * (FAN.short + ((1 - FAN.short) * k) / (BEATS - 1));
let kept = { long: 0, paths: [] }; // the shapes change only with the window
const feathers = (long) => (kept.long === long ? kept : (kept = { long, paths: Array.from({ length: BEATS }, (_, k) => feather(longOf(long, k))) })).paths;

/** Drawn at the dragon, before it is turned. scene.shown: how clear the fan is. scene.scale: px of the screen per unit. */
export function drawStrength(ctx, scene, run, dt) {
    const p = run.rider, long = Math.max(LONG, LEAST / scene.scale), paths = feathers(long), low = p.strength * BEATS <= 2; // the last two beats are told by their colour
    scene.shown = towards(scene.shown, p.ground && p.strength >= 1 ? QUIET : 1, EASE * dt);
    if (!scene.shown) return;
    ctx.save();
    ctx.globalAlpha *= scene.shown;
    ctx.translate(AT[0] + (p.tired > 0 ? Math.sin(run.t * 42) * 1.6 : 0), AT[1]);
    ctx.lineJoin = ctx.lineCap = 'round';
    for (let i = 0; i < BEATS; i++) { // the lowest lies on top, as in a wing
        const k = BEATS - 1 - i, mine = longOf(long, k), path = paths[k];
        const share = Math.max(0, Math.min(1, p.strength * BEATS - (BEATS - 1 - k)));
        ctx.save();
        ctx.rotate(FAN.from + ((FAN.to - FAN.from) * k) / (BEATS - 1));
        ctx.save();
        ctx.clip(path);
        for (const [[lit, shaded], from, to] of [[low ? LOW : FULL, 0, share], [EMPTY, share, 1]]) { // it fills from the quill to the tip
            ctx.fillStyle = lit;
            ctx.fillRect(mine * (QUILL + (1.05 - QUILL) * from), -mine, mine * (1.05 - QUILL) * (to - from), mine);
            ctx.fillStyle = shaded;
            ctx.fillRect(mine * (QUILL + (1.05 - QUILL) * from), 0, mine * (1.05 - QUILL) * (to - from), mine);
        }
        ctx.restore();
        ctx.strokeStyle = LINE;
        ctx.lineWidth = long * 0.026;
        ctx.stroke(path);
        ctx.beginPath(); // the shaft
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(mine * 0.5, -mine * 0.035, mine * 0.86, -mine * 0.03);
        ctx.stroke();
        ctx.restore();
    }
    ctx.restore();
}

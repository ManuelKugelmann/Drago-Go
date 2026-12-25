// Paints the dragon: on its belly down the hill, on its feet up a climb (walker.js), on its wings in the air
// (src/dragons/slider.js), the ring that shows the strength of its wings (strength.js) and speed streaks while boosted.
import { tallOf } from '../../dragons/canvas.js';
import { drawStrength } from './strength.js';
import { rimAt } from './track.js';
import { WINGS } from './wings.js';

const TALL = 92; // world units a grown dragon would stand high; lying it is about one and a half times as long
const LONG = 1.53, LEAST_LONG = 105; // of its height; and the units even the youngest is long, so it is seen on a small phone
/** How tall to ask the slider for this dragon: a young one is drawn larger than it is, up to the least length. */
export const tallFor = (friend) => Math.max(TALL, LEAST_LONG / (LONG * tallOf(friend.growth)));
const BODY = { back: 66, front: 44 }; // the slope under the dragon is taken from its hind legs to its chest, not at one point
// per second: lying down and stretching, the wings between two poses, the turn of the body, getting pale and clear, getting on its feet and off them
const EASE = { slide: 4.5, wing: 6, turn: 12, clear: 2.5, feet: 6 };
// On its feet: rounds of steps a second at a standstill, one more for so many units a second, and at most (the steps of the
// painted round are short, a dragon that hurries up a hill takes more of them); and how far it leans into the climb, radians.
const STEPS = { least: 1.1, per: 75, most: 2.6, lean: 0.09 };
const DAZED = 0.7;

const hash = (i) => { const t = Math.sin(i * 127.1 + 311.7) * 43758.5453; return t - Math.floor(t); };
const towards = (now, aim, most) => now + Math.sign(aim - now) * Math.min(Math.abs(aim - now), most);

function streaks(ctx, t) {
    ctx.strokeStyle = 'rgb(242 169 59 / 0.7)';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    const tick = Math.floor(t * 18);
    for (let i = 0; i < 5; i++) {
        const y = -6 - i * 8, long = 24 + hash(i + tick * 7) * 44;
        ctx.beginPath();
        ctx.moveTo(-78 - long, y);
        ctx.lineTo(-78, y);
        ctx.stroke();
    }
}

// Where the wings are, 1 up .. -1 down: the game owns the time, the pictures always join.
function wingAim(run) {
    const p = run.rider;
    if (p.ground) return run.boost > 0 ? 1 : 0; // folded; a little open for balance when it is fast
    if (p.beat < WINGS.stroke) { // one stroke: down fast, up again slower
        const t = p.beat / WINGS.stroke;
        return t < 0.4 ? 1 - 2 * (t / 0.4) : -1 + 1.3 * ((t - 0.4) / 0.6);
    }
    if (p.gliding) return 0.25 + 0.04 * Math.sin(run.t * 5);
    if (p.strength <= 0) return -0.4 + 0.14 * Math.sin(run.t * 6); // tired: a small swing round a low middle
    return 0.45;
}

/**
 * scene.slide, scene.wing, scene.turn and scene.feet follow the ride, so the dragon lies down, stretches, turns and gets up
 * instead of popping. scene.step: where it is in a round of its steps.
 */
export function drawRider(ctx, scene, run, dt) {
    const p = run.rider, size = 1 - 0.12 * p.d, hop = Math.sin(Math.PI * p.hop) * 12;
    scene.slide = towards(scene.slide, p.ground ? 1 : 0, EASE.slide * dt);
    const aim = wingAim(run);
    scene.wing = !p.ground && p.beat < WINGS.stroke ? aim : towards(scene.wing, aim, EASE.wing * dt);
    scene.feet = towards(scene.feet, p.walking && scene.walker.ready ? 1 : 0, EASE.feet * dt);
    if (p.walking) scene.step = (scene.step + dt * Math.min(STEPS.most, STEPS.least + p.s / STEPS.per)) % 1;
    const lying = Math.atan2(rimAt(run.track, p.d, p.x + BODY.front) - rimAt(run.track, p.d, p.x - BODY.back), BODY.front + BODY.back);
    const turn = p.ground ? lying : p.rot;
    scene.turn = scene.turn === null ? turn : scene.turn + (turn - scene.turn) * Math.min(1, EASE.turn * dt);
    ctx.save();
    ctx.translate(p.x, p.y - hop);
    ctx.scale(size, size);
    scene.clear = towards(scene.clear, p.stun > 0 ? DAZED : 1, EASE.clear * dt); // dazed after a rock or a gap: paler for a moment, nothing flashes
    ctx.globalAlpha = scene.clear;
    drawStrength(ctx, scene, run, dt);
    // one of the two pictures is always fully there while the other one comes or goes
    if (scene.feet < 1) { // lying and flying it is turned with its way
        ctx.save();
        ctx.rotate(scene.turn);
        if (run.boost > 0) streaks(ctx, run.t);
        ctx.globalAlpha = scene.clear * Math.min(1, 2 - 2 * scene.feet);
        scene.slider.draw(ctx, { slide: scene.slide, wing: scene.wing });
        ctx.restore();
    }
    if (scene.feet > 0) { // on its feet it stays upright: the line of its feet lies on the slope, and it leans into the climb
        const slope = Math.tan(scene.turn);
        ctx.transform(1, slope, 0, 1, 0, 0);
        ctx.rotate(STEPS.lean * Math.min(1, Math.max(0, -slope) / 0.3));
        ctx.globalAlpha = scene.clear * Math.min(1, 2 * scene.feet);
        scene.walker.draw(ctx, scene.step);
    }
    ctx.restore();
}

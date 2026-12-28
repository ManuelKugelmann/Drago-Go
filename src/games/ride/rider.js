// Paints the dragon: on its belly down the hill, on its feet up a climb (walker.js), on its wings in the air
// (src/dragons/slider.js), the ring that shows the strength of its wings (strength.js) and speed streaks while boosted.
import { tallOf } from '../../dragons/canvas.js';
import { drawStrength } from './strength.js';
import { inChasm, rimAt } from './track.js';
import { WINGS } from './wings.js';

const TALL = 92; // world units a grown dragon would stand high; lying it is about one and a half times as long
const LONG = 1.53, LEAST_LONG = 105; // of its height; and the units even the youngest is long, so it is seen on a small phone
/** How tall to ask the slider for this dragon: a young one is drawn larger than it is, up to the least length. */
export const tallFor = (friend) => Math.max(TALL, LEAST_LONG / (LONG * tallOf(friend.growth)));
const BODY = { back: 66, front: 44 }; // the slope under the dragon is taken from its hind legs to its chest, not at one point
// per second: lying down and stretching, the wings between two poses, the turn of the body, getting pale and clear, getting on its feet and off them,
// stretching with speed, crouching and bracing, lying into its way
const EASE = { slide: 4.5, wing: 6, turn: 12, clear: 2.5, feet: 6, fast: 2.5, press: 7, lean: 5 };
// On its feet its steps are as long as they are painted, so the feet do not slide; rounds of them a second at most; and how far
// it leans into the climb, radians (the painted gait leans a little by itself).
const STEPS = { most: 2.8, lean: 0.045 };
// The body: units a second from which it stretches, and at which it is stretched fully; how far it stays braced while it flies
// to the finger and while it slides out after a landing; the steepness of its way, radians, at which it lies fully into it.
const BODY_AT = { slow: 170, fast: 400, led: 0.6, landed: 0.8, steep: 0.7 };
// The face: seconds it is glad after a right number and startled after a wrong one or a bump; and stretched so far it is glad of the speed.
const FACE = { seconds: 0.8, thrilled: 0.85 };
const DAZED = 0.7;
// The shadow on the hill, world units: half as long as this, so deep under the edge, how strong; at which height over the hill it is gone; so far behind the dragon's middle it lies; its shapes, one over the other.
const SHADOW = { long: 78, deep: 11, strong: 0.08, high: 170, behind: 10, parts: [1, 0.87, 0.73, 0.58, 0.42, 0.25] };
const ALONG = [-1, -0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75, 1], BACK = ALONG.toReversed(); // the points of a shadow's upper and lower edge, of its half length

const hash = (i) => { const t = Math.sin(i * 127.1 + 311.7) * 43758.5453; return t - Math.floor(t); };
const towards = (now, aim, most) => now + Math.sign(aim - now) * Math.min(Math.abs(aim - now), most);

/** The dragon's shadow lies on the ground's edge and follows it: soft (a few shapes one over the other), smaller and fainter the higher the dragon flies. */
function shadow(ctx, scene, run) {
    const p = run.rider, { track } = run, near = 1 - Math.min(1, Math.max(0, rimAt(track, p.d, p.x) - p.y) / SHADOW.high);
    const lane = p.d > 0.5 ? 1 : 0, middle = p.x - SHADOW.behind, reach = SHADOW.long * (0.5 + 0.5 * near);
    if (near <= 0 || inChasm(track, lane, middle - reach) || inChasm(track, lane, middle) || inChasm(track, lane, middle + reach)) return; // the hill's edge goes on across a gap: a shadow would hang in the air there
    ctx.fillStyle = scene.theme.ink;
    ctx.globalAlpha = SHADOW.strong * near;
    for (const part of SHADOW.parts) {
        const long = reach * part;
        ctx.beginPath();
        for (const way of ALONG) ctx.lineTo(middle + way * long, rimAt(track, p.d, middle + way * long));
        for (const way of BACK) ctx.lineTo(middle + way * long, rimAt(track, p.d, middle + way * long) + SHADOW.deep * part * Math.sqrt(1 - way * way));
        ctx.fill();
    }
    ctx.globalAlpha = 1;
}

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

// How the body and the face are in this moment, eased: { speed, press, lean, face } for the slider.
function bodyOf(scene, run, dt) {
    const p = run.rider, led = !p.ground && p.gliding && !!run.aim;
    const fast = Math.min(1, Math.max(0, (Math.hypot(p.vx, p.vy) - BODY_AT.slow) / (BODY_AT.fast - BODY_AT.slow)));
    scene.fast = towards(scene.fast, fast, EASE.fast * dt);
    scene.press = towards(scene.press, p.ground ? (p.flat ? 1 : p.settle > 0 ? BODY_AT.landed : 0) : led ? BODY_AT.led : 0, EASE.press * dt);
    scene.lean = towards(scene.lean, led ? Math.max(-1, Math.min(1, Math.atan2(p.vy, Math.max(p.vx, 1)) / BODY_AT.steep)) : 0, EASE.lean * dt);
    // glad at a right number, startled at a wrong one or a bump; else glad when it is really fast
    if (run.good > scene.good) { scene.face = 'glad'; scene.faceFor = FACE.seconds; }
    if (run.bad > scene.bad || (p.stun > 0 && scene.face !== 'oops')) { scene.face = 'oops'; scene.faceFor = FACE.seconds; }
    scene.good = run.good;
    scene.bad = run.bad;
    scene.faceFor -= dt;
    if (scene.faceFor <= 0) scene.face = 'plain';
    return { speed: scene.fast, press: scene.press, lean: scene.lean, face: scene.face === 'plain' && scene.fast > FACE.thrilled ? 'glad' : scene.face };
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
    if (p.walking) scene.step = (scene.step + dt * Math.min(STEPS.most, p.s / scene.walker.stride)) % 1;
    const lying = Math.atan2(rimAt(run.track, p.d, p.x + BODY.front) - rimAt(run.track, p.d, p.x - BODY.back), BODY.front + BODY.back);
    const turn = p.ground ? lying : p.rot;
    scene.turn = scene.turn === null ? turn : scene.turn + (turn - scene.turn) * Math.min(1, EASE.turn * dt);
    shadow(ctx, scene, run);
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
        scene.slider.draw(ctx, { slide: scene.slide, wing: scene.wing, ...bodyOf(scene, run, dt) });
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

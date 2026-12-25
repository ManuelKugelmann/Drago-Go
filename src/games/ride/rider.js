// Paints the dragon: on its belly on the ground, on its wings in the air (src/dragons/slider.js), the string of lamps it
// pulls along that shows the strength of its wings, and speed streaks while boosted.
import { artPath } from '../../art.js';
import { tallOf } from '../../dragons/canvas.js';
import { rimAt } from './track.js';
import { WINGS } from './wings.js';

const TALL = 92; // world units a grown dragon would stand high; lying it is about one and a half times as long
const LONG = 1.53, LEAST_LONG = 105; // of its height; and the units even the youngest is long, so it is seen on a small phone
/** How tall to ask the slider for this dragon: a young one is drawn larger than it is, up to the least length. */
export const tallFor = (friend) => Math.max(TALL, LEAST_LONG / (LONG * tallOf(friend.growth)));
/** The most px a unit gets in the dragon's pictures: a young one fills little of its picture, so it must not cost more than a grown one. */
export const sharpFor = (friend, wanted) => Math.min(wanted, (2 * TALL) / tallFor(friend));
const LAMPS = Math.round(1 / WINGS.beat); // one lamp is one beat of the wings
const SPRITE = { wide: 60, high: 72 }; // public/art/kit/lamps.webp: a dark, a lit and a pale lamp side by side
const LAMP = { wide: 12.5, high: 15 };
// The string: from the dragon's back up and behind it; its far end follows a rise or a fall a little late.
const STRING = { from: [-12, -30], to: [-80, -84], sag: 10, late: 0.05, most: 22, follow: 7 };
const BODY = { back: 66, front: 44 }; // the slope under the lying dragon is taken from its hind legs to its chest, not at one point
const EASE = { slide: 4.5, wing: 6, turn: 12, clear: 2.5 }; // per second: lying down and stretching, the wings between two poses, the turn of the body, getting pale and clear
const DAZED = 0.7;

const hash = (i) => { const t = Math.sin(i * 127.1 + 311.7) * 43758.5453; return t - Math.floor(t); };
const towards = (now, aim, most) => now + Math.sign(aim - now) * Math.min(Math.abs(aim - now), most);

let sprite = null;
function lampSheet() {
    sprite ??= Object.assign(new Image(), { src: artPath('kit/lamps') });
    return sprite.complete && sprite.naturalWidth ? sprite : null;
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

function lamp(ctx, sheet, x, y, light) {
    if (sheet) {
        ctx.drawImage(sheet, 0, 0, SPRITE.wide, SPRITE.high, x - LAMP.wide / 2, y, LAMP.wide, LAMP.high);
        if (light <= 0) return;
        ctx.globalAlpha *= light;
        ctx.drawImage(sheet, SPRITE.wide, 0, SPRITE.wide, SPRITE.high, x - LAMP.wide / 2, y, LAMP.wide, LAMP.high);
        ctx.globalAlpha /= light;
        return;
    }
    for (const [colour, share] of [['#8f6f50', 1], ['#f3cf7c', light]]) {
        if (share <= 0) continue;
        ctx.globalAlpha *= share;
        ctx.fillStyle = colour;
        ctx.beginPath();
        ctx.ellipse(x, y + LAMP.high * 0.6, LAMP.wide * 0.36, LAMP.high * 0.36, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha /= share;
    }
}

// The lamps go dark from the far end; the one next to the dragon is its last beat. A beat that was asked for without strength shakes them.
function lampString(ctx, scene, run, dt) {
    const p = run.rider, sheet = lampSheet(), [ax, ay] = STRING.from, [bx] = STRING.to;
    scene.late = towards(scene.late, Math.max(-STRING.most, Math.min(STRING.most, p.ground ? 0 : -p.vy * STRING.late)), STRING.follow * STRING.most * dt);
    const by = STRING.to[1] + scene.late + 1.5 * Math.sin(run.t * 2.6), mx = (ax + bx) / 2, my = (ay + by) / 2 + STRING.sag;
    const at = (u) => [(1 - u) * (1 - u) * ax + 2 * u * (1 - u) * mx + u * u * bx, (1 - u) * (1 - u) * ay + 2 * u * (1 - u) * my + u * u * by];
    ctx.strokeStyle = '#5c402c';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.quadraticCurveTo(mx, my, bx, by);
    ctx.stroke();
    const shake = p.tired > 0 ? Math.sin(run.t * 42) * 1.6 : 0;
    for (let i = 0; i < LAMPS; i++) {
        const [x, y] = at((i + 0.9) / (LAMPS + 0.4));
        lamp(ctx, sheet, x + shake, y - 1, Math.max(0, Math.min(1, p.strength * LAMPS - i)));
    }
}

/** scene.slide, scene.wing and scene.turn follow the ride, so the dragon lies down, stretches and turns instead of popping. */
export function drawRider(ctx, scene, run, dt) {
    const p = run.rider, size = 1 - 0.12 * p.d, hop = Math.sin(Math.PI * p.hop) * 12;
    scene.slide = towards(scene.slide, p.ground ? 1 : 0, EASE.slide * dt);
    const aim = wingAim(run);
    scene.wing = !p.ground && p.beat < WINGS.stroke ? aim : towards(scene.wing, aim, EASE.wing * dt);
    const lying = Math.atan2(rimAt(run.track, p.d, p.x + BODY.front) - rimAt(run.track, p.d, p.x - BODY.back), BODY.front + BODY.back);
    const turn = p.ground ? lying : p.rot;
    scene.turn = scene.turn === null ? turn : scene.turn + (turn - scene.turn) * Math.min(1, EASE.turn * dt);
    ctx.save();
    ctx.translate(p.x, p.y - hop);
    ctx.scale(size, size);
    scene.clear = towards(scene.clear, p.stun > 0 ? DAZED : 1, EASE.clear * dt); // dazed after a rock or a gap: paler for a moment, nothing flashes
    ctx.globalAlpha = scene.clear;
    lampString(ctx, scene, run, dt);
    ctx.rotate(scene.turn);
    if (run.boost > 0) streaks(ctx, run.t);
    scene.slider.draw(ctx, { slide: scene.slide, wing: scene.wing });
    ctx.restore();
}

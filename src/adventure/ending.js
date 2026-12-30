// Paints the end of the story over the finished level: the great fire burns on the shrine again, Funkel flies up into the sky, its lantern stays (see farewell.js).
import { FIRE, LAMP_SHAPE as SHAPE, SEAT, funkelAt, giftAt, lampAt, lampBeside, sparksAt } from './farewell.js';
import { drawFire } from './fire.js';
import { drawFunkel } from './funkel.js';

const LAMP = 0.62; // tiles high while it stands beside the shrine

const FADES = [[0, 0.95], [0.12, 0.8], [0.26, 0.52], [0.42, 0.27], [0.6, 0.11], [0.8, 0.03], [1, 0]]; // so far out, so strong: no rim is seen

/** Warm light that is added to what lies behind it. */
function shine(ctx, x, y, reach) {
    const light = ctx.createRadialGradient(x, y, 0, x, y, reach);
    for (const [far, strong] of FADES) light.addColorStop(far, `rgb(255 190 104 / ${strong})`);
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = light;
    ctx.fillRect(x - reach, y - reach, reach * 2, reach * 2);
    ctx.restore();
}

/** The lantern, its middle at x, y. Without the picture an ember on a ring stands in for it. */
function drawLamp(ctx, image, x, y, high) {
    if (image) return ctx.drawImage(image, x - high * SHAPE / 2, y - high / 2, high * SHAPE, high);
    ctx.strokeStyle = '#6e4726';
    ctx.lineWidth = Math.max(2, high * 0.05);
    ctx.beginPath();
    ctx.arc(x, y - high * 0.38, high * 0.1, 0, Math.PI * 2);
    ctx.stroke();
    drawFunkel(ctx, x, y + high * 0.08, high * 0.36);
}

/**
 * ending: { seconds: since the last gem was laid, fire: the pictures of the great fire (fire.js) or null, lamp: is there a lantern to leave?, image: its picture or null,
 * gift: seconds since the child has read on, or null, place: { x, y, high } px in the picture where it hangs large then (farewell.js: lampRoom) }.
 * scene.lift: how many times higher Funkel flies than in the flat view, where the sky is far up (1 unless given); scene.aside: how many times as far to the right it
 * flies, to the left below 0 (1 unless given): to where the sky is open. The context counts in CSS px of the whole level.
 */
export function drawEnding(ctx, scene, ending, dragon) {
    const { tile: T, island } = scene, shrine = island.things.find((thing) => thing.kind === 'shrine');
    const x = (shrine.x + 0.5) * T, y = (shrine.y + SEAT) * T;
    // in a low window the sky begins further down
    const high = (up) => Math.max(scene.cameraY + T * 0.34, y - up * T * (scene.lift ?? 1)), aside = scene.aside ?? 1;
    const foot = (shrine.y + FIRE.foot) * T;
    shine(ctx, x, foot - T * FIRE.high * 0.4, T * 1.5 * Math.min(1, ending.seconds / FIRE.grows));
    drawFire(ctx, x, foot, T, ending.seconds, ending.fire);
    for (const spark of sparksAt(ending.seconds)) {
        ctx.globalAlpha = Math.min(1, Math.max(0, spark.light));
        shine(ctx, x + spark.right * aside * T, high(spark.up), T * 0.2 * spark.light);
    }
    ctx.globalAlpha = 1;
    const funkel = funkelAt(ending.seconds);
    ctx.save();
    ctx.translate(x + funkel.right * aside * T, high(funkel.up));
    ctx.rotate(funkel.turn);
    drawFunkel(ctx, 0, 0, T * 0.2 * funkel.size);
    ctx.restore();
    const there = ending.lamp ? lampAt(ending.seconds) : 0;
    if (!there) return;
    // large it hangs in the picture: under the dragon, or beside it where there is no height
    const low = scene.height < T * 6, grown = ending.gift === null ? 0 : giftAt(ending.gift);
    const large = ending.place?.high ?? Math.min(T * 2.4, scene.height * (low ? 0.6 : 0.4));
    const goal = ending.place ? { x: scene.cameraX + ending.place.x, y: scene.cameraY + ending.place.y }
        : low ? { x: (dragon.x + 2.7) * T, y: scene.cameraY + scene.height * 0.52 } : { x: scene.cameraX + scene.width / 2, y: scene.cameraY + scene.height * 0.64 };
    const beside = lampBeside(dragon, shrine), from = { x: (shrine.x + beside.x) * T, y: (shrine.y + beside.y) * T };
    const size = (T * LAMP + (large - T * LAMP) * grown) * there, atX = from.x + (goal.x - from.x) * grown, atY = from.y + (goal.y - from.y) * grown;
    shine(ctx, atX, atY + size * 0.17, size * 1.45); // the ember is its lower part
    drawLamp(ctx, ending.image, atX, atY, size);
}

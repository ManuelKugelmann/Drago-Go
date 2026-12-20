// The island on the canvas: the painted ground, the things, the dragon, and a camera that follows it.
import { paintGround } from './ground.js';
import { drawThing } from './things.js';

const MIN_TILE = 48; // CSS px: a tile is a touch target
const MAX_TILE = 72;
const TILES_ACROSS = 7;
const FLAT = new Set(['bridge']); // lies on the ground: the dragon is always drawn over it

export function createScene(island, picture) {
    return { island, picture, tile: 0, ratio: 1, width: 0, height: 0, ground: null, cameraX: 0, cameraY: 0 };
}

export function resizeScene(scene, canvas) {
    const box = canvas.getBoundingClientRect();
    scene.width = box.width || 328;
    scene.height = box.height || 400;
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    const tile = Math.max(MIN_TILE, Math.min(MAX_TILE, Math.round(scene.width / TILES_ACROSS)));
    canvas.width = Math.round(scene.width * ratio);
    canvas.height = Math.round(scene.height * ratio);
    if (tile === scene.tile && ratio === scene.ratio && scene.ground) return;
    scene.tile = tile;
    scene.ratio = ratio;
    scene.ground = paintGround(scene.island, tile, ratio);
}

// Keeps the dragon in the middle without showing anything beyond the island; a small island is centred.
function camera(at, size, view) {
    return size <= view ? (size - view) / 2 : Math.max(0, Math.min(size - view, at - view / 2));
}

/** The tile under a point of the canvas (CSS px from its top left corner). */
export function tileAt(scene, x, y) {
    return { x: Math.floor((x + scene.cameraX) / scene.tile), y: Math.floor((y + scene.cameraY) / scene.tile) };
}

/**
 * Draws one frame. `dragon`: { x, y: where it is in tiles (may be between two), hop: 0..1, facing: 1 | -1 },
 * `target`: the tile it is walking to, or null.
 */
export function drawScene(scene, canvas, state, dragon, target) {
    const { island, tile: T, ratio } = scene;
    const ctx = canvas.getContext('2d');
    scene.cameraX = camera((dragon.x + 0.5) * T, island.width * T, scene.width);
    scene.cameraY = camera((dragon.y + 0.5) * T, island.height * T, scene.height);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(scene.ground, -Math.round(scene.cameraX * ratio), -Math.round(scene.cameraY * ratio));
    ctx.setTransform(ratio, 0, 0, ratio, -Math.round(scene.cameraX * ratio), -Math.round(scene.cameraY * ratio));

    if (target) {
        ctx.strokeStyle = 'rgb(255 255 255 / 0.85)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse((target.x + 0.5) * T, (target.y + 0.6) * T, T * 0.3, T * 0.18, 0, 0, Math.PI * 2);
        ctx.stroke();
    }
    const behind = (thing) => FLAT.has(thing.kind) || thing.y <= dragon.y;
    for (const thing of island.things) if (behind(thing)) drawThing(ctx, island, state, thing, T);
    drawDragon(ctx, scene.picture, dragon, T);
    for (const thing of island.things) if (!behind(thing)) drawThing(ctx, island, state, thing, T);
}

function drawDragon(ctx, picture, dragon, T) {
    const cx = (dragon.x + 0.5) * T, feet = (dragon.y + 0.9) * T;
    ctx.fillStyle = 'rgb(40 60 40 / 0.28)';
    ctx.beginPath();
    ctx.ellipse(cx, feet - T * 0.04, T * 0.34, T * 0.11, 0, 0, Math.PI * 2);
    ctx.fill();
    const wide = picture.width || picture.naturalWidth, high = picture.height || picture.naturalHeight;
    if (!wide || !high) return; // the fallback picture is still loading
    const w = T * 1.7, h = w * high / wide;
    ctx.save();
    ctx.translate(cx, feet - dragon.hop * T * 0.1);
    ctx.scale(dragon.facing, 1);
    ctx.drawImage(picture, -w / 2, -h * 0.86, w, h);
    ctx.restore();
}

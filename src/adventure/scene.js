// The island on the canvas: the painted ground, what stands on it, the things, the dragon, and a camera
// that follows it.
import { drawEnding } from './ending.js';
import { drawFound } from './drawFound.js';
import { SEAT } from './farewell.js';
import { beyondOf, paintGround } from './ground.js';
import { drawLight, fadeOf, glowsOf, lightOf } from './light.js';
import { tileFor } from './look.js';
import { drawStandingTile, standingOf } from './standing.js';
import { drawThing } from './things.js';

const FLAT = new Set(['bridge']); // lies on the ground: the dragon is always drawn over it

/** time: of darkNow() in sunset.js, or 'day', 'dusk', 'night'. art: the painted pictures that have loaded (name -> picture, see art.js); the rest is drawn in code. */
export function createScene(island, picture, time, art = new Map()) {
    // everything that is drawn over the ground, back to front: what lies flat first, then row by row
    const pieces = [...standingOf(island).map((tile) => ({ ...tile, standing: true })), ...island.things]
        .map((piece) => ({ piece, row: FLAT.has(piece.kind) ? -1 : piece.y }))
        .sort((a, b) => a.row - b.row);
    return { island, picture, art, pieces, light: lightOf(island.theme, time), fade: [fadeOf(island.theme, time), fadeOf(island.theme, time, true)], glows: glowsOf(pieces.map(({ piece }) => piece)), tile: 0, ratio: 1, width: 0, height: 0, ground: null, beyond: null, cameraX: 0, cameraY: 0, ending: null };
}

/** Gives the scene its painted pictures; the ground is painted again with them at the next resizeScene. */
export function useArt(scene, art) {
    scene.art = art;
    scene.ground = null;
}

export function resizeScene(scene, canvas) {
    const box = canvas.getBoundingClientRect();
    scene.width = box.width || 328;
    scene.height = box.height || 400;
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    const tile = tileFor(scene.width);
    canvas.width = Math.round(scene.width * ratio);
    canvas.height = Math.round(scene.height * ratio);
    if (tile === scene.tile && ratio === scene.ratio && scene.ground) return;
    scene.tile = tile;
    scene.ratio = ratio;
    scene.ground = paintGround(scene.island, tile, ratio, scene.art);
    scene.beyond = beyondOf(canvas.getContext('2d'), scene.island, tile, scene.art);
}

// Keeps the dragon in the middle without showing anything beyond the island; a small island is centred.
function camera(at, size, view) {
    return size <= view ? (size - view) / 2 : Math.max(0, Math.min(size - view, at - view / 2));
}

/** Where the middle of a tile is on the canvas: { x, y, unit: CSS px a tile has there }. */
export const spotOf = (scene, { x, y }) => ({ x: (x + 0.5) * scene.tile - scene.cameraX, y: (y + 0.5) * scene.tile - scene.cameraY, unit: scene.tile });

/** The tile under a point of the canvas (CSS px from its top left corner). */
export function tileAt(scene, x, y) {
    return { x: Math.floor((x + scene.cameraX) / scene.tile), y: Math.floor((y + scene.cameraY) / scene.tile) };
}

/**
 * Draws one frame. `dragon`: { x, y: where it is in tiles (may be between two), hop: 0..1, facing: 1 | -1, look?: the row the eye is on instead },
 * `target`: the tile it is walking to, or null. Before the first resizeScene there is nothing to draw.
 * `scene.ending`: the end of the story, once it has come (ending.js); `scene.found`: the piece of the map found here (drawFound.js).
 */
export function drawScene(scene, canvas, state, dragon, target) {
    const { island, tile: T, ratio } = scene;
    if (!scene.ground) return;
    const ctx = canvas.getContext('2d');
    scene.cameraX = camera((dragon.x + 0.5) * T, island.width * T, scene.width);
    scene.cameraY = camera(((dragon.look ?? dragon.y) + 0.5) * T, island.height * T, scene.height); // look: the row the eye is on, when not the dragon's
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const left = -Math.round(scene.cameraX * ratio), top = -Math.round(scene.cameraY * ratio);
    if (island.width * T < scene.width || island.height * T < scene.height) {
        ctx.setTransform(ratio, 0, 0, ratio, left, top);
        ctx.fillStyle = scene.beyond;
        ctx.fillRect(-scene.width, -scene.height, scene.width * 3, scene.height * 3);
        ctx.setTransform(1, 0, 0, 1, 0, 0);
    }
    ctx.drawImage(scene.ground, left, top);
    ctx.setTransform(ratio, 0, 0, ratio, left, top);

    if (target) {
        ctx.strokeStyle = 'rgb(255 255 255 / 0.85)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse((target.x + 0.5) * T, (target.y + 0.6) * T, T * 0.3, T * 0.18, 0, 0, Math.PI * 2);
        ctx.stroke();
    }
    // only what the camera sees, with room for a tall picture that reaches in from outside
    const seen = ({ x, y }) => (x + 2) * T > scene.cameraX && (x - 1) * T < scene.cameraX + scene.width && (y + 1) * T > scene.cameraY && (y - 2) * T < scene.cameraY + scene.height;
    let dragonDrawn = false;
    for (const { piece, row } of scene.pieces) {
        if (!dragonDrawn && row > dragon.y) {
            drawDragon(ctx, scene.picture, dragon, T);
            dragonDrawn = true;
        }
        if (!seen(piece)) continue;
        if (piece.standing) drawStandingTile(ctx, island, piece, T, scene.art);
        else drawThing(ctx, island, state, piece, T, scene.art, Boolean(scene.ending || scene.found));
    }
    if (!dragonDrawn) drawDragon(ctx, scene.picture, dragon, T);
    drawLight(scene, canvas, dragon);
    if (scene.ending) drawEnding(ctx, scene, scene.ending, dragon); // it shines by itself
    if (scene.found) {
        const shrine = island.things.find((thing) => thing.kind === 'shrine');
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
        drawFound(ctx, scene, scene.found, { x: (shrine.x + 0.5) * T - scene.cameraX, y: (shrine.y + SEAT) * T - scene.cameraY, unit: T });
    }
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

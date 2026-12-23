// Paints a level's ground once: water, shore, the raised floor and, in a cave or a forest, what closes it in.
// Each of these is one layer with soft, rounded outlines (edges.js), laid over the one below it; a layer that
// stands higher shows its ledge and throws a shadow. Painted textures where they have loaded
// (src/data/adventureArt.js), plain colours with small drawn marks otherwise.
// What stands on the ground (trees, rocks) is not painted here: standing.js draws it every frame.
import { GROUND_ART, GROUND_TILES } from '../data/adventureArt.js';
import { addTile } from './edges.js';
import { ellipse, lookOf, speck } from './look.js';

const FACE = 0.36; // how much of a wall tile shows the wall's front, where the level opens below it

function waves(ctx, x, y, px, py, T, look) {
    ctx.strokeStyle = look.wave;
    ctx.lineWidth = Math.max(1.5, T * 0.04);
    ctx.lineCap = 'round';
    for (let n = 0; n < 2; n++) {
        const wx = px + T * (0.15 + 0.5 * speck(x, y, n)), wy = py + T * (0.3 + 0.45 * speck(x, y, n + 5));
        ctx.beginPath();
        ctx.moveTo(wx, wy);
        ctx.quadraticCurveTo(wx + T * 0.1, wy - T * 0.06, wx + T * 0.2, wy);
        ctx.stroke();
    }
}

function specks(ctx, x, y, px, py, T, look) {
    for (let n = 0; n < 3; n++) ellipse(ctx, px + T * (0.2 + 0.6 * speck(x, y, n)), py + T * (0.3 + 0.5 * speck(x, y, n + 3)), T * 0.035, T * 0.03, look.speck);
}

function meadow(ctx, x, y, px, py, T, look) {
    ctx.strokeStyle = look.tuft;
    ctx.lineWidth = Math.max(1.5, T * 0.04);
    ctx.lineCap = 'round';
    for (let n = 0; n < 2; n++) {
        const gx = px + T * (0.2 + 0.6 * speck(x, y, n)), gy = py + T * (0.3 + 0.5 * speck(x, y, n + 2));
        ctx.beginPath();
        ctx.moveTo(gx - T * 0.05, gy - T * 0.08);
        ctx.lineTo(gx, gy);
        ctx.lineTo(gx + T * 0.05, gy - T * 0.08);
        ctx.stroke();
    }
    const flowers = look.flowers ?? ['#fff8e0', '#f6cf5a'];
    if (flowers.length && speck(x, y, 9) > 0.72) ellipse(ctx, px + T * (0.25 + 0.5 * speck(x, y, 7)), py + T * (0.25 + 0.5 * speck(x, y, 8)), T * 0.05, T * 0.05, flowers[speck(x, y, 6) > 0.5 ? 0 : 1]);
}

function caveFloor(ctx, x, y, px, py, T, look) {
    for (let n = 0; n < 3; n++) ellipse(ctx, px + T * (0.2 + 0.6 * speck(x, y, n)), py + T * (0.25 + 0.55 * speck(x, y, n + 2)), T * 0.06, T * 0.035, look.tuft);
}

function rockTop(ctx, x, y, px, py, T, look) {
    for (let n = 0; n < 2; n++) ellipse(ctx, px + T * (0.2 + 0.6 * speck(x, y, n)), py + T * (0.2 + 0.5 * speck(x, y, n + 3)), T * 0.2, T * 0.12, look.stain);
}

function thicketTop(ctx, x, y, px, py, T) {
    for (let n = 0; n < 3; n++) ellipse(ctx, px + T * (0.2 + 0.6 * speck(x, y, n)), py + T * (0.2 + 0.45 * speck(x, y, n + 3)), T * 0.26, T * 0.2, n === 1 ? '#3f7a47' : '#356b3e');
}

// a painted ground as a fill for ctx, or null where its picture has not loaded; T: CSS px of a tile
function textureOf(ctx, island, part, T, art) {
    const image = art?.get(GROUND_ART[island.theme]?.[part]);
    if (!image) return null;
    const pattern = ctx.createPattern(image, 'repeat');
    pattern.setTransform(new DOMMatrix().scale((GROUND_TILES * T) / image.width));
    return pattern;
}

/** Paints a square of a part's ground in code, `px` wide, that can be repeated. */
export function drawnGround(ctx, island, part, px) {
    const look = lookOf(island), T = px / GROUND_TILES;
    ctx.fillStyle = { wall: look.border, wet: look.water, low: look.low, high: look.floor }[part];
    ctx.fillRect(0, 0, px, px);
    const marks = { wall: look.closed === 'rock' ? rockTop : thicketTop, wet: waves, low: specks, high: look.closed === 'rock' ? caveFloor : meadow }[part];
    for (let y = 0; y < GROUND_TILES; y++) for (let x = 0; x < GROUND_TILES; x++) marks(ctx, x, y, x * T, y * T, T, look);
}

/** What goes on beyond the rim of a level that is smaller than its window: its water, or the rock or wood that closes it in. */
export function beyondOf(ctx, island, T, art) {
    const look = lookOf(island);
    return textureOf(ctx, island, look.closed ? 'wall' : 'wet', T, art) ?? look.border;
}

/**
 * -> a canvas with the whole level's ground, `T` CSS px per tile at pixel ratio `ratio`.
 * art: the pictures that have loaded (name -> picture); may be empty.
 */
export function paintGround(island, T, ratio, art) {
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(island.width * T * ratio);
    canvas.height = Math.round(island.height * T * ratio);
    const ctx = canvas.getContext('2d');
    ctx.scale(ratio, ratio);
    const look = lookOf(island);
    const at = (x, y) => island.tiles[y]?.[x] ?? 'sea';
    // how a tile lies: 'wall' (cave rock, thicket), 'wet', 'low' (sand, gravel, path, ice) or 'high' (meadow, cave floor, snow)
    const lie = (x, y) => {
        const kind = at(x, y);
        if (kind === 'sea') return look.closed ? 'wall' : 'wet';
        return kind === 'river' ? 'wet' : kind === 'sand' ? 'low' : 'high';
    };
    const tiles = (visit) => {
        for (let y = 0; y < island.height; y++) for (let x = 0; x < island.width; x++) visit(x, y, x * T, y * T, lie(x, y));
    };
    // the outline of all tiles that pass `test`, one tile beyond the level so its rim is rounded too
    const outline = (test, options) => {
        const path = new Path2D();
        const inside = (x, y) => test(lie(x, y));
        for (let y = -1; y <= island.height; y++) for (let x = -1; x <= island.width; x++) addTile(path, inside, x, y, T, options);
        return path;
    };
    const texture = (part) => textureOf(ctx, island, part, T, art);
    const fill = (path, paint, down = 0) => {
        ctx.save();
        ctx.translate(0, down * T);
        ctx.fillStyle = paint;
        ctx.fill(path);
        ctx.restore();
    };

    // water under everything
    const water = texture('wet');
    ctx.fillStyle = water ?? look.water;
    ctx.fillRect(0, 0, island.width * T, island.height * T);
    if (!water) tiles((x, y, px, py, how) => how === 'wet' && waves(ctx, x, y, px, py, T, look));

    // the shore and all land: a low edge and its shadow on the water. The ground goes on under a wall,
    // so no water shows where the wall's outline and the floor's do not meet exactly.
    const land = outline((how) => how !== 'wet');
    const low = texture('low');
    fill(land, look.shade, 0.15);
    fill(land, look.lowEdge, 0.07);
    fill(land, low ?? look.low);
    if (!low) tiles((x, y, px, py, how) => how === 'low' && specks(ctx, x, y, px, py, T, look));

    // the raised floor: an earth ledge and its shadow on what lies below
    const raised = outline((how) => how === 'high' || how === 'wall');
    const high = texture('high');
    fill(raised, 'rgb(40 40 50 / 0.22)', 0.24);
    fill(raised, look.ledge, 0.16);
    fill(raised, high ?? look.floor);
    if (!high) tiles((x, y, px, py, how) => how === 'high' && (look.closed === 'rock' ? caveFloor : meadow)(ctx, x, y, px, py, T, look));

    if (!look.closed) return canvas;
    // what closes the level in: where it opens below, the wall shows its front under its top
    const walls = outline((how) => how === 'wall', { upright: true });
    const top = texture('wall');
    fill(walls, top ?? look.border);
    if (!top) {
        ctx.save();
        ctx.clip(walls);
        tiles((x, y, px, py, how) => how === 'wall' && (look.closed === 'rock' ? rockTop : thicketTop)(ctx, x, y, px, py, T, look));
        ctx.restore();
    }
    // the front: the strip of wall that has no wall FACE of a tile below it, with a lit rim along its top
    const front = document.createElement('canvas');
    front.width = canvas.width;
    front.height = canvas.height;
    const paint = front.getContext('2d');
    paint.scale(ratio, ratio);
    const part = (how, color, up) => {
        paint.save();
        paint.globalCompositeOperation = how;
        paint.translate(0, -up * T);
        paint.fillStyle = color;
        paint.fill(walls);
        paint.restore();
    };
    part('source-over', look.face, 0);
    part('destination-out', '#000', FACE);
    part('source-atop', look.lit, FACE - 0.07);
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(front, 0, 0);
    ctx.restore();
    if (look.closed === 'thicket') { // trunks stand in the front of the wood
        tiles((x, y, px, py, how) => {
            if (how !== 'wall' || lie(x, y + 1) === 'wall') return;
            ctx.fillStyle = '#6b4a30';
            for (const trunk of [0.22, 0.68]) ctx.fillRect(px + T * trunk, py + T * (1 - FACE + 0.06), T * 0.1, T * (FACE - 0.06));
        });
    }
    return canvas;
}

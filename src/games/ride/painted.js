// The painted look of the ride: the world's painting far behind, painted ground on the slope,
// and everything that stands there. Each piece is put together once for the size of the screen and only copied
// while riding. Until the pictures are there (or without them) scene.js draws everything itself.
import { bladeOn } from '../../kit/grass.js';
import { hash } from '../hash.js';
import { artPath } from '../../art.js';
import { EXTENTS } from '../../data/extents.js';
import { lineTone } from '../line-tone.js';
import { inHour } from '../hour.js';
import { paintingFor } from '../place.js';
import { ASIDE, bladesOf, KINDS, LOW, PIECE, TALL } from './ridge.js';
import { RING, themeInHour } from './themes.js';

const TAU = Math.PI * 2;
export const INK = '#3a2418'; // what is written
const WOOD = lineTone('#8f5c30', 0.25);
const HORIZON = 0.5, AT = 0.38; // where a painting's horizon is, and where it comes to stand in the picture (shares of the height)
const SPARE = 1.25; // so many times wider than the picture is the painting
const FAR = 0.04; // how far it moves with the slope, at first
const TILE = 300; // world units one piece of ground covers
const PLANT = 104, ROCK = 78, SMALL = 84, FOOT = 7; // world units they are high and wide at most: what grows behind the crest, what lies in the way, what grows on the slope, and the room under its foot
const DISC = 38; // half a number's picture, world units; its disc is 30
// Bands of light and shade on a route's ground: so far under its edge, so thick (world units), and how much light (or, below zero, shade).
const BANDS = [{ at: 50, thick: 44, light: 0.22 }, { at: 128, thick: 70, light: -0.16 }, { at: 226, thick: 84, light: 0.14 }, { at: 350, thick: 120, light: -0.2 }];
const SOFT = [1, 0.78, 0.56, 0.34], SOFT_FEW = [1, 0.5]; // of its thickness, one over the other; fewer where the phone cannot keep up (scene.few)
// The edge on top of a route's ground: how thick, how its underside goes up and down, how strong the dark line on top is on the front and the back route. drift: snow, sand, embers; grass: ridge.js grows on it, that breaks its lines.
const EDGES = { drift: { thick: 13, waves: [4, 3], line: [0.75, 0.44], under: true }, grass: { thick: 9, waves: [2, 1.5], line: [0.4, 0.25], under: false } };
const FIELD = { wide: PIECE + 2 * ASIDE, high: TALL + LOW }; // units one piece of the grass takes on its sheet
const BLADES = [0.5, 0.32, 0.16, 0]; // how much of the ink is in the green of a blade, from its dark ones to its light ones
const alpha = (share) => Math.round(share * 255).toString(16).padStart(2, '0');

const dealt = (list, nth) => list[((nth % list.length) + list.length) % list.length];

const pictures = new Map();
function picture(name) {
    if (!pictures.has(name)) {
        const image = Object.assign(new Image(), { src: artPath(name) });
        pictures.set(name, image.decode().then(() => image, () => null));
    }
    return pictures.get(name);
}

function sheet(width, height, scale = 1) {
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    const ctx = canvas.getContext('2d');
    ctx.scale(canvas.width / width, canvas.height / height);
    ctx.imageSmoothingQuality = 'high';
    return { canvas, ctx };
}

function shade(ctx, y0, y1, ...colours) {
    const fill = ctx.createLinearGradient(0, y0, 0, y1);
    colours.forEach((colour, i) => fill.addColorStop(i / (colours.length - 1), colour));
    return fill;
}

/** A picture on a square of that side, its foot on the lower edge. */
function standing(image, side, scale, look = '') {
    const { canvas, ctx } = sheet(side, side, scale), grown = side / Math.max(image.naturalWidth, image.naturalHeight);
    if (look) ctx.filter = look;
    ctx.drawImage(image, (side - image.naturalWidth * grown) / 2, side - image.naturalHeight * grown, image.naturalWidth * grown, image.naturalHeight * grown);
    return canvas;
}

/** One that grows on the slope: its foot goes over into the ground and lies in a soft shade; name: of its picture; heap: what has been blown against it, or null. */
function rooted(image, name, scale, { tone, heap }) {
    const { canvas, ctx } = sheet(SMALL, SMALL, scale), grown = (SMALL - FOOT) / Math.max(image.naturalWidth, image.naturalHeight), wide = image.naturalWidth * grown, high = image.naturalHeight * grown, half = ((EXTENTS[name]?.foot ?? 0.7) * wide) / 2;
    ctx.drawImage(image, (SMALL - wide) / 2, SMALL - FOOT - high, wide, high);
    if (image === heap) return canvas;
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = shade(ctx, SMALL - FOOT - high * 0.13, SMALL - FOOT, 'rgb(0 0 0 / 0)', 'rgb(0 0 0 / 0.9)');
    ctx.fillRect(0, 0, SMALL, SMALL);
    ctx.globalCompositeOperation = 'destination-over';
    ctx.translate(SMALL / 2, SMALL - FOOT - 1);
    ctx.scale(1, (FOOT - 1) / half);
    const dark = ctx.createRadialGradient(0, 0, half * 0.3, 0, 0, half);
    dark.addColorStop(0, `${tone}66`);
    dark.addColorStop(1, `${tone}00`);
    ctx.fillStyle = dark;
    ctx.fillRect(-half, -half, 2 * half, 2 * half);
    ctx.setTransform(canvas.width / SMALL, 0, 0, canvas.height / SMALL, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    if (heap) { const broad = Math.min(SMALL, half * 2.9), tall = (broad * heap.naturalHeight) / heap.naturalWidth; ctx.drawImage(heap, (SMALL - broad) / 2, SMALL - tall * 0.92, broad, tall); }
    return canvas;
}

function disc(scale) {
    const { canvas, ctx } = sheet(DISC * 2 + 8, DISC * 2 + 8, scale), ring = (r, colour) => { ctx.fillStyle = colour; ctx.beginPath(); ctx.arc(DISC, DISC + 4, r, 0, TAU); ctx.fill(); };
    ctx.translate(0, 3);
    ring(32, 'rgb(27 43 58 / 0.22)');
    ctx.translate(0, -3);
    const line = lineTone(RING);
    ring(31, line);
    ring(29.5, RING);
    ring(29.5, shade(ctx, DISC - 26, DISC + 34, 'rgb(255 246 226 / 0.34)', 'rgb(255 246 226 / 0)', 'rgb(58 36 24 / 0.22)')); // light from above, as on every thing
    ring(24.8, line);
    const paper = ctx.createRadialGradient(DISC - 8, DISC - 6, 4, DISC, DISC + 4, 26);
    paper.addColorStop(0, '#ffffff');
    paper.addColorStop(0.7, '#fff6e2');
    paper.addColorStop(1, '#ecd9b2');
    ring(24, paper);
    return canvas;
}

/** Warm light on a painted ground: its own drawing stays, its green goes towards the one of the painting behind. */
function sunlight(ctx, side, colour) {
    ctx.globalCompositeOperation = 'soft-light';
    ctx.fillStyle = colour;
    ctx.fillRect(0, 0, side, side);
    ctx.globalCompositeOperation = 'source-over';
}

/** The pieces of the grass on the ridge (ridge.js) on one sheet: a column for every kind, a row for every colour of caps; in its field a piece has its middle PIECE / 2 + ASIDE from the left and its ridge TALL from the top. */
function ridgePieces(scale, caps, ink) {
    const { canvas, ctx } = sheet(FIELD.wide * KINDS, FIELD.high * caps.length, scale);
    caps.forEach((cap, row) => Array.from({ length: KINDS }, (_, kind) => bladesOf(kind)).forEach((blades, kind) => BLADES.forEach((dark, tone) => {
        ctx.beginPath();
        for (const { at, blade } of blades) if (Math.floor(blade.tone * BLADES.length) === tone) {
            const moved = ([x, y]) => [kind * FIELD.wide + ASIDE + at * PIECE + x, row * FIELD.high + TALL + y];
            bladeOn(ctx, { root: blade.root.map(moved), bend: blade.bend.map(moved), tip: moved(blade.tip) });
        }
        for (const colour of [cap, `${ink}${alpha(dark)}`]) { ctx.fillStyle = colour; ctx.fill(); }
    })));
    return canvas;
}

function coin(scale) {
    const { canvas, ctx } = sheet(20, 20, scale), ring = (r, colour) => { ctx.fillStyle = colour; ctx.beginPath(); ctx.arc(10, 10, r, 0, TAU); ctx.fill(); };
    ring(9.2, lineTone('#d98f25'));
    ring(8, shade(ctx, 2, 18, '#ffe590', '#f3b53c', '#d98f25'));
    ring(5, shade(ctx, 5, 15, '#e8a733', '#ffd766'));
    return canvas;
}

/** The two boards of the signpost, as they are and chosen. */
function signboard(scale, chosen) {
    const { canvas, ctx } = sheet(88, 40, scale);
    ctx.beginPath();
    ctx.roundRect(3, 3, 80, 32, 7);
    ctx.fillStyle = chosen ? shade(ctx, 3, 35, '#ffe9a8', '#fcc65c', '#e79c35') : shade(ctx, 3, 35, '#fff6e2', '#f3dfb6', '#dcbd86');
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = 'rgb(120 76 40 / 0.28)';
    ctx.lineWidth = 1.3;
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(3, 9 + i * 7); ctx.bezierCurveTo(30, 6 + i * 7 + 4 * hash(i), 55, 12 + i * 7 - 4 * hash(i + 9), 84, 9 + i * 7); ctx.stroke(); }
    ctx.restore();
    ctx.strokeStyle = WOOD;
    ctx.lineWidth = chosen ? 3.4 : 1.8;
    ctx.stroke();
    return canvas;
}

function flag(scale, light, dark) { // a pennant 56 wide, 35 high
    const { canvas, ctx } = sheet(62, 40, scale);
    const cloth = () => { ctx.beginPath(); ctx.moveTo(2, 2); ctx.quadraticCurveTo(30, 6, 58, 19); ctx.quadraticCurveTo(28, 26, 2, 37); ctx.closePath(); };
    cloth();
    ctx.fillStyle = shade(ctx, 2, 37, light, dark);
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = 'rgb(255 255 255 / 0.25)';
    ctx.beginPath();
    ctx.ellipse(12, 12, 9, 26, 0.3, 0, TAU);
    ctx.fill();
    ctx.restore();
    cloth();
    ctx.strokeStyle = lineTone(dark);
    ctx.lineWidth = 1.8;
    ctx.lineJoin = 'round';
    ctx.stroke();
    return canvas;
}

/**
 * theme: of themes.js, with its `look`, as by day. hour: the light of dusk or night (games/hour.js): the painted land is multiplied with it once,
 * what is drawn in every picture takes its colours from the theme in that light.
 * -> resolves to the painter once the pictures are there, or to null.
 */
export async function createPainter(theme, hour = null) {
    const { far, horizon, goesOn, ground, back, plants, rock, strewn, heaped, warmth, ridge = 'drift' } = theme.look, edge = EDGES[ridge];
    // the land far behind: its painting for this shape of window, and what stands nearer in it over that
    let land = paintingFor(far, window.innerWidth, window.innerHeight), stale = false;
    const layersOf = async ({ art, near }) => (await Promise.all([art, near].filter(Boolean).map(picture))).filter(Boolean);
    const [first, heap, floor, floorBack, stone, ...grown] = await Promise.all([layersOf(land), heaped ? picture(heaped) : null, ...[ground, back, rock, ...plants, ...strewn].map(picture)]), trees = grown.slice(0, plants.length), small = grown.slice(plants.length);
    let layers = first;
    if (!layers.length || !floor || !floorBack || !stone || grown.some((one) => !one)) return null;
    const lit = themeInHour(theme, hour), deep = lit.look.shade ?? lineTone(lit.ink, 0.35);
    let made = null;

    // Puts everything together for this size of the screen. Kept when the picture gets a little lower or higher (the line
    // above it wraps) or loses pixels (a slow phone): this is no work for the middle of a ride.
    function fit({ width, height, ratio, scale }) {
        const k = scale * ratio, next = paintingFor(far, width, height);
        if (next.art !== land.art) { // the phone was turned: the painting before stays until the other one is there
            land = next;
            layersOf(next).then((others) => { if (land === next && others.length) { layers = others; stale = true; fit({ width, height, ratio, scale }); } });
        }
        if (made && !stale && width === made.width && k <= made.k && height <= made.high && height > made.high * 0.6) return;
        stale = false;
        const shape = layers[0].naturalWidth / layers[0].naturalHeight, high = height * 1.15, line = shape > 1 ? horizon ?? HORIZON : HORIZON;
        const wide = Math.max(width * SPARE, height * (shape > 1 ? (goesOn ? AT / line : (1 - AT) / (1 - line)) : 1.04) * shape), tall = wide / shape, end = AT * height + (1 - line) * tall;
        const behind = sheet(wide, high, ratio);
        behind.ctx.fillStyle = theme.ridges[1];
        behind.ctx.fillRect(0, 0, wide, high);
        for (const layer of layers) behind.ctx.drawImage(layer, 0, AT * height - line * tall, wide, tall);
        if (end < high) behind.ctx.drawImage(layers[0], 0, layers[0].naturalHeight - 1, layers[0].naturalWidth, 1, 0, end - 1, wide, high - end + 1);
        behind.ctx.fillStyle = shade(behind.ctx, 0, height, `${theme.sky[0]}18`, `${theme.sky[1]}48`); // a little air: the numbers have to stand out
        behind.ctx.fillRect(0, 0, wide, high);
        const tile = (image, lane) => { const { canvas, ctx } = sheet(TILE, TILE, k); ctx.drawImage(image, 0, 0, TILE, TILE); if (warmth) sunlight(ctx, TILE, warmth[lane]); return { canvas: inHour(canvas, hour), grown: TILE / canvas.width, fills: null }; };
        const pale = 'saturate(0.72) brightness(1.12)';
        made = {
            k, width, high, wide, behind: inHour(behind.canvas, hour), floors: [tile(floor, 0), tile(floorBack, 1)],
            plants: [trees.map((tree) => inHour(standing(tree, PLANT, k), hour)), trees.map((tree) => inHour(standing(tree, PLANT, k, pale), hour))], // the rock in the way stays bright: it has to be seen
            small: small.map((one, i) => inHour(rooted(one, strewn[i], k, { tone: theme.look.shade ?? theme.ink, heap }), hour)),
            rocks: [standing(stone, ROCK, k), standing(stone, ROCK, k, pale)],
            ridges: ridge === 'grass' ? ridgePieces(k, lit.look.cap, lit.ink) : null,
            disc: disc(k), coin: coin(k), boards: [signboard(k, false), signboard(k, true)],
            flags: { warn: flag(k, '#ffd97a', '#e79c35'), open: flag(k, '#ff9a72', '#d9482b'), passed: flag(k, '#a5e6b8', '#3fa985') },
        };
    }

    return {
        fit,
        /** Everything behind the slope, in px of the screen. */
        sky(ctx, { cam, scale, width }) {
            const spare = made.wide - width; // slower and slower: the ride is longer than the painting is wide
            ctx.drawImage(made.behind, -spare * (1 - Math.exp((-Math.max(0, cam.x) * scale * FAR) / spare)), 0, made.wide, made.high);
        },
        /** The ground of a route. path(ctx): its outline, closed below; rim: its places [x, y] along the top. */
        ground(ctx, lane, path, rim, top, bottom, few = false) {
            const floor = made.floors[lane];
            // twice at different sizes, so that no eye finds the piece that repeats
            floor.fills ??= [1, 1.73].map((larger) => {
                const fill = ctx.createPattern(floor.canvas, 'repeat'), size = floor.grown * larger;
                fill.setTransform(new DOMMatrix([size, 0, 0.3 * (larger - 1) * size, size, 0, 0]));
                return fill;
            });
            ctx.beginPath();
            path(ctx);
            ctx.fillStyle = floor.fills[0];
            ctx.fill();
            ctx.globalAlpha = 0.55;
            ctx.fillStyle = floor.fills[1];
            ctx.fill();
            ctx.globalAlpha = 1;
            // towards the lower edge the ground grows deeper and cooler, as the hill of the title picture does
            ctx.fillStyle = shade(ctx, top, bottom, `${lit.ink}00`, `${deep}${lane ? '80' : '90'}`);
            ctx.fill();
            // long soft bands of light and shade lie along the slope: each one a few times, narrower and narrower, so it has no hard edge
            const soft = few ? SOFT_FEW : SOFT;
            for (const [i, { at, thick, light }] of BANDS.entries()) {
                const half = (wave) => rim.map(([x]) => (thick / 2) * (1 + 0.5 * Math.sin(x / wave + i * 2.1))), over = half(170), under = half(230); // its waves, once for all its layers
                ctx.fillStyle = light > 0 ? `${lit.look.cap[lane]}${alpha(light / soft.length)}` : `${deep}${alpha(-light / soft.length)}`;
                for (const share of soft) {
                    ctx.beginPath();
                    for (let k = 0; k < rim.length; k++) ctx.lineTo(rim[k][0], rim[k][1] + at - over[k] * share);
                    for (let k = rim.length - 1; k >= 0; k--) ctx.lineTo(rim[k][0], rim[k][1] + at + under[k] * share);
                    ctx.closePath();
                    ctx.fill();
                }
            }
            // a thick soft edge that hangs over a little: snow, turf or sand
            ctx.beginPath();
            rim.forEach(([x, y]) => ctx.lineTo(x, y));
            for (let i = rim.length - 1; i >= 0; i--) { const [x, y] = rim[i]; ctx.lineTo(x, y + edge.thick + edge.waves[0] * Math.sin(x / 13) + edge.waves[1] * Math.sin(x / 29)); }
            ctx.closePath();
            ctx.fillStyle = lit.look.cap[lane];
            ctx.fill();
            ctx.lineJoin = 'round';
            if (edge.under) {
                ctx.lineWidth = 1.4;
                ctx.strokeStyle = `${lit.ink}55`;
                ctx.stroke();
            }
            ctx.beginPath();
            rim.forEach(([x, y]) => ctx.lineTo(x, y));
            ctx.strokeStyle = `${lit.ink}${alpha(edge.line[lane])}`;
            ctx.lineWidth = lane ? 1.2 : 1.8;
            ctx.stroke();
        },
        /** pieces(): the grass on the ridge of a route, of ridge.js; asked for only where some grows. */
        ridge(ctx, lane, pieces) {
            if (!made.ridges) return;
            const { wide, high } = FIELD, own = ctx.getTransform(), across = made.ridges.width / KINDS, down = made.ridges.height / 2;
            for (const { x, y, slope, size, kind } of pieces()) {
                ctx.transform(size, slope * size, 0, size, x, y); // the blades stand upright on a slope, too
                ctx.drawImage(made.ridges, kind * across, lane * down, across, down, -wide / 2, -TALL, wide, high);
                ctx.setTransform(own);
            }
        },
        /** s: size as for the drawn trees; nth: as for small(). */
        plant(ctx, x, y, s, lane, nth) {
            const kinds = made.plants[lane], side = Math.min(PLANT, s * 2.6);
            ctx.drawImage(dealt(kinds, nth), x - side / 2, y - side + 3, side, side);
        },
        /** What grows on the slope; on burnt ground nothing does. nth: any whole number, neighbours have another one. */
        small(ctx, x, y, side, nth) { if (made.small.length) ctx.drawImage(dealt(made.small, nth), x - side / 2, y - side, side, side); },
        rock(ctx, x, y, lane) { const side = lane ? ROCK * 0.88 : ROCK; ctx.drawImage(made.rocks[lane], x - side / 2, y - side + side * 0.2, side, side); },
        number(ctx, x, y, size) { const side = (DISC * 2 + 8) * size; ctx.drawImage(made.disc, x - DISC * size, y - (DISC + 4) * size, side, side); },
        coin(ctx, x, y, size, turn) { ctx.drawImage(made.coin, x - 9 * size * turn, y - 9 * size, 18 * size * turn, 18 * size); },
        board(ctx, x, y, chosen) { ctx.drawImage(made.boards[chosen ? 1 : 0], x - 3, y - 3, 88, 40); },
        flag(ctx, kind, x, y, wide, flutter) { ctx.save(); ctx.translate(x, y); ctx.transform(1, flutter / wide, 0, 1, 0, 0); ctx.drawImage(made.flags[kind], -2 * (wide / 56), 0, 62 * (wide / 56), 40 * (wide / 56)); ctx.restore(); },
        post(ctx, x, y, height, width) {
            ctx.lineCap = 'round';
            for (const [colour, broad] of [[WOOD, width + 2], ['#b87b45', width]]) {
                ctx.strokeStyle = colour;
                ctx.lineWidth = broad;
                ctx.beginPath();
                ctx.moveTo(x, y + 2);
                ctx.lineTo(x, y - height);
                ctx.stroke();
            }
        },
    };
}

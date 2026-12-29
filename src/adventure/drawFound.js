// Draws the found piece of the map, with its ember light, over the finished level (found.js says when what happens): plainly flat, in front of the place.
import { EMBER_MAP } from '../data/emberMap.js';
import { bow, foundAt, joyAt, outlineOf } from './found.js';
import { drawFunkel } from './funkel.js';

const ROOM = 12; // px round the sheet for the shadows of its pieces
const NIGHT = '#26365e', GOLD = '#f2d58c';
const OUTSIDE = 40; // px: from so far outside the window Funkel comes when the shrine is not in sight

function shine(ctx, x, y, reach, light) {
    const glow = ctx.createRadialGradient(x, y, 0, x, y, reach);
    glow.addColorStop(0, `rgb(255 240 178 / ${light})`);
    glow.addColorStop(0.4, `rgb(252 222 140 / ${light * 0.4})`);
    glow.addColorStop(1, 'rgb(252 222 140 / 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - reach, y - reach, reach * 2, reach * 2);
}

function edge(ctx, id, wide, high) {
    ctx.beginPath();
    for (const [x, y] of outlineOf(id)) ctx.lineTo(x * wide, y * high);
    ctx.closePath();
}

function piece(ctx, image, id, wide, high) {
    ctx.save();
    ctx.shadowColor = 'rgb(12 16 34 / 0.55)';
    ctx.shadowBlur = 8 * ctx.getTransform().a;
    ctx.shadowOffsetY = 3 * ctx.getTransform().a;
    edge(ctx, id, wide, high);
    ctx.fillStyle = NIGHT;
    ctx.fill();
    ctx.restore();
    ctx.save();
    edge(ctx, id, wide, high);
    ctx.clip();
    if (image) ctx.drawImage(image, 0, 0, wide, high);
    else { const [x, y] = EMBER_MAP.pieces[id].light; shine(ctx, x * wide, y * high, high * 0.09, 1); }
    ctx.strokeStyle = 'rgb(206 200 186 / 0.48)'; // where paper is torn it is pale
    ctx.lineWidth = 2;
    edge(ctx, id, wide, high);
    ctx.stroke();
    ctx.restore();
}

// The sheet as it was before, and the new piece alone, each put together once for its size.
function sheets({ image, have, fresh, place }, ratio) {
    const { high } = place, wide = high * EMBER_MAP.shape;
    const sheet = (draw) => {
        const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d');
        canvas.width = Math.ceil((wide + 2 * ROOM) * ratio);
        canvas.height = Math.ceil((high + 2 * ROOM) * ratio);
        ctx.setTransform(ratio, 0, 0, ratio, ROOM * ratio, ROOM * ratio);
        draw(ctx);
        return canvas;
    };
    return {
        before: sheet((ctx) => {
            for (const id of Object.keys(EMBER_MAP.pieces)) { // what is still missing is seen as a place that waits
                edge(ctx, id, wide, high);
                ctx.fillStyle = 'rgb(22 30 56 / 0.26)';
                ctx.fill();
                ctx.setLineDash([4, 5]);
                ctx.lineWidth = 1.2;
                ctx.strokeStyle = 'rgb(244 226 180 / 0.62)';
                ctx.stroke();
            }
            ctx.setLineDash([]);
            for (const id of have) piece(ctx, image, id, wide, high);
        }),
        fresh: sheet((ctx) => piece(ctx, image, fresh, wide, high)),
    };
}

/**
 * found: { seconds: since the last act, image: the sheet's picture or null, have: ids of the pieces found before, fresh: id of the new one or null
 * for an outing, place: { x, y, high } px, the middle of the map and its height, or null where there is no room }.
 * size: { width, height, ratio } of the picture in CSS px, in which the context counts; seat: { x, y, unit }, Funkel's place on the shrine, and px a tile is wide there.
 */
export function drawFound(ctx, { width, height, ratio }, found, seat) {
    const least = seat.unit * 0.2;
    if (!found.fresh || !found.place) {
        const { hop, turn } = joyAt(found.seconds);
        return spark(ctx, seat.x, seat.y - hop * seat.unit * 0.35, least, turn);
    }
    const { place, fresh } = found, { high } = place, wide = high * EMBER_MAP.shape, left = place.x - wide / 2, top = place.y - high / 2;
    const now = foundAt(found.seconds), [lightX, lightY] = EMBER_MAP.pieces[fresh].light, goal = { x: left + lightX * wide, y: top + lightY * high };
    found.sheets ??= sheets(found, ratio);
    const put = (sheet) => ctx.drawImage(sheet, -ROOM, -ROOM, wide + 2 * ROOM, high + 2 * ROOM);

    ctx.save();
    ctx.globalAlpha = now.sheet;
    const grown = 0.86 + 0.14 * now.sheet;
    ctx.translate(place.x - (wide / 2) * grown, place.y - (high / 2) * grown);
    ctx.scale(grown, grown);
    put(found.sheets.before);
    ctx.restore();

    const from = { x: Math.max(-OUTSIDE, Math.min(width + OUTSIDE, seat.x)), y: Math.max(-OUTSIDE, Math.min(height + OUTSIDE, seat.y)) };
    const at = bow(from, goal, now.way, high * 0.22), size = 0.2 + 0.8 * now.way;
    if (now.way > 0) { // it turns round its light, which Funkel holds
        ctx.save();
        ctx.translate(at.x, at.y);
        ctx.rotate((1 - now.way) * -1.1);
        ctx.scale(size, size);
        ctx.translate(-lightX * wide, -lightY * high);
        put(found.sheets.fresh);
        ctx.restore();
    }
    if (now.lit > 0) {
        shine(ctx, goal.x, goal.y, high * 0.17, 0.75 * Math.min(1, now.lit * 5));
        if (now.lit < 1) {
            ctx.strokeStyle = GOLD;
            ctx.globalAlpha = 1 - now.lit;
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.arc(goal.x, goal.y, high * (0.05 + 0.4 * now.lit), 0, Math.PI * 2);
            ctx.stroke();
            ctx.globalAlpha = 1;
        }
    }
    const large = Math.max(least, high * 0.075), r = least + (large - least) * now.way;
    const corner = { x: left + wide - large * 1.3, y: top + large * 0.3 }, sits = now.seat > 0 ? bow(at, corner, now.seat, high * 0.12) : at;
    spark(ctx, sits.x, sits.y - now.hop * r * 1.2, r, now.turn);
}

function spark(ctx, x, y, r, turn) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(turn);
    drawFunkel(ctx, 0, 0, r);
    ctx.restore();
}

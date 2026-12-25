// The wooden signs of the caverns as things of the main cavern: they hang on ropes from the edges of the rock or stand on a ledge, in the light that falls there, and throw
// their shadow on the rock behind them. Here is where one hangs and how large it is (pure), and its picture. Where: data/hollowSigns.js.
import { HOLLOW } from '../../data/hollow.js';
import { HOLLOW_SIGNS } from '../../data/hollowSigns.js';
import { placeOf } from '../../kit/net.js';

// everything here in heights of its letters
const BOARD = 1.9, ROPE = 0.75, POST = 1.05, SIDES = 1.15, LEAST = 4.6; // height of the board, how far below the edge it hangs, how high it stands, wood beside the writing, the narrowest one
const AIR = 0.7; // round the whole sign: its shadow needs room
const BEFORE = 7; // units it hangs before the rock

/** How large the sign of a cavern is: wide: of its writing, in heights of its letters -> { board: width of the board, wide, high: of the whole picture }, in the same measure */
export function signSize(id, wide) {
    const board = Math.max(LEAST, wide + 2 * SIDES), { stands } = HOLLOW_SIGNS[id];
    return { board, wide: board + 2 * AIR, high: BOARD + (stands ? POST : ROPE) + 2 * AIR };
}

/** The way its wall faces, radians: its right end lies farther back. */
export const turnOf = (id) => (HOLLOW_SIGNS[id].turn * Math.PI) / 180;
/** What the painting shows where a spot of the sign is (shares of the picture): so many units aside of where it is fastened and above it, in its own slant. */
function seenAt(id, aside, up) {
    const { at: [u, v] } = HOLLOW_SIGNS[id], { unit: [wide, high], away } = HOLLOW, shrinks = away / (away + aside * Math.sin(turnOf(id)));
    return [0.5 + ((u - 0.5) * wide + aside * Math.cos(turnOf(id))) * (shrinks / wide), 0.5 - ((0.5 - v) * high + up) * (shrinks / high)];
}
/** Where its board begins and ends, above where it is fastened, in heights of its letters. */
const upOf = (id) => (HOLLOW_SIGNS[id].stands ? [POST, POST + BOARD] : [-ROPE - BOARD, -ROPE]);

/** The part of the painting its board covers, shares of the picture: [left, top, right, bottom]. letters: their height, units. */
export function signBox(id, size, letters) {
    const corners = [-0.5, 0.5].flatMap((side) => upOf(id).map((up) => seenAt(id, side * size.board * letters, up * letters))), [across, down] = [0, 1].map((i) => corners.map((corner) => corner[i]));
    return [Math.min(...across), Math.min(...down), Math.max(...across), Math.max(...down)];
}

/** Where its picture stands in the room, in the slant of its wall and before all the rock behind it. relief: { columns, rows, far } of kit/net.js -> { at, width, height, turn } for stage.sheet */
export function signSpot({ columns, rows, far }, id, size, letters) {
    const { at: [u, v], stands } = HOLLOW_SIGNS[id], [left, top, right, bottom] = signBox(id, size, letters), { unit: [wide], away } = HOLLOW, turn = turnOf(id);
    const faces = (share) => Math.cos(turn) - (((share - 0.5) * wide) / away) * Math.sin(turn); // how much its plane faces who looks at this spot
    const cells = (from, to, count) => [Math.max(0, Math.floor(from * count)), Math.min(count, Math.ceil(to * count))], [c0, c1] = cells(left, right, columns), [r0, r1] = cells(Math.min(top, v), Math.max(bottom, v), rows);
    let near = Infinity;
    for (let row = r0; row <= r1; row++) for (let column = c0; column <= c1; column++) near = Math.min(near, ((far[row * (columns + 1) + column] - BEFORE) * faces(column / columns)) / faces(u));
    const share = near / away, [x, y, z] = placeOf(HOLLOW, u, v, near), down = AIR + (stands ? 0 : ROPE + BOARD); // as large as it is meant in the plane z = 0, however far away it hangs
    return { at: [x, y - down * letters * share, z], width: size.wide * letters * share, height: size.high * letters * share, turn };
}

// ---------- the picture ----------

const DEEP = 34; // px a letter is high in it
const NAILS = 0.16; // of the board's width from either end
const GAP = 0.55, STAR = 1.05; // between the word and what it costs, and room for the star
const FONT = `700 ${DEEP}px Georgia, 'Noto Serif', 'Droid Serif', serif`;
const canvasOf = (width, height) => Object.assign(document.createElement('canvas'), { width: Math.ceil(width), height: Math.ceil(height) });
let measuring = null;
/** How wide its writing is, in heights of its letters. cost: stars it costs, or 0 */
export function writingWide(text, cost = 0) {
    measuring ??= canvasOf(1, 1).getContext('2d');
    measuring.font = FONT;
    return (measuring.measureText(text).width + (cost ? measuring.measureText(String(cost)).width : 0)) / DEEP + (cost ? GAP + STAR : 0);
}

function star(ctx, x, y, r) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) { const a = (i / 5) * Math.PI - Math.PI / 2, far = i % 2 ? r * 0.48 : r; ctx.lineTo(x + Math.cos(a) * far, y + Math.sin(a) * far); }
    ctx.closePath();
    ctx.fillStyle = '#f0b93a';
    ctx.strokeStyle = '#6b4218';
    ctx.lineWidth = r * 0.2;
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.fill();
}

function rope(ctx, x, from, to) {
    for (const [wide, colour, aside] of [[7, '#4a3322', 0], [4, '#a98a5c', 0], [1.6, '#d6bd8c', -0.8]]) {
        ctx.strokeStyle = colour;
        ctx.lineWidth = wide;
        ctx.beginPath();
        ctx.moveTo(x + aside, from);
        ctx.lineTo(x + aside, to);
        ctx.stroke();
    }
}
/** A peg in the rock, or a nail in the board. */
function knob(ctx, x, y, r, colour, shine) {
    ctx.fillStyle = colour;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 2 * Math.PI); ctx.fill();
    ctx.fillStyle = shine;
    ctx.beginPath(); ctx.arc(x - r * 0.3, y - r * 0.35, r * 0.4, 0, 2 * Math.PI); ctx.fill();
}

/**
 * wood: the painted board, or null: then it is drawn. size: signSize() of it. -> { sign, shadow }: two canvases of the same size
 */
export function signPicture(id, text, { cost = 0, wood = null, size }) {
    const { stands, lean } = HOLLOW_SIGNS[id], sign = canvasOf(size.wide * DEEP, size.high * DEEP), ctx = sign.getContext('2d'), air = AIR * DEEP;
    const wide = size.board * DEEP, high = BOARD * DEEP, top = air + (stands ? 0 : ROPE * DEEP), left = air, tilt = (lean * Math.PI) / 180, middle = [left + wide / 2, top + high / 2];
    const nails = [NAILS, 1 - NAILS].map((share) => left + share * wide), sinks = (x) => Math.tan(tilt) * (x - middle[0]); // the board hangs crooked: one end is lower
    for (const x of nails) {
        if (stands) {
            const w = 0.36 * DEEP;
            ctx.fillStyle = '#3f2917';
            ctx.fillRect(x - w / 2 - 1.5, top + high / 2, w + 3, sign.height - air - top - high / 2);
            const tone = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
            for (const [at, colour] of [[0, '#b58a57'], [0.5, '#966a3d'], [1, '#65431f']]) tone.addColorStop(at, colour);
            ctx.fillStyle = tone;
            ctx.fillRect(x - w / 2, top + high / 2, w, sign.height - air - top - high / 2);
        } else {
            rope(ctx, x, air, top + 0.36 * DEEP + sinks(x));
            knob(ctx, x, air + 1, 0.16 * DEEP, '#4a3019', '#9a7346');
        }
    }
    ctx.save();
    ctx.translate(...middle);
    ctx.rotate(tilt);
    if (wood) { // its two ends keep their shape, the middle is as long as the word; the painted nails between them are left out
        const [w, h] = [wood.width, wood.height], end = w * 0.11, to = (end / h) * high;
        for (const [from, part, x, long] of [[0, end, 0, to], [w * 0.2, w * 0.6, to, wide - 2 * to], [w - end, end, wide - to, to]]) ctx.drawImage(wood, from, 0, part, h, x - wide / 2, -high / 2, long + 0.5, high);
    } else {
        ctx.fillStyle = '#c1935a';
        ctx.strokeStyle = '#4a2f18';
        ctx.lineWidth = 3;
        ctx.fillRect(-wide / 2, -high / 2, wide, high);
        ctx.strokeRect(-wide / 2, -high / 2, wide, high);
    }
    // the edge of the rock above throws its shade on the upper part of what hangs below it
    const shade = ctx.createLinearGradient(0, -high / 2, 0, high / 2);
    for (const [at, much] of stands ? [[0, 0], [0.7, 0], [1, 0.2]] : [[0, 0.3], [0.45, 0.04], [0.8, 0], [1, 0.16]]) shade.addColorStop(at, `rgba(38,24,20,${much})`);
    ctx.globalCompositeOperation = 'source-atop';
    ctx.fillStyle = shade;
    ctx.fillRect(-wide / 2, -high / 2, wide, high);
    ctx.globalCompositeOperation = 'source-over';
    ctx.font = FONT;
    ctx.textBaseline = 'alphabetic';
    const word = ctx.measureText(text).width, all = writingWide(text, cost) * DEEP, x = -all / 2, y = 0.36 * DEEP;
    for (const [aside, colour] of [[1.6, 'rgba(255,232,190,0.55)'], [0, '#38230f']]) { ctx.fillStyle = colour; ctx.fillText(text, x, y + aside); } // burnt into the wood: light on its lower edge
    if (cost) {
        ctx.fillText(String(cost), x + word + GAP * DEEP, y);
        star(ctx, x + all - 0.42 * DEEP, 0, 0.42 * DEEP);
    }
    if (!stands) for (const nail of nails) knob(ctx, nail - middle[0], -high / 2 + 0.36 * DEEP, 0.12 * DEEP, '#3a2415', '#8d6a43');
    ctx.restore();

    const shadow = canvasOf(sign.width, sign.height), under = shadow.getContext('2d'); // of its exact outline, soft
    under.shadowColor = 'rgba(20,14,20,0.62)';
    under.shadowBlur = 0.32 * DEEP;
    under.shadowOffsetX = sign.width; // the sign itself is drawn outside, only its shadow is in the picture
    under.drawImage(sign, -sign.width, 0);
    return { sign, shadow };
}

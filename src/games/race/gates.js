// The gates over the way, one arch for each answer (two to five share the way's width), and the boards with the answers.
// The boards hang over their gate like kites on strings (scene.js), so they can be read from the moment the question is asked.
import { fittingSize } from '../../letters.js';
import { picture, sheet } from './art.js';
import { boardOver } from '../builder/art.js';
import { boardLines } from './rules.js';
import { HALF, laneX } from './track.js';
import { LANE_COLORS } from '../../data/raceLands.js';

const TAU = Math.PI * 2;
let plank = null; // the painted board of the kit; until it is there, and without it, a board drawn of wood
picture('kit/board').then((image) => { plank = image; });
export const ARCH = 6.1;            // metres from the ground to the top of the tallest arch
/** Metres from the ground to the top of an arch where `count` of them share the way: narrow arches are lower, so they keep their shape. */
export const archTall = (count) => (count >= 5 ? 4.6 : count === 4 ? 5.3 : ARCH);
export const GATE_WIDE = HALF * 2 + 1.6; // metres the picture of the gates covers
export const GATE_TALL = 7.5;
const LINE = '#4a2f2a';
const FONT = 'system-ui, sans-serif';

function garland(ctx, from, to, sag, leaf, colors) {
    const at = (t) => [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t + sag * 4 * t * (1 - t)];
    for (let i = 0; i <= 14; i++) {
        const [x, y] = at(i / 14);
        ctx.fillStyle = i % 2 ? leaf[0] : leaf[1];
        ctx.beginPath();
        ctx.ellipse(x, y, 0.2, 0.12, i, 0, TAU);
        ctx.fill();
    }
    for (let i = 1; i < 14; i += 3) {
        const [x, y] = at(i / 14);
        for (let k = 0; k < 5; k++) { ctx.fillStyle = colors[0]; ctx.beginPath(); ctx.arc(x + Math.cos((k / 5) * TAU) * 0.12, y + Math.sin((k / 5) * TAU) * 0.12, 0.1, 0, TAU); ctx.fill(); }
        ctx.fillStyle = '#fff3b8';
        ctx.beginPath();
        ctx.arc(x, y, 0.08, 0, TAU);
        ctx.fill();
    }
}

/** The arches of a gate side by side: [near, middle, far] pictures. count: how many arches, 2 to 5; 0 is the wide garland at the end of the way. */
export function prepareGate(land, pixelsWide, count) {
    const finish = !count, lane = finish ? 0 : (2 * HALF) / count, tall = finish ? ARCH : archTall(count);
    const make = (wide, veil) => {
        const px = wide / GATE_WIDE, canvas = sheet(wide, GATE_TALL * px), ctx = canvas.getContext('2d');
        ctx.scale(px, px);
        ctx.translate(GATE_WIDE / 2, GATE_TALL);
        ctx.lineCap = ctx.lineJoin = 'round';
        const leaf = land.sky[2] === '#fdf3ee' ? ['#8fc6e6', '#d9effb'] : ['#5f9d4a', '#8cc766'];
        const post = (x) => {
            ctx.fillStyle = 'rgb(40 30 50 / 0.2)'; // it stands on the way: a soft shadow at its foot
            ctx.beginPath();
            ctx.ellipse(x + 0.12, -0.17, 0.62, 0.15, 0, 0, TAU);
            ctx.fill();
            for (const [w, c] of [[0.52, LINE], [0.34, '#b98655'], [0.1, '#dcae7b']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x + (w < 0.2 ? 0.06 : 0), -0.1); ctx.lineTo(x + (w < 0.2 ? 0.06 : 0), -tall + 1.9); ctx.stroke(); }
        };
        if (finish) {
            post(-HALF - 0.3); post(HALF + 0.3);
            for (const x of [-HALF - 0.3, HALF + 0.3]) { ctx.strokeStyle = LINE; ctx.lineWidth = 0.5; ctx.beginPath(); ctx.moveTo(x, -ARCH + 1.6); ctx.lineTo(x, -ARCH - 0.2); ctx.stroke(); ctx.strokeStyle = '#b98655'; ctx.lineWidth = 0.32; ctx.stroke(); }
            const cloth = () => { ctx.beginPath(); ctx.moveTo(-HALF, -ARCH - 0.5); ctx.quadraticCurveTo(0, -ARCH + 0.5, HALF, -ARCH - 0.5); ctx.lineTo(HALF, -ARCH + 1.3); ctx.quadraticCurveTo(0, -ARCH + 2.3, -HALF, -ARCH + 1.3); ctx.closePath(); };
            cloth();
            ctx.fillStyle = '#fff6df';
            ctx.fill();
            ctx.save();
            ctx.clip();
            ctx.fillStyle = '#e4696b';
            for (let i = 0; i < 24; i++) for (const row of [0, 1]) if ((i + row) % 2) ctx.fillRect(-HALF + i * 0.5, -ARCH - 0.6 + (row ? 2.35 : 0) + 0.25 * Math.sin((i / 23) * Math.PI) * 3, 0.5, 0.42);
            ctx.restore();
            cloth();
            ctx.strokeStyle = LINE;
            ctx.lineWidth = 0.14;
            ctx.stroke();
            ctx.fillStyle = LINE;
            ctx.font = `900 1.45px ${FONT}`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('ZIEL', 0, -ARCH + 0.98);
        } else {
            for (let i = 0; i < count; i++) {
                const x = laneX(i, count), r = lane / 2 - 0.16, [color, light, dark] = LANE_COLORS[i];
                const arch = (w, c, off = 0) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x - r, -tall + 2.1); ctx.bezierCurveTo(x - r, -tall + off - 0.35, x + r, -tall + off - 0.35, x + r, -tall + 2.1); ctx.stroke(); };
                arch(0.78, dark);
                arch(0.56, color);
                arch(0.14, light, -0.16);
                for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + s * r, -tall + 2.1); ctx.lineTo(x + s * (r - 0.5), -tall + 2.9); ctx.lineTo(x + s * (r - 0.06), -tall + 2.7); ctx.closePath(); ctx.fillStyle = light; ctx.fill(); ctx.strokeStyle = dark; ctx.lineWidth = 0.08; ctx.stroke(); }
            }
            for (let i = 0; i <= count; i++) {
                const x = -HALF + i * lane;
                post(x);
                garland(ctx, [x, -0.3], [x, -tall + 2.2], 0, leaf, LANE_COLORS[Math.min(count - 1, i)]);
            }
        }
        if (veil) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'source-atop'; ctx.globalAlpha = veil; ctx.fillStyle = land.haze; ctx.fillRect(0, 0, canvas.width, canvas.height); }
        return canvas;
    };
    return [make(pixelsWide, 0), make(Math.max(96, pixelsWide * 0.32), 0.16), make(72, 0.4)];
}

const LIGHTER = 18, LEAST = 12; // px: smaller letters are less bold, for the heaviest are too wide for long words
const fontOf = (size) => `${size < LIGHTER ? 700 : 800} ${size}px ${FONT}`;
let probe = null;

function sizeOf(lines, most, room) {
    probe ??= sheet(1, 1).getContext('2d');
    const fitting = (weight, largest, least) => fittingSize(probe, (size) => `${weight} ${size}px ${FONT}`, lines, { most: largest, least, room, step: 0.5 });
    const bold = fitting(800, most, LEAST);
    return bold >= LIGHTER ? bold : fitting(700, LIGHTER - 0.5, LEAST);
}

/** Draws the boards of a gate, one for each answer. wide, tall: css px of one board. -> [{ canvas, wide, tall }] */
export function prepareBoards(gate, wide, tall, ratio) {
    const lines = gate.choices.map(boardLines), PAD = 5;
    // the same size of letters on all of them, so none looks special
    const size = sizeOf(lines.flat(), lines.some((each) => each.length > 1) ? 19 : 30, wide - 13);
    return gate.choices.map((text, lane) => {
        const canvas = sheet((wide + 2 * PAD) * ratio, (tall + 2 * PAD + 6) * ratio), ctx = canvas.getContext('2d');
        ctx.scale(ratio, ratio);
        ctx.translate(PAD, PAD);
        ctx.lineJoin = 'round';
        const shape = () => { ctx.beginPath(); ctx.moveTo(9, 0); ctx.quadraticCurveTo(wide / 2, -4, wide - 9, 0); ctx.quadraticCurveTo(wide, 0, wide, 9); ctx.lineTo(wide - 2, tall - 9); ctx.quadraticCurveTo(wide - 3, tall, wide - 12, tall); ctx.quadraticCurveTo(wide / 2, tall + 5, 12, tall); ctx.quadraticCurveTo(3, tall, 2, tall - 9); ctx.lineTo(0, 9); ctx.quadraticCurveTo(0, 0, 9, 0); ctx.closePath(); };
        ctx.save();
        ctx.translate(0, 3);
        shape();
        ctx.fillStyle = 'rgb(40 30 50 / 0.28)';
        ctx.fill();
        ctx.restore();
        if (plank) boardOver(ctx, plank, 60, 13, [0, 0, wide, tall]); // all the same plank: where it hangs says which gate it is
        else {
            shape();
            const wood = ctx.createLinearGradient(0, 0, 0, tall); // lit from above
            wood.addColorStop(0, '#e3b278');
            wood.addColorStop(1, '#c98d50');
            ctx.fillStyle = wood;
            ctx.fill();
            ctx.strokeStyle = '#8f5c30';
            ctx.lineWidth = 1.7;
            ctx.stroke();
        }
        ctx.fillStyle = '#33211f';
        ctx.font = fontOf(size);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const rows = lines[lane], step = size * 1.08;
        rows.forEach((line, i) => ctx.fillText(line, wide / 2, tall / 2 + (i - (rows.length - 1) / 2) * step));
        return { canvas, wide: wide + 2 * PAD, tall: tall + 2 * PAD + 6, size };
    });
}

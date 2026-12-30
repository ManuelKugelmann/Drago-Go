// The gates over the way, one arch for each answer (two to five share the way's width), and the boards with the answers.
// The boards hang over their gate like kites on strings (scene.js), so they can be read from the moment the question is asked.
import { fittingSize } from '../../letters.js';
import { arriving, sheet } from './art.js';
import { boardOver } from '../builder/art.js';
import { boardLines } from './rules.js';
import { SMALLEST } from '../fit.js';
import { grouped } from '../../tasks/question.js';
import { HALF, laneX } from './track.js';
import { banner, trunk, withy } from './withy.js';
import { LANE_COLORS } from '../../data/raceLands.js';

let plank = null; // the painted board of the kit; until it is there, and without it, a board drawn of wood
arriving('kit/board').then((image) => { plank = image; }); // asked once for all flights: no time limit, or a slow first visit would keep drawn boards for good
export const ARCH = 6.1;            // metres from the ground to the top of the tallest arch
/** Metres from the ground to the top of an arch where `count` of them share the way: narrow arches are lower, so they keep their shape. */
export const archTall = (count) => (count >= 5 ? 4.6 : count === 4 ? 5.3 : ARCH);
export const GATE_WIDE = HALF * 2 + 1.6; // metres the picture of the gates covers
export const GATE_TALL = 7.5;
const LINE = '#4a2f2a';
const FONT = 'system-ui, sans-serif';

/** The arches of a gate side by side: [near, middle, far] pictures. count: how many arches, 2 to 5; 0 is the wide garland at the end of the way. */
export function prepareGate(land, pixelsWide, count) {
    const finish = !count, lane = finish ? 0 : (2 * HALF) / count, tall = finish ? ARCH : archTall(count);
    const make = (wide, veil) => {
        const px = wide / GATE_WIDE, canvas = sheet(wide, GATE_TALL * px), ctx = canvas.getContext('2d');
        ctx.scale(px, px);
        ctx.translate(GATE_WIDE / 2, GATE_TALL);
        ctx.lineCap = ctx.lineJoin = 'round';
        const leaf = land.sky[2] === '#fdf3ee' ? ['#4f776e', '#e6f1f5'] : ['#4c7a40', '#94b865']; // in the snow the ivy is frosted
        if (finish) {
            for (const x of [-HALF - 0.3, HALF + 0.3]) trunk(ctx, x, ARCH + 0.4, leaf);
            banner(ctx, HALF, ARCH - 0.5, 1.9, LANE_COLORS[0]);
            ctx.fillStyle = LINE;
            ctx.font = `900 1.2px ${FONT}`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('ZIEL', 0, -ARCH + 1.08);
        } else {
            for (let i = 0; i <= count; i++) trunk(ctx, -HALF + i * lane, tall - 1.7, leaf);
            for (let i = 0; i < count; i++) withy(ctx, laneX(i, count), lane / 2 - 0.05, tall - 1.95, tall, LANE_COLORS[i]);
        }
        if (veil) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'source-atop'; ctx.globalAlpha = veil; ctx.fillStyle = land.haze; ctx.fillRect(0, 0, canvas.width, canvas.height); }
        return canvas;
    };
    return [make(pixelsWide, 0), make(Math.max(96, pixelsWide * 0.32), 0.16), make(72, 0.4)];
}

// px: smaller letters are less bold, for the heaviest are too wide for long words. LEAST is only met in a very narrow window, where a
// long word ("understanded") would else run over its board: rather small than over the edge
const LIGHTER = 18, LEAST = 9;
const fontOf = (size) => `${size < LIGHTER ? 700 : 800} ${size}px ${FONT}`;
let probe = null;

function sizeOf(lines, most, room) {
    probe ??= sheet(1, 1).getContext('2d');
    const fitting = (weight, largest, least) => fittingSize(probe, (size) => `${weight} ${size}px ${FONT}`, lines, { most: largest, least, room, step: 0.5 });
    const bold = fitting(800, most, LEAST);
    return bold >= LIGHTER ? bold : fitting(700, LIGHTER - 0.5, LEAST);
}

const RIM = 18; // px of a board's width that stay free of letters: the plank's rim
// The lines of a gate's boards, one list for each answer, and the size of their letters: the same on all of them, so none looks special.
function written(gate, wide) {
    const lines = gate.choices.map((text) => { const shown = grouped(gate, text); return boardLines(shown) ?? [shown]; }); // a number from a thousand on with its gap, which takes one letter more
    return { lines, size: sizeOf(lines.flat(), lines.some((each) => each.length > 1) ? 19 : 30, wide - RIM) };
}

/** Whether the answers of a gate can be read on boards `wide` px wide: no letters smaller than a child reads (rules.js draws another question otherwise). */
export const readable = (gate, wide) => written(gate, wide).size >= SMALLEST;

/** Draws the boards of a gate, one for each answer. wide, tall: css px of one board. -> [{ canvas, wide, tall }] */
export function prepareBoards(gate, wide, tall, ratio) {
    const { lines, size } = written(gate, wide), PAD = 5;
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

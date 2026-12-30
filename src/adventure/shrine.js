// The shrine the ember crystals are laid into, drawn in code: its seats on the front of a painted one, the whole of it where no picture has loaded,
// and the well of embers it is on the summit (`well` of a place, src/data/islands.js): the mountain's mouth, which fills with every solved task (rules.js, wellLevel).
import { FIRE } from './farewell.js';
import { ellipse } from './look.js';
import { EMBER, INK, STONE, STONE_DARK, STONE_LIT, box, shadow } from './shapes.js';

/**
 * The places for the crystals on the front of the shrine, the ones already laid in shining. y: height on the tile.
 * size: of their usual size; rim: the line round an empty one (in masonry a dark ring would look like a button to press).
 */
export function sockets(ctx, px, py, T, placed, wanted, y, size = 1, rim = INK) {
    const apart = Math.min(0.19, 0.62 / Math.max(1, wanted - 1)), S = T * size;
    for (let n = 0; n < wanted; n++) {
        const x = px + T * (0.5 + (n - (wanted - 1) / 2) * apart);
        const at = py + T * y;
        ellipse(ctx, x, at, S * 0.088, S * 0.088, n >= placed ? rim : INK);
        if (n >= placed) {
            ellipse(ctx, x, at, S * 0.068, S * 0.068, '#6f6a60');
            ellipse(ctx, x, at + S * 0.022, S * 0.052, S * 0.044, STONE_DARK); // the light falls on its lower half
            continue;
        }
        ellipse(ctx, x, at, S * 0.07, S * 0.07, EMBER.rim);
        ellipse(ctx, x - S * 0.008, at - S * 0.012, S * 0.052, S * 0.05, EMBER.glow);
        ellipse(ctx, x - S * 0.025, at - S * 0.03, S * 0.022, S * 0.022, EMBER.heart);
    }
}

/** A shrine without its picture. */
export function drawShrine(ctx, px, py, T, { placed, wanted }) {
    shadow(ctx, px, py, T, 0.46);
    box(ctx, px + T * 0.04, py + T * 0.62, T * 0.92, T * 0.24, T * 0.05, STONE_DARK);
    box(ctx, px + T * 0.1, py + T * 0.2, T * 0.8, T * 0.5, T * 0.1, STONE);
    box(ctx, px + T * 0.16, py + T * 0.24, T * 0.68, T * 0.12, T * 0.05, STONE_LIT);
    sockets(ctx, px, py, T, placed, wanted, 0.5);
}

// shares of the tile. mouth: its middle lies where the great fire stands at the end, [half its width, half its height]; hollow: the dark inside its rim;
// low: so far under the rim the first embers lie, and so much of the hollow they fill; seats: height of the crystals on its wall, their size, the rim of an empty one
const WELL = { mouth: [0.41, 0.115], hollow: [0.33, 0.08], low: 0.05, least: 0.4, wall: [0.09, 0.86], seats: [0.66, 0.7, '#7d7a70'], dark: '#33221f', joint: 'rgb(74 58 42 / 0.35)' };
const COURSES = [[0.56, [0.3, 0.52, 0.74]], [0.76, [0.2, 0.42, 0.63, 0.83]]]; // the joints of its masonry: [height of a course's lower edge, where its stones end]

/** The well of embers, as high and wide as the shrine. full: 0 empty .. 1 to the rim. */
export function drawWell(ctx, px, py, T, { placed, wanted, full }) {
    const x = px + T / 2, y = py + T * FIRE.foot, [wide, high] = WELL.mouth, [left, foot] = WELL.wall;
    shadow(ctx, px, py, T, 0.5);
    box(ctx, px + T * left, y, T * (1 - 2 * left), py + T * foot - y, T * 0.07, STONE);
    box(ctx, px + T * (left - 0.03), py + T * (foot - 0.1), T * (1 - 2 * left + 0.06), T * 0.1, T * 0.04, STONE_DARK);
    ctx.strokeStyle = WELL.joint;
    ctx.lineWidth = Math.max(1, T * 0.012);
    ctx.beginPath();
    let above = FIRE.foot + high;
    for (const [under, ends] of COURSES) {
        ctx.moveTo(px + T * left, py + T * under);
        ctx.lineTo(px + T * (1 - left), py + T * under);
        for (const end of ends) { ctx.moveTo(px + T * end, py + T * above); ctx.lineTo(px + T * end, py + T * under); }
        above = under;
    }
    ctx.stroke();
    ellipse(ctx, x, y, T * wide, T * high, STONE_DARK);
    ellipse(ctx, x, y - T * 0.012, T * wide, T * high, STONE_LIT);
    ellipse(ctx, x, y, T * WELL.hollow[0], T * WELL.hollow[1], WELL.dark);
    if (full > 0) {
        const grown = WELL.least + (1 - WELL.least) * full, lies = y + T * WELL.low * (1 - full), [rx, ry] = WELL.hollow.map((half) => T * half * grown);
        ellipse(ctx, x, lies, rx, ry, EMBER.rim);
        ellipse(ctx, x - rx * 0.06, lies - ry * 0.1, rx * 0.74, ry * 0.7, EMBER.glow);
        if (full >= 1) ellipse(ctx, x - rx * 0.12, lies - ry * 0.18, rx * 0.4, ry * 0.36, EMBER.heart);
    }
    sockets(ctx, px, py, T, placed, wanted, ...WELL.seats);
}

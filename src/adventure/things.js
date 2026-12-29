// Draws the things on an island as they are right now: full or empty, closed or open, asleep or awake.
// Painted where a picture has loaded (thingsArt.js), drawn in code otherwise; what changes with the
// count (the gems in the shrine, the boards of the bridge) is always drawn or cut in code.
import { CATEGORIES } from '../data/dragons.js';
import { WORLD_COLORS as C } from '../data/palette.js';
import { drawStanding } from './art.js';
import { buildsOf } from './builds.js';
import { SEAT } from './farewell.js';
import { drawFunkel } from './funkel.js';
import { thingPicture } from './thingsArt.js';

const WOOD = '#a8703f';
const WOOD_DARK = '#8a5830';
const PLANK = '#c79a62';
const GOLD = '#f2c84b';
const STONE = '#a9a79c';
const STONE_LIT = '#c9c7bb';
const STONE_DARK = '#8d8b80';
const GEM = '#6fd0e8';
const BERRY = '#a3303f'; // the dark red of the painted berry, as the home draws it without a picture
const INK = '#4a3a2a';

function ellipse(ctx, x, y, rx, ry, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
}
function box(ctx, x, y, w, h, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fill();
}
function line(ctx, T, points, color = INK) {
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(1.5, T * 0.045);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(points[0], points[1]);
    for (let n = 2; n < points.length; n += 2) ctx.lineTo(points[n], points[n + 1]);
    ctx.stroke();
}
const shadow = (ctx, px, py, T, wide = 0.36) => ellipse(ctx, px + T / 2, py + T * 0.86, T * wide, T * 0.11, 'rgb(40 60 40 / 0.26)');

// The light a crystal gives: soft, without an edge.
function glow(ctx, x, y, r) {
    const light = ctx.createRadialGradient(x, y, 0, x, y, r);
    light.addColorStop(0, 'rgb(236 248 255 / 0.6)');
    light.addColorStop(0.55, 'rgb(236 248 255 / 0.2)');
    light.addColorStop(1, 'rgb(236 248 255 / 0)');
    ctx.fillStyle = light;
    ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
}

// The places for the gems on the front of the shrine, the ones already laid in shining. y: height on the tile.
function sockets(ctx, px, py, T, placed, wanted, y) {
    const apart = Math.min(0.19, 0.62 / Math.max(1, wanted - 1));
    for (let n = 0; n < wanted; n++) {
        const x = px + T * (0.5 + (n - (wanted - 1) / 2) * apart);
        ellipse(ctx, x, py + T * y, T * 0.088, T * 0.088, INK);
        if (n >= placed) {
            ellipse(ctx, x, py + T * y, T * 0.068, T * 0.068, '#6f6a60');
            ellipse(ctx, x, py + T * (y + 0.022), T * 0.052, T * 0.044, STONE_DARK); // the light falls on its lower half
            continue;
        }
        ellipse(ctx, x, py + T * y, T * 0.07, T * 0.07, '#2f9fc8');
        ellipse(ctx, x - T * 0.008, py + T * (y - 0.012), T * 0.052, T * 0.05, GEM);
        ellipse(ctx, x - T * 0.025, py + T * (y - 0.03), T * 0.022, T * 0.022, '#ffffff');
    }
}

// A ring in the colour of the kind of dragon a power spot is for.
function ring(ctx, px, py, T, needs) {
    ctx.strokeStyle = CATEGORIES[needs]?.color ?? '#ffffff';
    ctx.lineWidth = Math.max(2, T * 0.06);
    ctx.setLineDash([T * 0.12, T * 0.1]);
    ctx.beginPath();
    ctx.ellipse(px + T / 2, py + T * 0.5, T * 0.46, T * 0.44, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
}

// The stakes and ropes of a bridge, seen from above; where a board is still missing a pale one shows its place.
function posts(ctx, px, py, T, boards) {
    for (let n = boards; n < 4; n++) {
        const x = px + T * (0.075 + n * 0.225);
        box(ctx, x, py + T * 0.22, T * 0.16, T * 0.6, T * 0.04, 'rgb(74 48 28 / 0.4)');
        box(ctx, x + T * 0.022, py + T * 0.242, T * 0.116, T * 0.556, T * 0.025, 'rgb(232 196 140 / 0.42)');
    }
    for (const [color, wide] of [[INK, 0.062], ['#d9b679', 0.032]]) {
        ctx.strokeStyle = color;
        ctx.lineWidth = T * wide;
        for (const [y, sag] of [[0.18, 0.05], [0.86, -0.05]]) {
            ctx.beginPath();
            ctx.moveTo(px + T * 0.05, py + T * y);
            ctx.quadraticCurveTo(px + T * 0.5, py + T * (y + sag), px + T * 0.95, py + T * y);
            ctx.stroke();
        }
    }
    for (const x of [0.05, 0.95]) for (const y of [0.18, 0.86]) {
        ellipse(ctx, px + T * x, py + T * y, T * 0.085, T * 0.085, INK);
        ellipse(ctx, px + T * x, py + T * y, T * 0.062, T * 0.062, WOOD);
        ellipse(ctx, px + T * (x - 0.012), py + T * (y - 0.014), T * 0.036, T * 0.034, PLANK);
    }
}

// How much of the bridge lies: all four boards when done, two for each solved task before.
const boardsOf = ({ done, steps }) => (done ? 4 : steps * 2);

const DRAW = {
    bush(ctx, px, py, T, { done, cave }) {
        shadow(ctx, px, py, T);
        ellipse(ctx, px + T / 2, py + T * 0.58, T * 0.38, T * 0.3, cave ? '#3f6f6c' : C.hedge);
        ellipse(ctx, px + T * 0.45, py + T * 0.52, T * 0.28, T * 0.2, cave ? '#56908a' : C.wood);
        if (done) return;
        for (const [x, y] of [[0.3, 0.52], [0.52, 0.42], [0.68, 0.6], [0.44, 0.7]]) {
            if (cave) ellipse(ctx, px + T * x, py + T * y, T * 0.13, T * 0.13, 'rgb(150 255 235 / 0.3)'); // they glow
            ellipse(ctx, px + T * x, py + T * y, T * 0.075, T * 0.075, cave ? '#8ff0e0' : BERRY);
            ellipse(ctx, px + T * (x - 0.02), py + T * (y - 0.025), T * 0.022, T * 0.022, cave ? '#ffffff' : '#ffd5dc');
        }
    },
    chest(ctx, px, py, T, { done }) {
        shadow(ctx, px, py, T, 0.4);
        box(ctx, px + T * 0.18, py + T * 0.44, T * 0.64, T * 0.4, T * 0.06, WOOD);
        if (done) { // the lid stands open
            box(ctx, px + T * 0.18, py + T * 0.16, T * 0.64, T * 0.16, T * 0.06, WOOD_DARK);
            box(ctx, px + T * 0.23, py + T * 0.4, T * 0.54, T * 0.12, T * 0.03, '#5a3a22');
            return;
        }
        box(ctx, px + T * 0.15, py + T * 0.3, T * 0.7, T * 0.2, T * 0.08, WOOD_DARK);
        box(ctx, px + T * 0.43, py + T * 0.42, T * 0.14, T * 0.16, T * 0.03, GOLD);
    },
    gate(ctx, px, py, T, { done }) {
        box(ctx, px, py + T * 0.12, T * 0.16, T * 0.76, T * 0.05, WOOD_DARK);
        box(ctx, px + T * 0.84, py + T * 0.12, T * 0.16, T * 0.76, T * 0.05, WOOD_DARK);
        if (done) return;
        for (let n = 0; n < 4; n++) box(ctx, px + T * (0.19 + n * 0.165), py + T * 0.2, T * 0.13, T * 0.64, T * 0.04, PLANK);
        box(ctx, px + T * 0.16, py + T * 0.32, T * 0.68, T * 0.09, T * 0.03, WOOD);
        box(ctx, px + T * 0.16, py + T * 0.62, T * 0.68, T * 0.09, T * 0.03, WOOD);
        box(ctx, px + T * 0.43, py + T * 0.44, T * 0.14, T * 0.16, T * 0.03, GOLD);
    },
    bridge(ctx, px, py, T, { done, steps, turned }) {
        if (turned) { // the river runs across here: the boards lie the other way
            ctx.save();
            ctx.translate(px + T / 2, py + T / 2);
            ctx.rotate(Math.PI / 2);
            ctx.translate(-px - T / 2, -py - T / 2);
        }
        const boards = boardsOf({ done, steps });
        for (let n = 0; n < boards; n++) box(ctx, px - T * 0.04, py + T * (0.2 + n * 0.155), T * 1.08, T * 0.13, T * 0.03, n % 2 ? PLANK : WOOD);
        posts(ctx, px, py, T, boards);
        if (turned) ctx.restore();
    },
    guardian(ctx, px, py, T, { done, steps }) {
        // awake it has stepped to the side of the way and is small enough to pass
        const s = done ? 0.55 : 1, ox = px + (done ? T * 0.02 : 0), oy = py + (done ? -T * 0.1 : 0);
        const at = (x, y) => [ox + T * x * s, oy + T * y * s];
        ellipse(ctx, ...at(0.5, 0.88), T * 0.38 * s, T * 0.11 * s, 'rgb(40 60 40 / 0.26)');
        box(ctx, ...at(0.16, 0.08), T * 0.68 * s, T * 0.8 * s, T * 0.3 * s, STONE);
        ellipse(ctx, ...at(0.4, 0.26), T * 0.2 * s, T * 0.1 * s, STONE_LIT);
        ellipse(ctx, ...at(0.68, 0.74), T * 0.1 * s, T * 0.06 * s, C.hedge);
        const eye = (x, open) => {
            const [ex, ey] = at(x, 0.46);
            if (open) ellipse(ctx, ex, ey, T * 0.05 * s, T * 0.06 * s, INK);
            else line(ctx, T * s, [ex - T * 0.06 * s, ey, ex + T * 0.06 * s, ey]);
        };
        eye(0.38, done || steps > 0);
        eye(0.62, done);
        const [mx, my] = at(0.5, 0.62);
        if (done) line(ctx, T * s, [mx - T * 0.08 * s, my, mx, my + T * 0.05 * s, mx + T * 0.08 * s, my]);
        else line(ctx, T, [mx - T * 0.04, my + T * 0.02, mx + T * 0.04, my + T * 0.02]);
        if (!done && steps === 0) {
            ctx.fillStyle = INK;
            ctx.font = `bold ${Math.round(T * 0.22)}px system-ui, sans-serif`;
            ctx.fillText('z', px + T * 0.78, py + T * 0.2);
            ctx.font = `bold ${Math.round(T * 0.16)}px system-ui, sans-serif`;
            ctx.fillText('z', px + T * 0.9, py + T * 0.08);
        }
    },
    creature(ctx, px, py, T, { done }) {
        shadow(ctx, px, py, T, 0.3);
        ellipse(ctx, px + T / 2, py + T * 0.6, T * 0.3, T * 0.27, '#7fbf8f');
        ellipse(ctx, px + T * 0.44, py + T * 0.5, T * 0.16, T * 0.1, '#a3d9ad');
        ellipse(ctx, px + T * 0.56, py + T * 0.3, T * 0.1, T * 0.05, C.hedge); // a leaf on its head
        for (const x of [0.4, 0.6]) {
            ellipse(ctx, px + T * x, py + T * 0.56, T * 0.06, T * 0.07, '#ffffff');
            ellipse(ctx, px + T * x, py + T * 0.57, T * 0.03, T * 0.04, INK);
        }
        const y = py + T * 0.7;
        if (done) line(ctx, T, [px + T * 0.43, y, px + T * 0.5, y + T * 0.04, px + T * 0.57, y]);
        else ellipse(ctx, px + T * 0.5, y + T * 0.01, T * 0.035, T * 0.03, INK);
    },
    // A spot for one kind of dragon. A ring in that kind's colour marks it until it is used.
    power(ctx, px, py, T, { done, needs, ringed }) {
        const cx = px + T / 2;
        if (needs === 'ice') {
            if (done) { box(ctx, px + T * 0.04, py + T * 0.12, T * 0.92, T * 0.76, T * 0.12, '#d6f1fb'); box(ctx, px + T * 0.14, py + T * 0.2, T * 0.4, T * 0.1, T * 0.05, '#ffffff'); }
            else ellipse(ctx, cx, py + T * 0.5, T * 0.34, T * 0.22, 'rgb(255 255 255 / 0.28)');
        } else if (needs === 'water') {
            ellipse(ctx, cx, py + T * 0.5, T * 0.4, T * 0.3, 'rgb(190 240 255 / 0.45)');
            if (done) for (const [x, y] of [[0.3, 0.4], [0.55, 0.6], [0.72, 0.38]]) ellipse(ctx, px + T * x, py + T * y, T * 0.09, T * 0.06, STONE_LIT);
        } else if (needs === 'fire') {
            if (done) ellipse(ctx, cx, py + T * 0.7, T * 0.3, T * 0.1, 'rgb(150 215 240 / 0.7)');
            else { shadow(ctx, px, py, T, 0.42); box(ctx, px + T * 0.14, py + T * 0.14, T * 0.72, T * 0.72, T * 0.12, '#bfe8f7'); box(ctx, px + T * 0.22, py + T * 0.2, T * 0.2, T * 0.42, T * 0.06, '#ecfaff'); }
        } else if (needs === 'forest') {
            const leaf = (x, y, r) => ellipse(ctx, px + T * x, py + T * y, T * r, T * r * 0.8, '#3f7a47');
            if (done) { leaf(0.12, 0.6, 0.14); leaf(0.88, 0.6, 0.14); }
            else { shadow(ctx, px, py, T, 0.44); leaf(0.3, 0.55, 0.26); leaf(0.68, 0.5, 0.28); leaf(0.5, 0.36, 0.24); ellipse(ctx, px + T * 0.44, py + T * 0.34, T * 0.1, T * 0.07, '#6fae5c'); }
        } else if (needs === 'sky') { // a gap in the ground with a rim of stone; afterwards a cloud lies over it
            ellipse(ctx, cx, py + T * 0.54, T * 0.46, T * 0.34, STONE);
            ellipse(ctx, cx, py + T * 0.56, T * 0.36, T * 0.24, '#33405c');
            ellipse(ctx, cx, py + T * 0.62, T * 0.26, T * 0.13, '#5c7396');
            if (done) for (const [x, y, r] of [[0.3, 0.56, 0.2], [0.5, 0.48, 0.25], [0.7, 0.56, 0.2], [0.5, 0.62, 0.3]]) ellipse(ctx, px + T * x, py + T * y, T * r, T * r * 0.7, x === 0.5 && y > 0.6 ? '#dfe3ea' : '#f1f2f4');
        } else if (needs === 'desert') {
            if (done) ellipse(ctx, cx, py + T * 0.74, T * 0.36, T * 0.1, '#d9bd84');
            else { shadow(ctx, px, py, T, 0.46); ellipse(ctx, cx, py + T * 0.62, T * 0.44, T * 0.28, '#d9bd84'); ellipse(ctx, cx - T * 0.08, py + T * 0.52, T * 0.26, T * 0.14, '#ecd9a0'); ellipse(ctx, px + T * 0.7, py + T * 0.7, T * 0.08, T * 0.06, STONE); }
        } else {
            const at = done ? 0.82 : 0.5, size = done ? 0.6 : 1;
            shadow(ctx, px + T * (at - 0.5), py, T, 0.4 * size);
            ellipse(ctx, px + T * at, py + T * (done ? 0.66 : 0.52), T * 0.42 * size, T * 0.36 * size, STONE_DARK);
            ellipse(ctx, px + T * (at - 0.08 * size), py + T * (done ? 0.6 : 0.42), T * 0.26 * size, T * 0.18 * size, STONE_LIT);
        }
        if (!done && ringed) ring(ctx, px, py, T, needs);
    },
    secret(ctx, px, py, T, { done }) {
        shadow(ctx, px, py, T, 0.34);
        ellipse(ctx, px + T / 2, py + T * 0.8, T * 0.3, T * 0.1, STONE_DARK);
        if (done) return; // only its bed of stone is left
        ellipse(ctx, px + T / 2, py + T * 0.5, T * 0.4, T * 0.4, 'rgb(255 255 255 / 0.22)');
        const shard = (x, top, half, color) => {
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.moveTo(px + T * x, py + T * top);
            ctx.lineTo(px + T * (x + half), py + T * (top + 0.16));
            ctx.lineTo(px + T * (x + half * 0.7), py + T * 0.8);
            ctx.lineTo(px + T * (x - half * 0.7), py + T * 0.8);
            ctx.lineTo(px + T * (x - half), py + T * (top + 0.16));
            ctx.closePath();
            ctx.fill();
        };
        shard(0.32, 0.36, 0.1, '#ff9ecf');
        shard(0.68, 0.4, 0.1, '#9ee8ff');
        shard(0.5, 0.14, 0.14, '#ffe27a');
        ellipse(ctx, px + T * 0.46, py + T * 0.34, T * 0.03, T * 0.07, '#ffffff');
    },
    exit(ctx, px, py, T, { placed, wanted }) {
        const open = placed >= wanted;
        box(ctx, px + T * 0.08, py + T * 0.06, T * 0.84, T * 0.86, T * 0.36, '#55506a'); // an arch of rock
        box(ctx, px + T * 0.2, py + T * 0.2, T * 0.6, T * 0.72, T * 0.28, open ? '#ffe9a8' : '#22212c');
        if (open) { // daylight falls down the steps
            box(ctx, px + T * 0.28, py + T * 0.3, T * 0.44, T * 0.62, T * 0.2, '#fff8dc');
            for (let n = 0; n < 3; n++) box(ctx, px + T * 0.24, py + T * (0.62 + n * 0.1), T * 0.52, T * 0.05, T * 0.02, '#d9b86a');
        } else for (const [x, y, r] of [[0.38, 0.74, 0.13], [0.6, 0.78, 0.11], [0.5, 0.56, 0.12]]) ellipse(ctx, px + T * x, py + T * y, T * r, T * r * 0.85, STONE_DARK);
    },
    shrine(ctx, px, py, T, { placed, wanted, left }) {
        shadow(ctx, px, py, T, 0.46);
        box(ctx, px + T * 0.04, py + T * 0.62, T * 0.92, T * 0.24, T * 0.05, STONE_DARK);
        box(ctx, px + T * 0.1, py + T * 0.2, T * 0.8, T * 0.5, T * 0.1, STONE);
        box(ctx, px + T * 0.16, py + T * 0.24, T * 0.68, T * 0.12, T * 0.05, STONE_LIT);
        sockets(ctx, px, py, T, placed, wanted, 0.5);
        if (!left) drawFunkel(ctx, px + T * 0.5, py + T * 0.06, T * 0.2);
    },
};

// The same things with their painted pictures.
function drawPainted(ctx, kind, px, py, T, view, { image, size, dx, lies, under }) {
    if (lies) { // part of the ground: no shadow, and the dragon walks over its middle
        const lay = (picture, wide) => ctx.drawImage(picture, px + T * (1 - wide) / 2, py + T * (0.55 - wide / 2), T * wide, T * wide);
        if (under) lay(under, 1.2); // the rim of the gap: a white cloud alone is lost on snow
        lay(image, lies);
        if (!view.done && view.ringed) ring(ctx, px, py, T, view.needs);
        return;
    }
    if (kind === 'bridge') { // cut to as many boards as are laid, turned with the river; the planks lie across the way
        ctx.save();
        if (view.turned) {
            ctx.translate(px + T / 2, py + T / 2);
            ctx.rotate(Math.PI / 2);
            ctx.translate(-px - T / 2, -py - T / 2);
        }
        const boards = boardsOf(view);
        ctx.save();
        ctx.beginPath();
        ctx.rect(px - T * 0.04, py + T * 0.08, T * size * (boards / 4), T * 0.84); // it grows along the way across
        ctx.clip();
        ctx.translate(px + T / 2, py + T / 2);
        ctx.rotate(Math.PI / 2);
        ctx.drawImage(image, -T * 0.42, -T * size / 2, T * 0.84, T * size);
        ctx.restore();
        posts(ctx, px, py, T, boards);
        ctx.restore();
        return;
    }
    shadow(ctx, px + T * dx, py, T, 0.4 * size);
    if (kind === 'secret' && !view.done) glow(ctx, px + T / 2, py + T * 0.42, T * 0.42);
    drawStanding(ctx, image, px + T * dx, py, T, size);
    if (kind === 'shrine') {
        sockets(ctx, px, py, T, view.placed, view.wanted, 0.66);
        if (!view.left) drawFunkel(ctx, px + T * 0.5, py + T * SEAT, T * 0.2);
    }
    if (kind === 'power' && !view.done && view.ringed) ring(ctx, px, py, T, view.needs);
}

/**
 * Draws one thing at its tile. `T` is the tile size in CSS px. art: the pictures that have loaded. left: Funkel no longer sits on the shrine.
 * ringed: a ring in the colour of its kind lies round a spot for a dragon's power; without it whoever shows the place marks the spot itself.
 */
export function drawThing(ctx, island, state, thing, T, art, left = false, ringed = true) {
    const look = buildsOf(island).get(thing.id);
    const view = {
        left, ringed, build: look?.build,
        done: Boolean(state.done[thing.id]), steps: state.steps[thing.id] ?? 0, placed: state.placed, wanted: island.gems, cave: island.theme === 'cave', theme: island.theme, needs: thing.needs,
        turned: island.tiles[thing.y][thing.x - 1] === 'river',
    };
    const painted = thingPicture(thing.kind, view, art), foot = [(thing.x + 0.5) * T, (thing.y + 0.96) * T];
    if (look) { // it grows and turns about its foot
        ctx.save();
        ctx.translate(...foot);
        ctx.scale(look.flip ? -look.grown : look.grown, look.grown);
        ctx.translate(-foot[0], -foot[1]);
    }
    if (painted) drawPainted(ctx, thing.kind, thing.x * T, thing.y * T, T, view, painted);
    else DRAW[thing.kind]?.(ctx, thing.x * T, thing.y * T, T, view);
    if (look) ctx.restore();
}

// What stands at the places of the adventure's island and is not in the painting: clouds over what is not reached yet, a flag at a finished place, a lit lantern
// at a begun one, a glint where a large ember crystal still waits, over the summit an ember light for every place whose light burns again, and a warm light where it goes on. Painted where a picture has loaded, drawn in code otherwise.
// And the places themselves drawn in code, for the island without its painting (flat.js).
import { sizeOf } from '../../unpacked.js';

const INK = '#3a2418';

function shape(ctx, points, fill, close = true) {
    ctx.beginPath();
    points.forEach(([x, y], index) => (index ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    if (close) ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    ctx.stroke();
}
function round(ctx, x, y, rx, ry, fill, stroke = true) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) ctx.stroke();
}
// A glint with four rays.
function glint(ctx, x, y, r, fill) {
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
        const turn = -Math.PI / 2 + (i * Math.PI) / 4, far = i % 2 ? r * 0.36 : r;
        ctx.lineTo(x + Math.cos(turn) * far, y + Math.sin(turn) * far);
    }
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.stroke();
}
const fir = (ctx, x, y, s, green, snow) => {
    shape(ctx, [[x - s * 0.06, y], [x - s * 0.06, y - s * 0.14], [x + s * 0.06, y - s * 0.14], [x + s * 0.06, y]], '#8a5a2b');
    for (const [wide, low, high] of [[0.3, 0.12, 0.42], [0.23, 0.34, 0.62], [0.15, 0.54, 0.8]]) {
        shape(ctx, [[x - s * wide, y - s * low], [x, y - s * high], [x + s * wide, y - s * low]], green);
        if (snow) shape(ctx, [[x - s * wide * 0.5, y - s * (low + (high - low) * 0.5)], [x, y - s * high], [x + s * wide * 0.5, y - s * (low + (high - low) * 0.5)]], '#fff');
    }
};

// each picture stands with its foot at (0|0), is about 1.2 wide and up to 1.25 tall; u is the unit
const PICTURES = {
    // a green hill with four standing stones
    island(ctx, u) {
        round(ctx, 0, -u * 0.12, u * 0.56, u * 0.2, '#7fbf62');
        for (const [x, tall] of [[-0.34, 0.42], [-0.12, 0.6], [0.12, 0.52], [0.34, 0.38]]) {
            shape(ctx, [[(x - 0.08) * u, -u * 0.12], [(x - 0.06) * u, -u * (0.12 + tall)], [(x + 0.05) * u, -u * (0.16 + tall)], [(x + 0.08) * u, -u * 0.12]], '#a9adb8');
        }
    },
    // a rock with a dark mouth; a glint in the colour of what is inside
    cave(ctx, u, place) {
        shape(ctx, [[-u * 0.6, 0], [-u * 0.5, -u * 0.5], [-u * 0.2, -u * 0.86], [u * 0.22, -u * 0.8], [u * 0.52, -u * 0.46], [u * 0.6, 0]], '#8d8794');
        ctx.beginPath();
        ctx.moveTo(-u * 0.24, 0);
        ctx.quadraticCurveTo(-u * 0.26, -u * 0.56, 0, -u * 0.56);
        ctx.quadraticCurveTo(u * 0.26, -u * 0.56, u * 0.24, 0);
        ctx.closePath();
        ctx.fillStyle = '#2b2636';
        ctx.fill();
        ctx.stroke();
        const glint = { sea: '#4fb6d6', cavern: '#e0c58f', crystal: '#c79be8' }[place.id] ?? '#e0c58f';
        if (place.id === 'crystal') for (const x of [-0.42, 0.4]) shape(ctx, [[(x - 0.07) * u, 0], [x * u, -u * 0.3], [(x + 0.07) * u, 0]], glint);
        else if (place.id === 'sea') round(ctx, 0, -u * 0.05, u * 0.17, u * 0.05, glint, false);
        else shape(ctx, [[-u * 0.15, 0], [-u * 0.09, -u * 0.2], [-u * 0.1, -u * 0.51], [0, -u * 0.55], [-u * 0.02, -u * 0.2], [u * 0.05, 0]], glint); // one grown column: a row of dripstones looks like teeth
    },
    forest(ctx, u) {
        fir(ctx, -u * 0.32, -u * 0.06, u * 0.95, '#3f8a4a');
        fir(ctx, u * 0.32, -u * 0.04, u * 0.9, '#3f8a4a');
        fir(ctx, 0, 0, u * 1.25, '#2f7440');
    },
    // an iceberg hill with a snowy fir
    snow(ctx, u) {
        shape(ctx, [[-u * 0.6, 0], [-u * 0.34, -u * 0.5], [-u * 0.08, -u * 0.74], [u * 0.2, -u * 0.44], [u * 0.6, 0]], '#eef6fb');
        shape(ctx, [[-u * 0.34, -u * 0.5], [-u * 0.08, -u * 0.74], [u * 0.2, -u * 0.44], [-u * 0.02, -u * 0.5], [-u * 0.14, -u * 0.4]], '#bfd9ea');
        fir(ctx, u * 0.34, 0, u * 0.8, '#3f7f6a', true);
    },
    // a dune with a palm
    desert(ctx, u) {
        round(ctx, 0, -u * 0.1, u * 0.58, u * 0.18, '#f3c77e');
        ctx.beginPath();
        ctx.moveTo(-u * 0.04, -u * 0.14);
        ctx.quadraticCurveTo(u * 0.1, -u * 0.6, -u * 0.02, -u * 0.96);
        ctx.lineWidth *= 3.2;
        ctx.strokeStyle = INK;
        ctx.stroke();
        ctx.lineWidth /= 3.2;
        ctx.lineWidth *= 1.8;
        ctx.strokeStyle = '#b07a45';
        ctx.stroke();
        ctx.lineWidth /= 1.8;
        ctx.strokeStyle = INK;
        for (const [dx, dy] of [[-0.5, -0.02], [-0.34, -0.26], [0.38, -0.24], [0.52, 0.02], [0.06, -0.3]]) {
            ctx.beginPath();
            ctx.moveTo(-u * 0.02, -u * 0.96);
            ctx.quadraticCurveTo(u * (dx * 0.5 - 0.02), -u * (1.14 - dy * 0.2), u * (dx - 0.02), -u * (0.9 - dy));
            ctx.quadraticCurveTo(u * (dx * 0.5 - 0.02), -u * (0.98 - dy * 0.3), -u * 0.02, -u * 0.96);
            ctx.fillStyle = '#58a84e';
            ctx.fill();
            ctx.stroke();
        }
    },
    // the summit: a peak with snow
    summit(ctx, u) {
        shape(ctx, [[-u * 0.62, 0], [-u * 0.2, -u * 0.62], [0, -u * 0.98], [u * 0.26, -u * 0.56], [u * 0.62, 0]], '#8f97b5');
        shape(ctx, [[-u * 0.2, -u * 0.62], [0, -u * 0.98], [u * 0.26, -u * 0.56], [u * 0.1, -u * 0.66], [0, -u * 0.54], [-u * 0.1, -u * 0.68]], '#fff');
    },
};

/** Draws a place in code, its foot at x, y; u: px, it is about 1.2 as wide. */
export function drawPlace(ctx, x, y, u, place) {
    ctx.save();
    ctx.translate(x, y);
    ctx.lineJoin = ctx.lineCap = 'round';
    ctx.strokeStyle = INK;
    ctx.lineWidth = Math.max(1, u * 0.025);
    (PICTURES[place.theme] ?? PICTURES.island)(ctx, u, place);
    ctx.restore();
}

const drawn = (wide, tall, draw) => {
    const canvas = Object.assign(document.createElement('canvas'), { width: wide, height: tall }), ctx = canvas.getContext('2d');
    ctx.lineJoin = ctx.lineCap = 'round';
    ctx.strokeStyle = INK;
    draw(ctx);
    return canvas;
};
const light = () => drawn(128, 128, (ctx) => { // around the place, hardly on it: a white wall would lose its form
    const tone = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (const [at, strength] of [[0, 0.1], [0.34, 0.16], [0.6, 0.36], [0.8, 0.14], [1, 0]]) tone.addColorStop(at, `rgb(255 206 112 / ${strength})`);
    ctx.fillStyle = tone;
    ctx.fillRect(0, 0, 128, 128);
});
const billow = (balls) => drawn(224, 100, (ctx) => { for (const [x, y, r] of balls) round(ctx, x, y, r * 1.2, r, '#eef2f8', false); round(ctx, 112, 76, 104, 22, '#dfe6f2', false); });
// An ember light over the summit: light that fades out round a small core. tone: 'r g b'; strong: how much of it is there
const ember = (tone, core, strong) => drawn(96, 96, (ctx) => {
    const glow = ctx.createRadialGradient(48, 48, 0, 48, 48, 48);
    for (const [at, share] of [[0, 1], [0.34, 0.9], [0.6, 0.42], [1, 0]]) glow.addColorStop(at, `rgb(${tone} / ${share * strong})`);
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 96, 96);
    round(ctx, 48, 48, 15, 15, core, false); // large enough to be seen from far: over the summit it is a few px wide
});
/** The painted pictures of the marks. */
export const MARKS = { cloud: 'adventure/island-cloud-a', mist: 'adventure/island-cloud-b', flag: 'adventure/place-flag', lantern: 'things/lantern', glitter: 'adventure/place-sparkle' };
const CODED = {
    cloud: () => billow([[60, 62, 34], [112, 44, 42], [166, 60, 32]]),
    mist: () => billow([[50, 64, 30], [100, 50, 36], [150, 52, 38], [186, 68, 24]]),
    flag: () => drawn(60, 65, (ctx) => { ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(28, 63); ctx.lineTo(28, 4); ctx.stroke(); ctx.lineWidth = 2; shape(ctx, [[28, 4], [56, 14], [28, 26]], '#e2493b'); }),
    lantern: () => drawn(44, 95, (ctx) => { ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(22, 94); ctx.lineTo(22, 40); ctx.stroke(); round(ctx, 22, 26, 14, 18, '#ffd66b'); }),
    glitter: () => drawn(64, 64, (ctx) => { ctx.strokeStyle = '#b4561c'; glint(ctx, 32, 32, 28, '#ffe0a6'); }),
};

/** pictures: those of MARKS that have loaded, by the same names. -> all of them, and emberLit, emberDark and light, ready to be hung up */
export const markPictures = (pictures = {}) => ({
    ...Object.fromEntries(Object.entries(CODED).map(([name, make]) => [name, pictures[name] ?? make()])), emberLit: ember('255 168 72', '#fff0c4', 1), emberDark: ember('150 160 180', '#b4bccb', 0.6), light: light(),
});

// over a place that is not reached yet: how far to the side (of its width), up and nearer (metres), how wide (of its width)
const CLOUDS = [['mist', 0.14, 12, 20, 1.02], ['cloud', -0.14, 2, 26, 1.16], ['mist', 0.08, -7, 32, 1.3]];
const DRIFT = 1.6, BEFORE = 16; // metres
const CLOUD_TALL = 0.5; // of its width
/** What the clouds over a place cover, [left, low, right, high] in metres of the picture (data/island.js); wide: metres the place takes; away: how far the eye is. */
export function cloudsOver({ at: [x, y, z] }, wide, away) {
    const boxes = CLOUDS.map(([, aside, up, near, size]) => {
        const share = away / (away - z - near), half = (wide * size) / 2 + DRIFT, middle = x + aside * wide;
        return [(middle - half) * share, (y + up) * share, (middle + half) * share, (y + up + wide * size * CLOUD_TALL) * share];
    });
    return [0, 1, 2, 3].map((side) => (side < 2 ? Math.min : Math.max)(...boxes.map((box) => box[side])));
}
/**
 * What stands at one place now, as sheets of a scene. spot: of islandNow() (way.js); { at: its foot, out: the side of it where the dragon does not stand } (data/island.js); wide: metres it takes; pictures: of markPictures();
 * seconds: null when nothing moves. parted: 0 .. 1, how far the clouds have drawn aside from an open place. -> [{ key, at, width, height, below, picture, shines: 0 .. 1, so much of the evening does not darken it, glow: 0 .. 1, it is light and only makes brighter }]
 */
export function marksAt(spot, { at: [x, y, z], out }, wide, pictures, seconds, parted = 1) {
    const still = seconds === null, wave = (speed, phase = 0) => (still ? 0 : Math.sin(seconds * speed + phase)), marks = [];
    const put = (key, [dx, dy, dz], width, picture, shines = 0, glow = 0) => {
        const [w, h] = sizeOf(picture);
        marks.push({ key: `${spot.id}-${key}`, at: [x + dx, y + dy, z + dz], width, height: (width * h) / w, below: 0.02, picture, shines, glow });
    };
    const gone = spot.open ? parted : 0;
    if (gone < 1) for (const [i, [name, aside, up, near, size]] of CLOUDS.entries()) {
        const drawn = gone * gone * Math.sign(aside) * 1.1; // aside, and smaller and smaller
        put(`cloud${i}`, [(aside + drawn) * wide + wave(0.35, i * 2.1 + x) * DRIFT, up, near], wide * size * (1 - gone * 0.95), pictures[name]);
    }
    for (let n = 0; n < (spot.total ?? 0); n++) {
        const turn = Math.PI * (1.1 + (0.8 * (n + 0.5)) / spot.total), lit = n < (spot.pieces ?? 0), size = lit ? 9 + wave(1.7, n) * 0.7 : 7.5;
        put(`ember${n}`, [Math.cos(turn) * 31, 19 - Math.sin(turn) * 22 - size / 2, 30], size, lit ? pictures.emberLit : pictures.emberDark, lit ? 1 : 0);
    }
    if (!spot.open) return marks;
    if (spot.next && !spot.finished) { // here it goes on
        const size = wide * (1.75 + 0.05 * wave(2.6));
        put('light', [0, 11 - size / 2, -12], size, pictures.light, 1, gone * (0.8 + 0.2 * wave(2.6)));
    }
    if (spot.finished) put('flag', [out * wide * 0.4, -3, BEFORE], 15, pictures.flag, 0.5);
    else if (spot.begun) put('lantern', [out * wide * 0.4, -3, BEFORE], 6, pictures.lantern, 1);
    if (spot.finished && !spot.crystal && spot.theme !== 'summit') { // a small glitter: something still waits here
        const size = 7 * (0.95 + 0.05 * wave(2.3, x));
        put('glitter', [-out * wide * 0.2, 19 - size / 2, BEFORE], size, pictures.glitter, 1);
    }
    return marks;
}

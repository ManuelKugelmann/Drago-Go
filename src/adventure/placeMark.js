// A place on the adventure's map, drawn in code: what kind of place it is, and how far the child has come there.
// Open: its picture. Finished: a flag on it. Begun: a lit lantern. Its glitter crystal found: the crystal sparkles beside it.
// Not reached yet: it lies under clouds. The summit shows the pieces of the star map as stars above it.
// Painted where a picture has loaded (public/art/adventure/place-<kind>.webp: 360 x 390, the foot in the middle 14 px above the
// lower edge), drawn in code otherwise; the stars are always drawn.
const INK = '#3a2418';
const PAINTED = { wide: 1.2, ratio: 390 / 360, foot: 14 / 390 }; // in units of the place's size
const kindOf = (place) => (place.theme === 'cave' ? place.id : place.theme);

/** The names of all painted pictures a map of these places can use (see picture() in art.js). */
export const placeArt = (places) => [...new Set([...places.map((place) => `adventure/place-${kindOf(place)}`), 'adventure/place-cloud', 'adventure/place-flag', 'adventure/place-sparkle', 'things/lantern'])];

// a painted picture with its foot at (0|0)
function painted(ctx, image, u, wide = PAINTED.wide, x = 0) {
    const w = wide * u, h = w * image.naturalHeight / image.naturalWidth;
    ctx.drawImage(image, x - w / 2, -h * (1 - PAINTED.foot), w, h);
}
function stars(ctx, u, place, high) {
    const total = place.total ?? 0;
    for (let n = 0; n < total; n++) {
        const turn = Math.PI * (1.12 + (0.76 * (n + 0.5)) / total);
        star(ctx, Math.cos(turn) * u * 0.56, -u * high + Math.sin(turn) * u * 0.44, u * 0.1, n < (place.pieces ?? 0) ? '#ffd66b' : '#5d6483');
    }
}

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
function star(ctx, x, y, r, fill, points = 5) {
    ctx.beginPath();
    for (let i = 0; i < points * 2; i++) {
        const turn = -Math.PI / 2 + (i * Math.PI) / points, far = i % 2 ? r * (points === 4 ? 0.36 : 0.46) : r;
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

// each picture stands with its foot at (0|0), is about 1.2 wide and up to 1.25 tall; u is one tile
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
    // the star summit: a peak with snow; the pieces of the star map stand above it as stars, found ones lit
    summit(ctx, u, place) {
        shape(ctx, [[-u * 0.62, 0], [-u * 0.2, -u * 0.62], [0, -u * 0.98], [u * 0.26, -u * 0.56], [u * 0.62, 0]], '#8f97b5');
        shape(ctx, [[-u * 0.2, -u * 0.62], [0, -u * 0.98], [u * 0.26, -u * 0.56], [u * 0.1, -u * 0.66], [0, -u * 0.54], [-u * 0.1, -u * 0.68]], '#fff');
        stars(ctx, u, place, 0.74);
    },
};

function clouds(ctx, u) {
    for (const [x, y, r] of [[-0.3, -0.3, 0.3], [0.08, -0.46, 0.36], [0.4, -0.26, 0.26], [-0.02, -0.16, 0.34]]) round(ctx, x * u, y * u, r * u, r * u * 0.72, '#f4f7fb');
    for (const [x, y, r] of [[-0.3, -0.3, 0.26], [0.08, -0.46, 0.32], [0.4, -0.26, 0.22], [-0.02, -0.16, 0.3]]) round(ctx, x * u, y * u + u * 0.02, r * u, r * u * 0.66, '#f4f7fb', false); // the outlines inside go
}

function sparkle(ctx, u, image, wide) { // the glitter of the crystal; wide: its width in u
    const x = -u * 0.5, y = -u * 0.2, side = wide * u;
    if (image) { ctx.drawImage(image, x - side / 2, y - side / 2, side, side); return; }
    ctx.strokeStyle = '#3e68b2';
    star(ctx, x, y, side * 0.36, '#d8f8ff', 4);
}

/** Draws a place's spot at its tile. T: the tile size; place: see worldNow in world.js; art: the pictures that have loaded. */
export function drawPlace(ctx, px, py, T, place, art) {
    const u = T * 1.15;
    ctx.save();
    ctx.translate(px + T / 2, py + T * 0.92);
    ctx.lineJoin = ctx.lineCap = 'round';
    ctx.strokeStyle = INK;
    ctx.lineWidth = Math.max(1.5, T * 0.035);
    round(ctx, 0, 0, u * 0.5, u * 0.1, 'rgb(40 60 40 / 0.26)', false);
    const cloud = art?.get('adventure/place-cloud'), own = art?.get(`adventure/place-${kindOf(place)}`), flag = art?.get('adventure/place-flag'), lantern = art?.get('things/lantern');
    if (!place.open) {
        if (cloud) painted(ctx, cloud, u); else clouds(ctx, u);
        if (place.theme === 'summit') stars(ctx, u, place, 0.74); // the pieces found so far shine over the clouds
        ctx.restore();
        return;
    }
    if (own) { painted(ctx, own, u); if (place.theme === 'summit') stars(ctx, u, place, 0.74); } else (PICTURES[place.theme] ?? PICTURES.island)(ctx, u, place);
    if (place.finished) { // a flag on a pole
        if (flag) painted(ctx, flag, u, 0.75 * flag.naturalWidth / flag.naturalHeight, u * 0.5);
        else {
            ctx.beginPath(); ctx.moveTo(u * 0.46, -u * 0.04); ctx.lineTo(u * 0.46, -u * 0.7); ctx.stroke();
            shape(ctx, [[u * 0.46, -u * 0.7], [u * 0.78, -u * 0.6], [u * 0.46, -u * 0.48]], '#e2493b');
        }
    } else if (place.begun) { // a lit lantern
        round(ctx, u * 0.5, -u * 0.3, u * 0.24, u * 0.24, 'rgb(255 214 107 / 0.45)', false);
        if (lantern) painted(ctx, lantern, u, 0.4, u * 0.5);
        else {
            ctx.beginPath(); ctx.moveTo(u * 0.5, 0); ctx.lineTo(u * 0.5, -u * 0.22); ctx.stroke();
            round(ctx, u * 0.5, -u * 0.3, u * 0.08, u * 0.1, '#ffd66b');
        }
    }
    if (place.crystal) sparkle(ctx, u, art?.get('adventure/place-sparkle'), 0.48);
    else if (place.finished && place.theme !== 'summit') { // something still glitters here
        ctx.globalAlpha = 0.6;
        sparkle(ctx, u, art?.get('adventure/place-sparkle'), 0.26);
    }
    ctx.restore();
}

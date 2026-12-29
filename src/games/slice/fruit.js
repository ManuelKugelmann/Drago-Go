// "Obstsalat": the fruit, painted once per size, out of a picture (pictures.js) or in code: from outside, cut open, and cut open when it was a wrong one (rotten, with a guest).
// As everything else in the game: a thin warm line, the shade laid on in flat brushed tones, dull skin. The light comes from the upper left. A radius is 1 in here.
const TURN = Math.PI * 2;
// skin: light, middle, dark; flesh: middle, rim; juice: what splashes
const LOOKS = {
    apple: { skin: ['#e6a07c', '#bf5246', '#83323a'], flesh: ['#fbf0d2', '#efdba4'], juice: '#f3e3ae', rx: 1.04, ry: 0.98 },
    orange: { skin: ['#f6cd8c', '#e19247', '#b2622f'], flesh: ['#f9ad4e', '#fce3b4'], juice: '#f8a43c', rx: 1.02, ry: 1 },
    melon: { skin: ['#a5c98a', '#4c8a4c', '#1f4a35'], flesh: ['#e2574f', '#dfe8b9'], juice: '#e8655a', rx: 1.12, ry: 0.98 },
    kiwi: { skin: ['#c2a273', '#8a6b45', '#4d3a28'], flesh: ['#8fbb45', '#c6d98a'], juice: '#9cc64f', rx: 1.1, ry: 0.95 },
    plum: { skin: ['#a08fb6', '#6c5786', '#43345e'], flesh: ['#e3a64a', '#d98d58'], juice: '#c9547a', rx: 1.06, ry: 0.98 },
    lemon: { skin: ['#f7e7a2', '#e2c257', '#b38e3c'], flesh: ['#f7e27a', '#fbf3c8'], juice: '#f5e06a', rx: 1.12, ry: 0.93 },
    peach: { skin: ['#fad9ac', '#e5a373', '#b96a52'], flesh: ['#f8c878', '#f5dba0'], juice: '#f6bd6c', rx: 1.03, ry: 1 },
    // the child's own harvest (sim.js: OWN_KINDS). thing: its picture is the thing's own (pictures.js), not a square: [how many radii wide, where its middle lies]. The hazelnut is drawn: its picture is too flat to carry a number.
    fig: { skin: ['#a9728c', '#7d3a4d', '#4d2434'], flesh: ['#c9536a', '#ecc3b0'], juice: '#c9536a', rx: 0.74, ry: 1.04, thing: [1.5, 0] },
    nut: { skin: ['#c79a66', '#8f5d34', '#5c3a20'], flesh: ['#ecd6a8', '#d9b97c'], juice: '#e7d2a2', rx: 0.98, ry: 1 },
    berry: { skin: ['#cf7a7c', '#97303a', '#561a28'], flesh: ['#d0606a', '#f0c0bc'], juice: '#b5364a', rx: 0.9, ry: 0.9, thing: [1.875, -0.24] },
};
const BARE = ['kiwi', 'lemon', 'fig', 'nut', 'berry']; // no stalk
const DULL = ['kiwi', 'peach', 'fig', 'nut']; // no shine
// The pictures: half as wide as so many radii; the bowl: its middle and how large its picture is, counted in half its own width.
const HALF = 240 / 170, BOWL = { x: 240 / 230, y: 64 / 230, wide: 480 / 230, high: 264 / 230 };
const ROTTEN = { flesh: ['#7d6a48', '#59482f'], juice: '#8a7a4c' };
export const juiceOf = (kind, right) => (right ? LOOKS[kind].juice : ROTTEN.juice);

/** Always the same draws for one kind: a painting does not change from round to round. */
export function handOf(kind) {
    let a = [...kind].reduce((sum, letter) => sum * 31 + letter.charCodeAt(0), 7) >>> 0;
    return () => { a = (Math.imul(a, 1664525) + 1013904223) >>> 0; return a / 4294967296; };
}

function outline(ctx, kind, scale = 1) {
    const { rx, ry } = LOOKS[kind], x = rx * scale, y = ry * scale;
    ctx.beginPath();
    if (kind === 'apple') { // a dip above, a small one below
        ctx.moveTo(0, -y * 0.86);
        ctx.bezierCurveTo(x * 0.45, -y * 1.16, x * 1.06, -y * 0.8, x, -y * 0.05);
        ctx.bezierCurveTo(x * 0.95, y * 0.72, x * 0.42, y * 1.14, 0, y * 0.94);
        ctx.bezierCurveTo(-x * 0.42, y * 1.14, -x * 0.95, y * 0.72, -x, -y * 0.05);
        ctx.bezierCurveTo(-x * 1.06, -y * 0.8, -x * 0.45, -y * 1.16, 0, -y * 0.86);
    } else if (kind === 'lemon') { // a tip at each end
        ctx.moveTo(-x * 1.06, 0);
        for (const [side, down] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
            const tip = [side * x * 1.06, down * y * 0.13, side * x * 0.97, down * y * 0.2, side * x * 0.88, down * y * 0.36], round = [side * x * 0.7, down * y * 0.82, side * x * 0.38, down * y];
            if (side === down) { ctx.bezierCurveTo(...tip); ctx.bezierCurveTo(...round, 0, down * y); } // from a tip to the middle
            else { ctx.bezierCurveTo(...round.slice(2), ...round.slice(0, 2), ...tip.slice(4)); ctx.bezierCurveTo(...tip.slice(2, 4), ...tip.slice(0, 2), side * x * 1.06, 0); }
        }
    } else if (kind === 'nut') { // round below, a tip above
        ctx.moveTo(0, -y * 1.04);
        ctx.bezierCurveTo(x * 0.5, -y * 0.86, x, -y * 0.5, x, y * 0.12);
        ctx.bezierCurveTo(x, y * 0.76, x * 0.56, y, 0, y);
        ctx.bezierCurveTo(-x * 0.56, y, -x, y * 0.76, -x, y * 0.12);
        ctx.bezierCurveTo(-x, -y * 0.5, -x * 0.5, -y * 0.86, 0, -y * 1.04);
    } else ctx.ellipse(0, 0, x, y, 0, 0, TURN);
    ctx.closePath();
}

const glow = (ctx, x, y, r, color, strong) => {
    const light = ctx.createRadialGradient(x, y, 0, x, y, r);
    light.addColorStop(0, `rgb(${color} / ${strong})`);
    light.addColorStop(1, `rgb(${color} / 0)`);
    ctx.fillStyle = light;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
};

const channelsOf = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(' ');

const SKINS = { // what makes each skin its own, painted under the light
    apple(ctx, hand) {
        glow(ctx, 0.35, 0.55, 0.9, '232 178 84', 0.7);
        for (let i = 0; i < 46; i++) { const x = (hand() * 2 - 1) * 0.95; ctx.strokeStyle = `rgb(${hand() < 0.5 ? '150 34 44' : '240 170 110'} / ${0.1 + hand() * 0.16})`; ctx.lineWidth = 0.02 + hand() * 0.03; ctx.beginPath(); ctx.moveTo(x * 0.3, -0.85); ctx.quadraticCurveTo(x * 1.25, -0.1, x * 0.7, 0.2 + hand() * 0.7); ctx.stroke(); }
    },
    orange(ctx, hand) { for (let i = 0; i < 170; i++) { ctx.fillStyle = `rgb(${hand() < 0.6 ? '176 84 24' : '255 214 140'} / ${0.12 + hand() * 0.16})`; ctx.beginPath(); ctx.arc((hand() * 2 - 1), (hand() * 2 - 1), 0.012 + hand() * 0.014, 0, TURN); ctx.fill(); } },
    melon(ctx, hand) {
        for (let i = -4; i <= 4; i++) { // the stripes run from end to end
            const bend = i / 4.4;
            for (let part = 0; part < 3; part++) {
                ctx.strokeStyle = `rgb(24 66 44 / ${0.3 - part * 0.06})`;
                ctx.lineWidth = 0.05 + part * 0.05 * hand();
                ctx.beginPath();
                ctx.moveTo(-1.12, 0);
                for (let s = 1; s <= 12; s++) { const u = s / 6 - 1; ctx.lineTo(u * 1.12, bend * Math.sqrt(Math.max(0, 1 - u * u)) + (hand() - 0.5) * 0.09); }
                ctx.stroke();
            }
        }
    },
    kiwi(ctx, hand) { for (let i = 0; i < 260; i++) { const x = hand() * 2.2 - 1.1, y = hand() * 2 - 1; ctx.strokeStyle = `rgb(${hand() < 0.5 ? '70 50 32' : '214 184 138'} / ${0.16 + hand() * 0.2})`; ctx.lineWidth = 0.014; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 0.05 + hand() * 0.05, y + (hand() - 0.4) * 0.07); ctx.stroke(); } },
    plum(ctx) { glow(ctx, -0.3, -0.1, 1, '176 172 220', 0.4); ctx.strokeStyle = 'rgb(40 26 70 / 0.4)'; ctx.lineWidth = 0.05; ctx.beginPath(); ctx.moveTo(0.1, -1); ctx.quadraticCurveTo(0.62, -0.1, 0.24, 1); ctx.stroke(); },
    lemon(ctx, hand) { for (let i = 0; i < 90; i++) { ctx.fillStyle = `rgb(${hand() < 0.5 ? '176 136 30' : '255 246 180'} / ${0.12 + hand() * 0.14})`; ctx.beginPath(); ctx.arc(hand() * 2.2 - 1.1, hand() * 2 - 1, 0.014 + hand() * 0.018, 0, TURN); ctx.fill(); } },
    fig(ctx, hand) { glow(ctx, 0.2, 0.5, 0.9, '150 110 60', 0.35); for (let i = 0; i < 26; i++) { ctx.fillStyle = 'rgb(52 24 36 / 0.55)'; ctx.beginPath(); ctx.arc((hand() * 2 - 1) * 0.6, (hand() * 2 - 1) * 0.9, 0.022, 0, TURN); ctx.fill(); } },
    nut(ctx, hand) { // the grain runs to the tip; below, the pale spot where it sat in its husk
        for (let i = 0; i < 26; i++) { const x = (hand() * 2 - 1) * 0.95; ctx.strokeStyle = `rgb(${hand() < 0.5 ? '84 50 26' : '226 186 132'} / ${0.14 + hand() * 0.16})`; ctx.lineWidth = 0.02 + hand() * 0.03; ctx.beginPath(); ctx.moveTo(x, 0.8); ctx.quadraticCurveTo(x * 1.15, -0.1, x * 0.12, -1); ctx.stroke(); }
        ctx.fillStyle = '#dcc49a'; ctx.beginPath(); ctx.ellipse(0, 1.02, 0.6, 0.3, 0, 0, TURN); ctx.fill();
        ctx.strokeStyle = 'rgb(110 74 44 / 0.5)'; ctx.lineWidth = 0.03; ctx.beginPath(); ctx.ellipse(0, 1.02, 0.6, 0.3, 0, Math.PI, TURN); ctx.stroke();
    },
    berry(ctx) { glow(ctx, 0.3, 0.45, 0.9, '150 30 50', 0.5); },
    peach(ctx) { glow(ctx, 0.35, -0.15, 1.05, '205 72 62', 0.75); ctx.strokeStyle = 'rgb(150 62 50 / 0.38)'; ctx.lineWidth = 0.05; ctx.beginPath(); ctx.moveTo(-0.05, -1); ctx.quadraticCurveTo(-0.6, 0, -0.12, 1); ctx.stroke(); },
};

export function leaf(ctx, x, y, turn, long) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(turn);
    const half = (bow, color) => { ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(long * 0.45, long * bow, long, 0); ctx.closePath(); ctx.fill(); };
    half(-0.42, '#92ab63');
    half(0.32, '#668748');
    ctx.strokeStyle = LINE.colour;
    ctx.globalAlpha = 0.8;
    ctx.lineWidth = LINE.thin;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(long * 0.45, -long * 0.42, long, 0);
    ctx.quadraticCurveTo(long * 0.45, long * 0.32, 0, 0);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = 'rgb(206 216 158 / 0.6)';
    ctx.lineWidth = 0.02;
    ctx.beginPath();
    ctx.moveTo(0.04, 0);
    ctx.quadraticCurveTo(long * 0.5, -0.03, long * 0.88, 0);
    ctx.stroke();
    ctx.restore();
}

function stem(ctx, kind) {
    if (BARE.includes(kind)) return;
    const y = kind === 'apple' ? -0.82 : -0.94;
    if (kind !== 'melon') leaf(ctx, 0.03, y - 0.1, -0.35, 0.52);
    ctx.lineCap = 'round';
    for (const [color, wide] of [[LINE.colour, 0.12], ['#8a6844', 0.062]]) {
        ctx.strokeStyle = color;
        ctx.lineWidth = wide;
        ctx.beginPath();
        ctx.moveTo(0, y + 0.04);
        ctx.quadraticCurveTo(0, y - 0.12, kind === 'melon' ? 0.16 : 0.07, y - 0.2);
        ctx.stroke();
    }
}

export const LINE = { colour: '#4f2e2a', thin: 0.026, bold: 0.026 }; // round every form; bolder where the shade is

function contour(ctx, kind) {
    ctx.strokeStyle = LINE.colour;
    ctx.lineJoin = 'round';
    for (const [share, wide, off] of [[0.72, LINE.thin, 0], [0.4, LINE.bold, 0.012]]) { ctx.save(); ctx.translate(off, off); ctx.globalAlpha = share; ctx.lineWidth = wide; outline(ctx, kind); ctx.stroke(); ctx.restore(); }
}

// A tone with a painted edge: all that lies outside of a circle round x, y, in three thin coats.
function shade(ctx, color, share, x, y, r) {
    ctx.fillStyle = color;
    for (const coat of [-0.03, 0, 0.03]) {
        ctx.globalAlpha = share / 2.2;
        ctx.beginPath();
        ctx.rect(-1.4, -1.4, 2.8, 2.8);
        ctx.ellipse(x, y, r + coat, (r + coat) * 0.96, 0.4, 0, TURN);
        ctx.fill('evenodd');
    }
    ctx.globalAlpha = 1;
}

// Strokes of a dry brush that follow the round form: light where the light falls, dark away from it.
function brushed(ctx, [light, , dark], hand) {
    ctx.lineCap = 'round';
    for (let i = 0; i < 90; i++) {
        const far = Math.sqrt(hand()) * 0.98, turn = hand() * TURN, bright = -Math.cos(turn - Math.PI / 4) * far + (hand() - 0.5) * 0.5, long = 0.12 + hand() * 0.2;
        ctx.strokeStyle = bright > 0.1 ? light : dark;
        ctx.globalAlpha = 0.05 + 0.13 * Math.min(1, Math.abs(bright - 0.1));
        ctx.lineWidth = 0.03 + hand() * 0.06;
        ctx.beginPath();
        ctx.arc(0, 0, far, turn, turn + long / Math.max(0.3, far));
        ctx.stroke();
    }
    ctx.globalAlpha = 1;
}

/** A fruit from outside. art: its picture, if there is one */
export function paintWhole(ctx, kind, art) {
    if (art && LOOKS[kind].thing) {
        const [wide, middle] = LOOKS[kind].thing, high = (wide * art.height) / art.width;
        ctx.drawImage(art, -wide / 2, middle - high / 2, wide, high);
        return;
    }
    if (art) { ctx.drawImage(art, -HALF, -HALF, HALF * 2, HALF * 2); return; }
    const { skin } = LOOKS[kind], hand = handOf(kind), dull = DULL.includes(kind);
    ctx.save();
    outline(ctx, kind);
    ctx.save();
    ctx.clip();
    ctx.fillStyle = skin[1];
    ctx.fillRect(-1.3, -1.3, 2.6, 2.6);
    glow(ctx, -0.42, -0.46, 1.1, channelsOf(skin[0]), 0.75);
    SKINS[kind](ctx, hand);
    shade(ctx, skin[2], 0.5, -0.24, -0.26, 1.06);
    shade(ctx, skin[2], 0.45, -0.12, -0.14, 1.04);
    brushed(ctx, skin, hand);
    ctx.lineCap = 'round';
    ctx.strokeStyle = `rgb(255 252 236 / ${dull ? 0.12 : 0.3})`; // the light on it: one stroke and a dot
    ctx.lineWidth = 0.1;
    ctx.beginPath(); ctx.arc(0, 0, 0.76, 3.62, 4.12); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 0.76, 4.34, 4.36); ctx.stroke();
    ctx.restore();
    contour(ctx, kind);
    stem(ctx, kind);
    ctx.restore();
}

const FACES = { // what is seen inside; the skin's rim and the flesh are there already
    apple(ctx) {
        ctx.fillStyle = 'rgb(226 204 140 / 0.7)'; ctx.beginPath(); ctx.ellipse(0, 0, 0.34, 0.42, 0, 0, TURN); ctx.fill();
        for (const side of [-1, 1]) { ctx.fillStyle = '#6d3f28'; ctx.beginPath(); ctx.ellipse(side * 0.13, 0.02, 0.06, 0.14, side * 0.3, 0, TURN); ctx.fill(); }
    },
    orange: (ctx) => segments(ctx, 10, '#f7a040', '#fbd9a0'),
    lemon: (ctx) => segments(ctx, 9, '#f4da62', '#fdf6d0'),
    melon(ctx, hand) { for (let i = 0; i < 26; i++) { const turn = hand() * TURN, far = 0.28 + hand() * 0.42; ctx.fillStyle = '#3d2622'; ctx.beginPath(); ctx.ellipse(Math.cos(turn) * far, Math.sin(turn) * far, 0.055, 0.032, turn, 0, TURN); ctx.fill(); } },
    kiwi(ctx, hand) {
        for (let i = 0; i < 40; i++) { const turn = (i / 40) * TURN; ctx.strokeStyle = 'rgb(214 228 150 / 0.4)'; ctx.lineWidth = 0.02; ctx.beginPath(); ctx.moveTo(Math.cos(turn) * 0.26, Math.sin(turn) * 0.24); ctx.lineTo(Math.cos(turn) * 0.86, Math.sin(turn) * 0.76); ctx.stroke(); }
        ctx.fillStyle = '#eef0cd'; ctx.beginPath(); ctx.ellipse(0, 0, 0.28, 0.22, 0, 0, TURN); ctx.fill();
        for (let i = 0; i < 34; i++) { const turn = (i / 34) * TURN, far = 0.38 + hand() * 0.12; ctx.fillStyle = '#2c2a22'; ctx.beginPath(); ctx.ellipse(Math.cos(turn) * far, Math.sin(turn) * far * 0.88, 0.042, 0.02, turn, 0, TURN); ctx.fill(); }
    },
    plum: (ctx) => stone(ctx, 0.32, 0.4),
    fig(ctx, hand) { glow(ctx, 0, 0, 0.6, '236 150 150', 0.5); for (let i = 0; i < 60; i++) { const turn = hand() * TURN, far = 0.12 + hand() * 0.5; ctx.fillStyle = 'rgb(246 226 180 / 0.85)'; ctx.beginPath(); ctx.ellipse(Math.cos(turn) * far * 0.7, Math.sin(turn) * far, 0.02, 0.035, turn, 0, TURN); ctx.fill(); } },
    nut(ctx) { ctx.strokeStyle = 'rgb(150 110 60 / 0.55)'; ctx.lineWidth = 0.03; ctx.beginPath(); ctx.moveTo(0, -0.8); ctx.quadraticCurveTo(0.1, 0, 0, 0.8); ctx.stroke(); }, // the two halves of the kernel
    berry(ctx) { // its beads round a pale middle
        ctx.strokeStyle = 'rgb(112 30 44 / 0.5)'; ctx.lineWidth = 0.03;
        for (let i = 0; i < 13; i++) { const turn = (i / 13) * TURN; ctx.beginPath(); ctx.arc(Math.cos(turn) * 0.66, Math.sin(turn) * 0.66, 0.158, 0, TURN); ctx.stroke(); }
        glow(ctx, 0, 0, 0.62, '252 226 220', 0.9);
    },
    peach(ctx) { glow(ctx, 0, 0, 0.62, '200 70 60', 0.6); stone(ctx, 0.34, 0.42); },
};

function segments(ctx, count, color, skin) {
    for (let i = 0; i < count; i++) {
        const from = (i / count) * TURN + 0.05, to = ((i + 1) / count) * TURN - 0.05, middle = (from + to) / 2;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(Math.cos(middle) * 0.1, Math.sin(middle) * 0.1);
        ctx.lineTo(Math.cos(from) * 0.78, Math.sin(from) * 0.76);
        ctx.quadraticCurveTo(Math.cos(middle) * 0.92, Math.sin(middle) * 0.9, Math.cos(to) * 0.78, Math.sin(to) * 0.76);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = skin;
        ctx.lineWidth = 0.012;
        for (const share of [0.3, 0.5, 0.7]) { ctx.beginPath(); const turn = from + (to - from) * share; ctx.moveTo(Math.cos(turn) * 0.3, Math.sin(turn) * 0.3); ctx.lineTo(Math.cos(turn) * 0.72, Math.sin(turn) * 0.7); ctx.stroke(); }
    }
}

function stone(ctx, wide, tall) {
    const wood = ctx.createRadialGradient(-0.1, -0.14, 0.02, 0, 0, tall);
    wood.addColorStop(0, '#b98656');
    wood.addColorStop(1, '#69402a');
    ctx.fillStyle = wood;
    ctx.beginPath();
    ctx.ellipse(0, 0, wide, tall, 0.2, 0, TURN);
    ctx.fill();
    ctx.strokeStyle = 'rgb(70 40 26 / 0.6)';
    ctx.lineWidth = 0.022;
    for (const x of [-0.14, 0, 0.14]) { ctx.beginPath(); ctx.moveTo(x, -tall * 0.7); ctx.quadraticCurveTo(x * 1.9, 0, x, tall * 0.7); ctx.stroke(); }
}

// Rotten: soft brown spots, and in one half the caterpillar that had it all to itself.
function rot(ctx, hand, guest) {
    for (let i = 0; i < 15; i++) { ctx.fillStyle = `rgb(${hand() < 0.5 ? '56 44 30' : '126 132 84'} / ${0.25 + hand() * 0.3})`; ctx.beginPath(); ctx.ellipse((hand() * 2 - 1) * 0.7, (hand() * 2 - 1) * 0.64, 0.08 + hand() * 0.16, 0.06 + hand() * 0.12, hand() * 3, 0, TURN); ctx.fill(); }
    ctx.fillStyle = '#2f251b';
    ctx.beginPath();
    ctx.ellipse(0.04, 0.1, 0.36, 0.28, 0, 0, TURN);
    ctx.fill();
    if (!guest) return;
    for (const [x, y, r] of [[0.2, 0.2, 0.15], [0.12, 0.08, 0.16], [0.03, -0.08, 0.18], [-0.05, -0.27, 0.22]]) {
        const body = ctx.createRadialGradient(x - r * 0.4, y - r * 0.4, r * 0.1, x, y, r);
        body.addColorStop(0, '#d3e08a');
        body.addColorStop(1, '#7f9c48');
        ctx.fillStyle = body;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, TURN);
        ctx.fill();
    }
    for (const side of [-1, 1]) {
        ctx.fillStyle = '#2b2a20';
        ctx.beginPath();
        ctx.ellipse(-0.05 + side * 0.08, -0.29, 0.035, 0.05, 0, 0, TURN);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(-0.062 + side * 0.08, -0.31, 0.014, 0, TURN);
        ctx.fill();
    }
    ctx.strokeStyle = '#4d5a2a';
    ctx.lineWidth = 0.024;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(-0.05, -0.22, 0.06, 0.35, Math.PI - 0.35);
    ctx.stroke();
}

/** A fruit cut open, seen from the front. right: a good one, else rotten; guest: with the caterpillar. art: the picture of a good one */
export function paintFace(ctx, kind, right, guest = true, art = null) {
    if (art) {
        ctx.drawImage(art, -HALF, -HALF, HALF * 2, HALF * 2);
        if (right) return;
        ctx.save();
        outline(ctx, kind, 0.95);
        ctx.clip();
        ctx.globalCompositeOperation = 'multiply';
        ctx.fillStyle = '#b79c74';
        ctx.fillRect(-1.3, -1.3, 2.6, 2.6);
        ctx.globalCompositeOperation = 'source-over';
        rot(ctx, handOf(`${kind}in`), guest);
        ctx.restore();
        return;
    }
    const { skin, flesh } = LOOKS[kind], [middle, rim] = right ? flesh : ROTTEN.flesh, hand = handOf(`${kind}in`);
    ctx.save();
    outline(ctx, kind);
    ctx.fillStyle = skin[1];
    ctx.fill();
    outline(ctx, kind, 0.93);
    ctx.save();
    ctx.clip();
    const juicy = ctx.createRadialGradient(-0.15, -0.2, 0.1, 0, 0, 1.05);
    juicy.addColorStop(0, middle);
    juicy.addColorStop(kind === 'melon' && right ? 0.78 : 0.62, middle);
    juicy.addColorStop(kind === 'melon' && right ? 0.86 : 1, rim);
    ctx.fillStyle = juicy;
    ctx.fillRect(-1.3, -1.3, 2.6, 2.6);
    if (right) FACES[kind](ctx, hand); else rot(ctx, hand, guest);
    shade(ctx, middle, 0.35, -0.1, -0.12, 1);
    glow(ctx, -0.4, -0.5, 0.7, '255 255 250', right ? 0.2 : 0.08); // wet
    ctx.restore();
    contour(ctx, kind);
    ctx.restore();
}

/** The paper on the fruit with its number or word. font(px): the css font; px: how many pixels a radius has. */
export function paintLabel(ctx, text, font, px) {
    const lines = text.split('\n'), widest = 1.86;
    let size = lines.length > 1 ? 0.42 : text.length <= 3 ? 0.72 : 0.54;
    const measure = () => { ctx.font = font(size * px); return Math.max(...lines.map((line) => ctx.measureText(line).width)) / px; };
    ctx.save();
    ctx.scale(1 / px, 1 / px); // letters are laid out in real pixels
    let wide = measure();
    if (wide > widest) { size *= widest / wide; wide = measure(); }
    const step = size * 1.1, tall = step * lines.length + 0.2, half = Math.max(wide / 2 + 0.13, 0.42), round = Math.min(0.24, tall / 2);
    const box = (dy) => { ctx.beginPath(); ctx.roundRect(-half * px, (0.06 - tall / 2 + dy) * px, half * 2 * px, tall * px, round * px); };
    ctx.fillStyle = 'rgb(40 24 20 / 0.28)';
    box(0.04);
    ctx.fill();
    const paper = ctx.createLinearGradient(-half * px, -tall * px / 2, half * px, tall * px / 2);
    paper.addColorStop(0, '#fffaf0');
    paper.addColorStop(1, '#eedfc2');
    ctx.fillStyle = paper;
    box(0);
    ctx.fill();
    ctx.strokeStyle = 'rgb(79 46 42 / 0.45)';
    ctx.lineWidth = LINE.thin * px;
    ctx.stroke();
    ctx.fillStyle = '#3a2418';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    lines.forEach((line, i) => { ctx.globalAlpha = i ? 0.82 : 1; ctx.fillText(line, 0, (0.08 + (i - (lines.length - 1) / 2) * step) * px); });
    ctx.restore();
}

/** A wide bowl of turned wood, seen a little from above: its middle at 0, 0, half as wide as 1. part: 'back' (inside and far rim) or 'front'. art: the picture of that part */
export function paintBowl(ctx, part, art) {
    if (art) { ctx.drawImage(art, -BOWL.x, -BOWL.y, BOWL.wide, BOWL.high); return; }
    const RIM = 0.2;
    if (part === 'back') {
        const inside = ctx.createLinearGradient(-1, 0, 1, 0);
        inside.addColorStop(0, '#5b3b26');
        inside.addColorStop(1, '#8b6040');
        ctx.fillStyle = '#c99d68';
        ctx.beginPath(); ctx.ellipse(0, 0, 1, RIM + 0.035, 0, 0, TURN); ctx.fill();
        ctx.strokeStyle = LINE.colour; ctx.lineWidth = LINE.thin; ctx.stroke();
        ctx.fillStyle = inside;
        ctx.beginPath(); ctx.ellipse(0, 0.012, 0.94, RIM - 0.02, 0, 0, TURN); ctx.fill();
        return;
    }
    const wood = ctx.createLinearGradient(-1, 0, 1, 0.4);
    wood.addColorStop(0.3, '#c4935f'); // two tones with a painted edge between them
    wood.addColorStop(0.36, '#b58253');
    wood.addColorStop(0.68, '#a9764a');
    wood.addColorStop(0.75, '#8a5c3a');
    ctx.fillStyle = wood;
    ctx.beginPath();
    ctx.moveTo(-1, 0);
    ctx.bezierCurveTo(-0.94, 0.52, -0.5, 0.82, 0, 0.82);
    ctx.bezierCurveTo(0.5, 0.82, 0.94, 0.52, 1, 0);
    ctx.ellipse(0, 0, 0.94, RIM - 0.01, 0, 0, Math.PI);
    ctx.closePath();
    ctx.fill('evenodd');
    ctx.strokeStyle = LINE.colour;
    ctx.lineWidth = LINE.thin;
    ctx.stroke();
    ctx.save();
    ctx.clip('evenodd');
    ctx.lineWidth = 0.018;
    for (let ring = 1; ring < 7; ring++) { // the grain runs round the bowl
        ctx.strokeStyle = `rgb(${ring % 2 ? '94 58 34' : '240 206 156'} / 0.3)`;
        ctx.beginPath(); ctx.ellipse(0, ring * 0.09, 1 - ring * 0.055, RIM + 0.02, 0, 0, Math.PI); ctx.stroke();
    }
    ctx.restore();
    ctx.strokeStyle = 'rgb(246 220 176 / 0.85)';
    ctx.lineWidth = 0.03;
    ctx.beginPath(); ctx.ellipse(0, 0, 0.97, RIM + 0.01, 0, 0.05, Math.PI - 0.05); ctx.stroke();
}

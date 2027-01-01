// Leaf gold, the patterned ground of old book paintings and the frame round one.
/** What is drawn only once and in many ways (vines, gold, letters) is drawn by the processor: the graphics chip would need a program of its own for each of them first, and the page stood still for that when the book was opened. */
export const DRAWN_ONCE = { willReadFrequently: true };
export const INK = '#4a3020';
const GLEAM = ['#f6df94', '#c8923a', '#eccb74', '#a9742a'];

/** Leaf gold: raised, lit from the upper left. */
export function gold(ctx, x, y, high) {
    const shine = ctx.createLinearGradient(x, y - high, x + high * 0.5, y + high);
    for (const [at, colour] of [[0, '#f9e7a4'], [0.35, '#dfb04a'], [0.55, '#f3d98a'], [0.75, '#bd8428'], [1, '#8d5c1c']]) shine.addColorStop(at, colour);
    return shine;
}
export const shade = (hex, by) => `rgb(${[1, 3, 5].map((n) => { const v = parseInt(hex.slice(n, n + 2), 16); return Math.round(by > 0 ? v + (255 - v) * by : v * (1 + by)); })})`;

/** A large sheet of gold, not quite even, as it is laid leaf by leaf. */
function sheet(ctx, { left, top, right, bottom }) {
    const shine = ctx.createLinearGradient(left, top, right, bottom);
    for (let n = 0; n <= 12; n++) shine.addColorStop(n / 12, GLEAM[n % 4]);
    return shine;
}

/** The bow over a picture, as parts of a path of svg: three soft lobes, the middle one with a point. up: from its foot at the left to that point, down: from there to the other foot */
function bowOf({ left, top, right }, arch) {
    const wide = right - left, middle = (left + right) / 2, x = (share, way) => (way < 0 ? left + wide * share : right - wide * share), y = (share) => top + arch * share;
    const up = `C${x(0, -1)} ${y(0.5)} ${x(0.025, -1)} ${y(0.36)} ${x(0.09, -1)} ${y(0.36)}C${x(0.15, -1)} ${y(0.36)} ${x(0.18, -1)} ${y(0.46)} ${x(0.185, -1)} ${y(0.6)}C${x(0.2, -1)} ${y(0.3)} ${x(0.34, -1)} ${y(0.2)} ${middle} ${top}`;
    const down = `C${x(0.34, 1)} ${y(0.2)} ${x(0.2, 1)} ${y(0.3)} ${x(0.185, 1)} ${y(0.6)}C${x(0.18, 1)} ${y(0.46)} ${x(0.15, 1)} ${y(0.36)} ${x(0.09, 1)} ${y(0.36)}C${x(0.025, 1)} ${y(0.36)} ${x(0, 1)} ${y(0.5)} ${x(0, 1)} ${top + arch}`;
    return { up, down };
}
/** The edge of a picture as a path of svg; arch: how high the bow over it is. */
export function outlineOf(box, arch) {
    const { left, top, right, bottom } = box, { up, down } = bowOf(box, arch);
    return `M${left} ${bottom}L${left} ${top + arch}${up}${down}L${right} ${bottom}Z`;
}

/** The ground of gold with its pattern: lozenges, every second one in colour, with a white flower or a punched dot in it. pitch: px from one to the next */
export function drawGround(ctx, box, colours, pitch) {
    const { left, top, right, bottom } = box, middle = (left + right) / 2, half = pitch / 2;
    ctx.save();
    ctx.beginPath(); ctx.rect(left, top, right - left, bottom - top); ctx.clip();
    ctx.fillStyle = sheet(ctx, box); ctx.fillRect(left, top, right - left, bottom - top);
    const many = Math.ceil((right - left) / pitch / 2) + 1;
    for (let row = 0; top + row * half <= bottom + half; row++) for (let n = -many; n <= many; n++) {
        const x = middle + (n + (row % 2) / 2) * pitch, y = top + row * half;
        if (row % 2) { // in colour
            ctx.fillStyle = colours[(n + many + (row >> 1)) % colours.length];
            ctx.beginPath(); ctx.moveTo(x - half, y); ctx.lineTo(x, y - half); ctx.lineTo(x + half, y); ctx.lineTo(x, y + half); ctx.closePath(); ctx.fill();
            ctx.fillStyle = 'rgb(255 246 224 / 0.85)';
            for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { ctx.beginPath(); ctx.arc(x + dx * pitch * 0.09, y + dy * pitch * 0.09, pitch * 0.055, 0, 7); ctx.fill(); }
        } else {
            ctx.fillStyle = 'rgb(110 66 14 / 0.6)'; ctx.beginPath(); ctx.arc(x, y, pitch * 0.09, 0, 7); ctx.fill();
            ctx.fillStyle = 'rgb(255 246 204 / 0.85)'; ctx.beginPath(); ctx.arc(x + pitch * 0.03, y + pitch * 0.03, pitch * 0.045, 0, 7); ctx.fill();
        }
    }
    ctx.lineWidth = Math.max(0.6, pitch * 0.045); // the lines between them, cut into the gold
    const far = bottom - top + right - left;
    for (const [ink, off] of [['rgb(86 48 10 / 0.75)', 0], ['rgb(255 240 190 / 0.5)', 0.8]]) {
        ctx.strokeStyle = ink;
        ctx.beginPath();
        for (let x = middle - Math.ceil(far / pitch) * pitch - half; x < right + far; x += pitch) {
            ctx.moveTo(x + off, top); ctx.lineTo(x + off + far, top + far);
            ctx.moveTo(x + off, top); ctx.lineTo(x + off - far, top + far);
        }
        ctx.stroke();
    }
    ctx.restore();
}

/** What is behind a dragon on its own page: one deep colour under a net of thin gold, a little flower of gold in every mesh; lighter in the middle. */
export function drawField(ctx, { left, top, right, bottom }, colour, pitch) {
    const middle = (left + right) / 2, broad = right - left, high = bottom - top, half = pitch / 2, glow = ctx.createRadialGradient(middle, top + high * 0.55, 0, middle, top + high * 0.55, Math.hypot(broad, high) * 0.56);
    glow.addColorStop(0, shade(colour, 0.2)); glow.addColorStop(0.55, colour); glow.addColorStop(1, shade(colour, -0.42));
    ctx.save();
    ctx.beginPath(); ctx.rect(left, top, broad, high); ctx.clip();
    ctx.fillStyle = glow; ctx.fillRect(left, top, broad, high);
    const far = Math.max(broad, high) * 2, many = Math.ceil(far / pitch), lines = new Path2D();
    for (let n = -many; n <= many; n++) for (const way of [1, -1]) { lines.moveTo(middle + n * pitch, top); lines.lineTo(middle + n * pitch + way * far, top + far); }
    for (const [ink, wide] of [['rgb(40 18 8 / 0.28)', 2], ['rgb(226 180 92 / 0.36)', 0.9]]) { ctx.strokeStyle = ink; ctx.lineWidth = wide; ctx.stroke(lines); }
    ctx.fillStyle = 'rgb(232 192 108 / 0.42)'; // pale: the dragon stands before it
    for (let row = 0; top + row * half <= bottom + half; row++) for (let n = -many; n <= many; n++) {
        const x = middle + (n + (row % 2 ? 0 : 0.5)) * pitch, y = top + row * half;
        if (x < left - half || x > right + half) continue;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { ctx.beginPath(); ctx.ellipse(x + dx * pitch * 0.1, y + dy * pitch * 0.1, pitch * (dx ? 0.075 : 0.045), pitch * (dx ? 0.045 : 0.075), 0, 0, 7); ctx.fill(); }
    }
    ctx.restore();
}

/** The frame of a picture: patterned corners beside its bow, a painted bar between two lines of gold, a golden square at every corner. colours: [the main one, another]; broad: px */
export function drawFrame(ctx, box, arch, colours, broad) {
    const { left, top, right, bottom } = box, { up, down } = bowOf(box, arch), bow = `M${left} ${top + arch}${up}${down}`;
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.save(); ctx.clip(new Path2D(`${bow}L${right} ${top}L${left} ${top}Z`));
    drawGround(ctx, { left, top, right, bottom: top + arch }, colours, broad * 1.25);
    ctx.restore();
    for (const [wide, ink] of [[broad * 0.6, INK], [broad * 0.42, sheet(ctx, { ...box, bottom: top + arch })]]) { ctx.lineWidth = wide; ctx.strokeStyle = ink; ctx.stroke(new Path2D(bow)); } // the bow itself: a line of gold
    ctx.lineJoin = 'miter';
    for (const [wide, ink] of [[broad + 1.6, INK], [broad, sheet(ctx, box)], [broad - 3.4, INK], [broad - 4.6, colours[0]]]) { ctx.lineWidth = wide; ctx.strokeStyle = ink; ctx.strokeRect(left, top, right - left, bottom - top); }
    // the bar changes its colour from piece to piece, with white dots along it
    for (const [x, y, dx, dy, long] of [[left, top, 1, 0, right - left], [left, bottom, 1, 0, right - left], [left, top, 0, 1, bottom - top], [right, top, 0, 1, bottom - top]]) {
        const pieces = Math.max(3, 2 * Math.round(long / 110) + 1), piece = long / pieces;
        ctx.lineWidth = broad - 4.6; ctx.strokeStyle = colours[1];
        ctx.beginPath();
        for (let n = 1; n < pieces; n += 2) { ctx.moveTo(x + dx * piece * n, y + dy * piece * n); ctx.lineTo(x + dx * piece * (n + 1), y + dy * piece * (n + 1)); }
        ctx.stroke();
        ctx.lineWidth = 1.1; ctx.strokeStyle = INK;
        ctx.beginPath();
        for (let n = 1; n < pieces; n++) { const at = piece * n, h = (broad - 4) / 2; ctx.moveTo(x + dx * at - dy * h, y + dy * at - dx * h); ctx.lineTo(x + dx * at + dy * h, y + dy * at + dx * h); }
        ctx.stroke();
        ctx.fillStyle = 'rgb(255 246 224 / 0.8)';
        const dots = Math.round(long / 7);
        for (let n = 1; n < dots; n++) { ctx.beginPath(); ctx.arc(x + dx * long * n / dots, y + dy * long * n / dots, n % 2 ? 0.95 : 0.6, 0, 7); ctx.fill(); }
    }
    for (const [x, y] of [[left, top], [right, top], [left, bottom], [right, bottom]]) {
        const half = broad * 0.72;
        ctx.fillStyle = gold(ctx, x - half, y, half); ctx.strokeStyle = INK; ctx.lineWidth = 0.9;
        ctx.beginPath(); ctx.rect(x - half, y - half, half * 2, half * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = colours[0];
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { ctx.beginPath(); ctx.arc(x + dx * half * 0.4, y + dy * half * 0.4, half * 0.33, 0, 7); ctx.fill(); }
        ctx.fillStyle = '#f9e7a4'; ctx.beginPath(); ctx.arc(x, y, half * 0.24, 0, 7); ctx.fill();
    }
    ctx.restore();
}

// Wind, clouds, leaves and sparks around the dragon. A fixed stock of particles is used again and again.
import { sheet } from './art.js';

const TAU = Math.PI * 2;
const STOCK = 56, STREAKS = 16;

const drawn = (size, paint) => { const canvas = sheet(size, size), ctx = canvas.getContext('2d'); ctx.translate(size / 2, size / 2); ctx.scale(size / 100, size / 100); ctx.lineCap = ctx.lineJoin = 'round'; paint(ctx); return canvas; };

export function prepareEffects() {
    const star = (fill, line) => drawn(64, (ctx) => {
        const glow = ctx.createRadialGradient(0, 0, 6, 0, 0, 48);
        glow.addColorStop(0, 'rgb(255 247 190 / 0.95)');
        glow.addColorStop(1, 'rgb(255 236 150 / 0)');
        ctx.fillStyle = glow;
        ctx.fillRect(-50, -50, 100, 100);
        ctx.beginPath();
        for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 15 : 33; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
        ctx.closePath();
        ctx.fillStyle = fill;
        ctx.fill();
        ctx.strokeStyle = line;
        ctx.lineWidth = 5;
        ctx.stroke();
        ctx.fillStyle = 'rgb(255 255 255 / 0.85)';
        ctx.beginPath();
        ctx.ellipse(-6, -9, 6, 4, -0.6, 0, TAU);
        ctx.fill();
    });
    const leaf = (fill, line) => drawn(40, (ctx) => { ctx.beginPath(); ctx.moveTo(-38, 8); ctx.quadraticCurveTo(-4, -40, 38, -8); ctx.quadraticCurveTo(4, 36, -38, 8); ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = line; ctx.lineWidth = 6; ctx.stroke(); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-36, 7); ctx.lineTo(24, -4); ctx.stroke(); });
    return {
        kinds: {
            star: star('#ffd23f', '#a5661a'),
            glint: drawn(40, (ctx) => { ctx.fillStyle = '#ffffff'; ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, r = i % 2 ? 9 : 46; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.fill(); }),
            leaf: leaf('#8fc766', '#47703a'), leaf2: leaf('#f0b04e', '#8f5a20'),
            heart: drawn(48, (ctx) => { ctx.beginPath(); ctx.moveTo(0, 34); ctx.bezierCurveTo(-60, -8, -30, -48, 0, -18); ctx.bezierCurveTo(30, -48, 60, -8, 0, 34); ctx.fillStyle = '#ff7f9c'; ctx.fill(); ctx.strokeStyle = '#9c2f4c'; ctx.lineWidth = 6; ctx.stroke(); }),
            puff: drawn(128, (ctx) => {
                for (const [x, y, r] of [[-22, 6, 25], [20, 8, 27], [0, -14, 28], [2, 16, 26]]) {
                    const soft = ctx.createRadialGradient(x, y, r * 0.35, x, y, r);
                    soft.addColorStop(0, 'rgb(255 255 255 / 0.98)');
                    soft.addColorStop(0.7, 'rgb(240 246 253 / 0.8)');
                    soft.addColorStop(1, 'rgb(226 238 250 / 0)');
                    ctx.fillStyle = soft;
                    ctx.beginPath();
                    ctx.arc(x, y, r, 0, TAU);
                    ctx.fill();
                }
            }),
        },
        shadow: drawn(96, (ctx) => { const soft = ctx.createRadialGradient(0, 0, 8, 0, 0, 48); soft.addColorStop(0, 'rgb(25 25 45 / 0.5)'); soft.addColorStop(0.55, 'rgb(25 25 45 / 0.32)'); soft.addColorStop(1, 'rgb(25 25 45 / 0)'); ctx.fillStyle = soft; ctx.fillRect(-50, -50, 100, 100); }),
        curl: drawn(128, (ctx) => { // a painted gust: two lines that roll up
            for (const [w, c] of [[8, 'rgb(120 175 215 / 0.35)'], [4.5, 'rgb(255 255 255 / 0.95)']]) {
                ctx.strokeStyle = c;
                ctx.lineWidth = w;
                ctx.beginPath();
                ctx.moveTo(-44, 22);
                ctx.bezierCurveTo(-10, 26, 34, 20, 34, -6);
                ctx.bezierCurveTo(34, -28, 6, -28, 8, -10);
                ctx.bezierCurveTo(9, 0, 22, -1, 21, -9);
                ctx.moveTo(-38, 36);
                ctx.bezierCurveTo(-12, 40, 6, 39, 26, 32);
                ctx.stroke();
            }
        }),
        bits: Array.from({ length: STOCK }, () => ({ life: 0, whole: 1, x: 0, y: 0, vx: 0, vy: 0, fall: 0, size: 1, grow: 0, turn: 0, spin: 0, back: false, kind: 'star' })),
        streaks: Array.from({ length: STREAKS }, (_, i) => ({ angle: (i / STREAKS) * TAU, far: 0.2 + (i % 7) / 7 })),
        next: 0,
    };
}

function put(effects, bit) {
    Object.assign(effects.bits[effects.next], { fall: 0, grow: 0, turn: 0, spin: 0, back: false }, bit, { whole: bit.life });
    effects.next = (effects.next + 1) % STOCK;
}

/** Right gate: sparks and hearts fly out. */
export function cheer(effects, x, y) {
    for (let i = 0; i < 22; i++) {
        const a = Math.random() * TAU, v = 90 + 190 * Math.random();
        put(effects, { kind: i % 5 === 0 ? 'heart' : i % 2 ? 'star' : 'glint', x: x + Math.cos(a) * 26, y: y + Math.sin(a) * 18, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.8 - 60, fall: 210, life: 0.7 + 0.5 * Math.random(), size: 16 + 14 * Math.random(), turn: a, spin: (Math.random() - 0.5) * 7 });
    }
}

/** Wrong gate: into a soft cloud, with a few leaves. */
export function soften(effects, x, y) {
    for (let i = 0; i < 14; i++) { // most of it behind the dragon, a few puffs before its feet
        const back = i < 9, a = back ? (i / 9) * TAU : Math.PI * (0.1 + 0.2 * (i - 9)), r = back ? 46 + 30 * Math.random() : 52;
        put(effects, { kind: 'puff', back, x: x + Math.cos(a) * r * 1.25, y: y + Math.sin(a) * r * 0.62 + 4, vx: Math.cos(a) * 26, vy: Math.sin(a) * 12 + 14, life: 1.1 + 0.6 * Math.random(), size: (back ? 78 : 54) + 36 * Math.random(), grow: 30 });
    }
    for (let i = 0; i < 9; i++) put(effects, { kind: i % 3 ? 'leaf' : 'leaf2', x: x + (Math.random() - 0.5) * 150, y: y - 40 * Math.random(), vx: (Math.random() - 0.5) * 130, vy: 10 + 50 * Math.random(), fall: 34, life: 1.3 + 0.7 * Math.random(), size: 15 + 7 * Math.random(), turn: Math.random() * TAU, spin: (Math.random() - 0.5) * 6 });
}

/** One spark caught. */
export function catchSpark(effects, x, y) {
    for (let i = 0; i < 4; i++) put(effects, { kind: 'glint', x: x + (Math.random() - 0.5) * 30, y: y - 16 * Math.random(), vx: (Math.random() - 0.5) * 120, vy: -60 - 80 * Math.random(), fall: 240, life: 0.45, size: 15, spin: 5 });
}

/** Lines of wind that shoot past while a gust carries the dragon; `strength` 0..1. */
export function drawWind(ctx, effects, view, strength, dt) {
    if (strength <= 0.02) return;
    const cx = view.width / 2, cy = view.horizon + 16, reach = Math.hypot(cx, view.height - cy);
    ctx.strokeStyle = '#ffffff';
    ctx.lineCap = 'round';
    for (const streak of effects.streaks) {
        streak.far += dt * (1.1 + streak.far * 2.2);
        if (streak.far > 1.15) { streak.far = 0.24 + 0.2 * Math.random(); streak.angle = Math.random() * TAU; }
        const a = streak.angle, from = streak.far * reach, to = from + 26 + 90 * streak.far * strength;
        ctx.globalAlpha = 0.55 * strength * Math.min(1, streak.far * 1.4);
        ctx.lineWidth = 1 + 2.6 * streak.far;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * from, cy + Math.sin(a) * from);
        ctx.lineTo(cx + Math.cos(a) * to, cy + Math.sin(a) * to);
        ctx.stroke();
    }
    ctx.globalAlpha = 1;
}

/** Moves and draws the particles; back: those behind the dragon, otherwise those in front of it. */
export function drawBits(ctx, effects, dt, back) {
    for (const bit of effects.bits) {
        if (bit.life <= 0 || bit.back !== back) continue;
        bit.life -= dt;
        bit.vy += bit.fall * dt;
        bit.x += bit.vx * dt;
        bit.y += bit.vy * dt;
        bit.size += bit.grow * dt;
        bit.turn += bit.spin * dt;
        const left = Math.max(0, bit.life / bit.whole), image = effects.kinds[bit.kind], cloud = bit.kind === 'puff';
        ctx.globalAlpha = cloud ? Math.min(1, left * 1.4) * 0.9 : Math.min(1, left * 2.5);
        const size = cloud ? bit.size : bit.size * (0.5 + 0.5 * Math.min(1, left * 2));
        if (bit.spin) { const c = Math.cos(bit.turn), s = Math.sin(bit.turn); ctx.save(); ctx.transform(c, s, -s, c, bit.x, bit.y); ctx.drawImage(image, -size / 2, -size / 2, size, size); ctx.restore(); }
        else ctx.drawImage(image, bit.x - size / 2, bit.y - size / 2, size, size);
    }
    ctx.globalAlpha = 1;
}

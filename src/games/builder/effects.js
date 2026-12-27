// Small flying things: drops, wood chips, petals, and rings on the water. A fixed number of them, reused.
// Only for the eye: nothing here has a say in what the bridge does.
const COUNT = 90;
const PETALS = ['#ff8fa8', '#ffd35c', '#8fd3f0', '#b6e07a', '#fff3d6'];

export function createEffects() {
    return { next: 0, list: Array.from({ length: COUNT }, () => ({ kind: '', x: 0, y: 0, vx: 0, vy: 0, left: 0, life: 1, size: 1, turn: 0, colour: '' })) };
}

function put(effects, kind, x, y, vx, vy, life, size, colour) {
    const each = effects.list[effects.next];
    effects.next = (effects.next + 1) % COUNT;
    Object.assign(each, { kind, x, y, vx, vy, left: life, life, size, turn: Math.random() * 6, colour });
}

const spread = (by) => (Math.random() - 0.5) * by;

export function splash(effects, x, y) {
    for (let i = 0; i < 38; i++) { const side = spread(2); put(effects, 'drop', x + side * 24, y, side * 120, (-120 - Math.random() * 200) * (1 - 0.45 * Math.abs(side)), 0.95, 1.8 + Math.random() * 3, i % 3 ? 'rgb(235 250 253)' : 'rgb(165 222 234)'); }
    for (let i = 0; i < 3; i++) put(effects, 'ring', x, y + 3, 0, 0, 1.1 + i * 0.35, 40 + i * 26, '');
}

/** A small splash: one piece of a load falls into the water. */
export function plop(effects, x, y) {
    for (let i = 0; i < 9; i++) { const side = spread(2); put(effects, 'drop', x + side * 9, y, side * 70, -90 - Math.random() * 110, 0.7, 1.5 + Math.random() * 2, 'rgb(225 246 250)'); }
    put(effects, 'ring', x, y + 3, 0, 0, 0.9, 22, '');
}

export function drip(effects, x, y) {
    put(effects, 'drop', x + spread(30), y, spread(30), 10, 0.7, 2 + Math.random() * 2, 'rgb(200 240 248)');
}

export function chips(effects, x, y) {
    for (let i = 0; i < 9; i++) put(effects, 'chip', x + spread(16), y + spread(8), spread(150), -40 - Math.random() * 110, 0.8, 4 + Math.random() * 5, i % 2 ? '#e3b278' : '#8f5c30');
}

export function petals(effects, x, y) {
    for (let i = 0; i < 34; i++) put(effects, 'petal', x + spread(120), y + spread(40), spread(120), -70 - Math.random() * 130, 1.9, 4 + Math.random() * 3.5, PETALS[i % PETALS.length]);
}

export function drawEffects(ctx, effects, dt, surface, flat) {
    for (const each of effects.list) {
        if (each.left <= 0) continue;
        each.left -= dt;
        const fade = Math.max(0, Math.min(1, (each.left / each.life) * 2));
        if (each.kind === 'ring') {
            const grown = 1 - each.left / each.life;
            ctx.globalAlpha = fade * 0.8;
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.ellipse(each.x, each.y, 8 + each.size * grown, (8 + each.size * grown) * flat, 0, 0, Math.PI * 2);
            ctx.stroke();
            continue;
        }
        each.vy += (each.kind === 'petal' ? 110 : 420) * dt;
        if (each.kind === 'petal') { each.vy *= 1 - 1.4 * dt; each.vx += Math.sin(each.left * 6 + each.turn) * 60 * dt; }
        each.x += each.vx * dt;
        each.y += each.vy * dt;
        each.turn += 5 * dt;
        if (each.y > surface && each.kind === 'drop' && each.vy > 0) each.left = 0;
        ctx.globalAlpha = fade;
        ctx.fillStyle = each.colour;
        ctx.beginPath();
        if (each.kind === 'drop') ctx.ellipse(each.x, each.y, each.size * 1.7, each.size * 0.8, Math.atan2(each.vy, each.vx), 0, Math.PI * 2);
        else ctx.ellipse(each.x, each.y, each.size, each.size * (each.kind === 'chip' ? 0.35 : 0.6), each.turn, 0, Math.PI * 2);
        ctx.fill();
    }
    ctx.globalAlpha = 1;
}

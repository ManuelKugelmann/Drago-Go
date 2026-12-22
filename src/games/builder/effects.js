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
    for (let i = 0; i < 26; i++) put(effects, 'drop', x + spread(50), y, spread(190), -90 - Math.random() * 210, 0.9, 2.5 + Math.random() * 4.5, i % 3 ? 'rgb(225 248 252)' : 'rgb(150 215 230)');
    for (let i = 0; i < 3; i++) put(effects, 'ring', x, y + 3, 0, 0, 1.1 + i * 0.35, 40 + i * 26, '');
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

export function drawEffects(ctx, effects, dt, surface) {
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
            ctx.ellipse(each.x, each.y, 8 + each.size * grown, (8 + each.size * grown) * 0.22, 0, 0, Math.PI * 2);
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
        if (each.kind === 'drop') ctx.arc(each.x, each.y, each.size, 0, Math.PI * 2);
        else ctx.ellipse(each.x, each.y, each.size, each.size * (each.kind === 'chip' ? 0.35 : 0.6), each.turn, 0, Math.PI * 2);
        ctx.fill();
    }
    ctx.globalAlpha = 1;
}

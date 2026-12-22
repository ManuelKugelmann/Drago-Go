import { SIZE } from './brush.js';

/** Clouds: how much of one there is, black to white. Heaps of soft puffs, more of them along the foot. */
export function sky({ ctx, between, at }) {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, SIZE, SIZE);
    for (let i = 0; i < 9; i++) {
        const x = between(0, SIZE), y = between(0, SIZE), wide = between(40, 105);
        const puffs = Array.from({ length: 16 }, () => { const s = between(-1, 1); return [s * wide, -Math.abs(between(0, 1)) * wide * 0.5 * (1 - s * s), between(0.16, 0.36) * wide * (1.1 - 0.6 * Math.abs(s))]; });
        at(x, y, wide * 1.6, () => {
            for (const [px, py, r] of puffs) {
                const soft = ctx.createRadialGradient(px, py, r * 0.15, px, py, r);
                soft.addColorStop(0, 'rgba(255, 255, 255, 0.6)');
                soft.addColorStop(0.65, 'rgba(255, 255, 255, 0.3)');
                soft.addColorStop(1, 'rgba(255, 255, 255, 0)');
                ctx.fillStyle = soft;
                ctx.fillRect(px - r, py - r, r * 2, r * 2);
            }
        });
    }
}

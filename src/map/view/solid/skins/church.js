import { SIZE, dabs, tone, wash } from './brush.js';

/** The wall of a church: four bays with a tall pointed window each, buttresses between them, a ledge at the top. It is drawn taller than wide: a bay is narrow. */
export function church(paper, glass) {
    const { ctx, between } = paper, bay = SIZE / 4;
    wash(paper, 18, 0.07, 0.4);
    dabs(paper, 260, { length: [14, 34], width: [6, 12], light: [0.93, 1.07], warm: [-0.2, 0.45], alpha: 0.45, wild: 0.25, follow: 0 });
    const arch = (pen, x, top, foot, half, by) => {
        const shoulder = top + 96;
        pen.beginPath(); pen.moveTo(x - half - by, foot + by * 2);
        pen.lineTo(x - half - by, shoulder); pen.quadraticCurveTo(x - half - by, top + 26 - by * 2, x, top - by * 3); pen.quadraticCurveTo(x + half + by, top + 26 - by * 2, x + half + by, shoulder);
        pen.lineTo(x + half + by, foot + by * 2); pen.closePath(); pen.fill();
    };
    const panes = ['#5b7fa8', '#6f98b8', '#4e6f9c', '#b0625c', '#d6a85a', '#6d9a80'];
    for (let col = 0; col < 4; col++) {
        const x = (col + 0.5) * bay, top = 92, foot = 388, half = 21;
        ctx.fillStyle = tone(0.78, 0.2, 0.7); arch(ctx, x + 2, top, foot, half, 9);
        ctx.fillStyle = tone(1.15, 0.2); arch(ctx, x, top, foot, half, 7);
        ctx.fillStyle = 'rgba(62, 84, 108, 1)'; arch(ctx, x, top, foot, half, 0);
        glass.fillStyle = '#fff'; arch(glass, x, top, foot, half, 0);
        // coloured panes, only inside the window
        ctx.save();
        ctx.beginPath(); ctx.rect(x - half, top + 60, half * 2, foot - top - 60); ctx.clip();
        for (let row = 0; row < 10; row++) {
            for (let part = 0; part < 4; part++) {
                ctx.globalAlpha = between(0.65, 0.95);
                ctx.fillStyle = panes[Math.floor(between(0, 1) ** 1.6 * panes.length)];
                ctx.fillRect(x - half + part * 10.5 + 0.5, top + 62 + row * 24, 9.5, 21);
            }
        }
        ctx.restore();
        // the stone in it
        for (const pen of [ctx, glass]) {
            pen.fillStyle = pen === ctx ? tone(1.12, 0.15) : '#000';
            pen.fillRect(x - 2, top + 40, 4, foot - top - 40);
            for (const y of [top + 84, top + 180]) pen.fillRect(x - half, y, half * 2, 6);
        }
        ctx.fillStyle = tone(0.74, 0.2, 0.6); ctx.fillRect(x - half - 8, foot + 22, half * 2 + 16, 10);
        ctx.fillStyle = tone(1.16, 0.2); ctx.fillRect(x - half - 10, foot + 10, half * 2 + 20, 14);
        // the buttress to its left, half of it on either side of the edge
        for (const at of col ? [col * bay] : [0, SIZE]) {
            ctx.fillStyle = tone(0.8, 0.1, 0.55); ctx.fillRect(at + 9, 56, 7, SIZE - 56);
            ctx.fillStyle = tone(1.1, 0.25); ctx.fillRect(at - 10, 60, 20, SIZE - 60);
            ctx.fillStyle = tone(1.2, 0.3); ctx.fillRect(at - 13, 50, 26, 16);
        }
    }
    ctx.fillStyle = tone(1.14, 0.25); ctx.fillRect(0, 0, SIZE, 24);
    ctx.fillStyle = tone(0.76, 0.15, 0.6); ctx.fillRect(0, 24, SIZE, 9);
    ctx.fillStyle = tone(0.9, 0.1, 0.8); ctx.fillRect(0, SIZE - 34, SIZE, 34);
    ctx.fillStyle = tone(1.12, 0.2); ctx.fillRect(0, SIZE - 42, SIZE, 9);
}

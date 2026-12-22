// The brushes the surfaces of the 3D map are painted with. A paper is { canvas, ctx, rnd, between, at }: a square whose edges meet.
// Middle grey leaves the colour of the map as it is, lighter and darker, warmer and colder paint shifts it.
import { canvasOf } from '../../../drawn.js';
import { SKIN_PX as SIZE, WALL_LIGHT } from '../../../three/surfaces.js';

export { SIZE };
export const TAU = Math.PI * 2;

function randomFrom(seed) {
    let state = seed;
    return () => {
        state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
        return state / 4294967296;
    };
}

/** A tone around middle grey. light 1 = unchanged; warm -1..1 = from blue to golden. */
export const tone = (light, warm = 0, alpha = 1) => {
    const part = (by) => Math.round(Math.min(255, Math.max(0, 128 * light * (1 + warm * by))));
    return `rgba(${part(0.16)}, ${part(0.05)}, ${part(-0.22)}, ${alpha})`;
};

/** The colour a thing on a wall has of its own, whatever colour the wall is: '#rrggbb', lighter or darker by a factor. */
export const own = (hex, light = 1, alpha = 1) => `rgba(${[1, 3, 5].map((i) => Math.round(Math.min(255, (parseInt(hex.slice(i, i + 2), 16) * light) / WALL_LIGHT))).join(', ')}, ${alpha})`;

/** A canvas whose edges meet: what is painted over one edge comes in at the other. */
export function board(seed) {
    const [canvas, ctx] = canvasOf(SIZE, SIZE);
    ctx.fillStyle = tone(1);
    ctx.fillRect(0, 0, SIZE, SIZE);
    ctx.lineCap = ctx.lineJoin = 'round';
    const rnd = randomFrom(seed), between = (a, b) => a + rnd() * (b - a);
    /** paint(): draws around 0, 0. reach: how far it goes from there. */
    const at = (x, y, reach, paint) => {
        for (const ox of [-SIZE, 0, SIZE]) {
            for (const oy of [-SIZE, 0, SIZE]) {
                if (x + ox < -reach || y + oy < -reach || x + ox > SIZE + reach || y + oy > SIZE + reach) continue;
                ctx.save();
                ctx.translate(x + ox, y + oy);
                paint();
                ctx.restore();
            }
        }
    };
    return { canvas, ctx, rnd, between, at };
}

/** Large soft washes under the dabs: no surface is one flat colour. */
export function wash({ ctx, between, at }, count, light, warm) {
    for (let i = 0; i < count; i++) {
        const r = between(50, 130), color = [1 + between(-light, light), between(-warm, warm)];
        const x = between(0, SIZE), y = between(0, SIZE), flat = between(0.5, 1), turned = between(0, TAU);
        at(x, y, r, () => {
            ctx.rotate(turned);
            ctx.scale(1, flat);
            const soft = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
            soft.addColorStop(0, tone(...color, 0.55));
            soft.addColorStop(1, tone(...color, 0));
            ctx.fillStyle = soft;
            ctx.fillRect(-r, -r, r * 2, r * 2);
        });
    }
}

/** One tapered brush dab along the x axis. */
export function dab(ctx, length, width) {
    ctx.beginPath();
    ctx.moveTo(-length / 2, 0);
    ctx.quadraticCurveTo(-length * 0.1, -width, length / 2, 0);
    ctx.quadraticCurveTo(-length * 0.1, width, -length / 2, 0);
    ctx.fill();
}

/** Which way the brush moves at a place: slow curves that close at the edges, so the dabs lie in swathes. */
export const swathe = (x, y) => 0.9 * Math.sin((x / SIZE) * TAU + 1.3 * Math.sin((y / SIZE) * TAU)) + 0.7 * Math.cos((y / SIZE) * TAU + 0.8);

/** follow: how much the dabs lie in swathes (0 = all the same way). */
export function dabs(paper, count, { length, width, light, warm = [0, 0], alpha = 0.8, turn = 0, wild = 0.4, follow = 1 }) {
    const { ctx, between, at } = paper;
    for (let i = 0; i < count; i++) {
        const x = between(0, SIZE), y = between(0, SIZE), l = between(...length), w = between(...width);
        const color = tone(between(...light), between(...warm), alpha), angle = turn + follow * swathe(x, y) + between(-wild, wild);
        at(x, y, l, () => { ctx.rotate(angle); ctx.fillStyle = color; dab(ctx, l, w); });
    }
}

// The tower of an old temple: slender stages, one on the other, each narrower than the one below, with a cornice of hewn stone and a ledge of tiles where it steps back, pinnacles at the
// corners and a long needle on top. Pure.
import { GABLE, HEWN } from './marks.js';
import { widened } from './rings.js';
import { TOWER_ROOFS, centre, outwards, towerRoof } from './roof.js';
import { CHURCH, SURFACE } from './surfaces.js';
import { walls, windows } from './walls.js';

/** The stages: how wide they are, as a share of the lowest, and where they end, as a share of the whole height. A turret on a ridge has one only. */
const STAGES = [[1, 0.46], [0.74, 0.66], [0.5, 0.79]], TURRET = [[1, 0.5]], TURRET_M = 3;
/** It stands taller than the towers of our days. */
export const TALLER = 1.14;
/** The cornice: how far it stands out, how high it is; the ledge rises so much for every metre inwards. */
const CORNICE = { out: 0.34, high: 0.75, under: 0.45 }, LEDGE = 0.55;
/** How wide the wall around one opening of the upper stages is, metres; a stage has so many sides. */
const BAY_M = 1.7, SIDES = 8;
/** As shares: how wide of the tower, how high of the whole. */
const PINNACLE = { wide: 0.13, high: 0.075, tip: 0.085, in: 0.9 };
const PALE = [0.92, 0.88, 0.80];

/** How high the stages are for a tower from base to top that is so wide. -> { high: all of it, stages: [{ wide: a share, from, to }], above: base } */
export function stagesOf(base, top, wide) {
    const high = (top - base) * TALLER;
    let from = base;
    return { high, stages: (wide < TURRET_M ? TURRET : STAGES).map(([share, to]) => { const stage = { wide: share, from, to: base + high * to }; from = stage.to; return stage; }) };
}

/** A band from one ring up to another with as many corners. */
function band(builder, low, z0, high, z1, color, tiles) {
    low.forEach(([x, y], i) => {
        const k = (i + 1) % low.length, a = [x, y, 0], b = [...low[k], 0], c = [...high[k], z1 - z0], d = [...high[i], z1 - z0];
        outwards(builder, [a, b, c], z0, color, tiles);
        outwards(builder, [a, c, d], z0, color, tiles);
    });
}

/** outline: against the clock. look: { wall, facade, trim, roof, tiles, … } as addHouse() in house.js has them. */
export function templeTower(builder, outline, base, top, look) {
    const [x, y] = centre(outline), side = Math.sqrt(Math.abs(outline.reduce((sum, [px, py], i) => { const [qx, qy] = outline[(i + 1) % outline.length]; return sum + (px * qy - qx * py) / 2; }, 0)));
    const { high, stages } = stagesOf(base, top, side), stone = look.wall.map((part, n) => part * 0.4 + PALE[n] * 0.6), turned = Math.atan2(outline[1][1] - outline[0][1], outline[1][0] - outline[0][0]);
    const hewn = () => { builder.mark(look.trim, HEWN, GABLE, 0); };
    const round = (wide) => Array.from({ length: SIDES }, (_, i) => { const turn = turned + ((i + 0.5) / SIDES) * 2 * Math.PI, far = (side * wide) / 2 / Math.cos(Math.PI / SIDES); return [x + Math.cos(turn) * far, y + Math.sin(turn) * far]; });
    let ring = outline;
    stages.forEach(({ wide, from, to }, n) => {
        ring = n ? round(wide) : outline;
        walls(builder, ring, from, to, { ...look, wall: stone, church: true, bay: n ? BAY_M : CHURCH.bay }, Math.max(1, windows(to - from, CHURCH.storey)));
        const out = widened(ring, CORNICE.out), up = to + CORNICE.high - CORNICE.under;
        for (const [low, z0, over, z1] of [[ring, to - CORNICE.under, out, to], [out, to, out, up]]) {
            low.forEach((p, i) => {
                const k = (i + 1) % low.length, long = Math.hypot(low[k][0] - p[0], low[k][1] - p[1]), first = builder.count, bright = z0 === to ? 1.06 : 0.82;
                builder.paint(look.facade);
                hewn();
                for (const [q, u, z] of [[p, 0, z0], [low[k], long, z0], [over[k], long, z1], [over[i], 0, z1]]) builder.vertex(q[0], q[1], z, u, z, ...stone.map((part) => part * bright));
                builder.triangle(first, first + 1, first + 2);
                builder.triangle(first, first + 2, first + 3);
            });
        }
        if (n === stages.length - 1) {
            towerRoof(builder, out, TOWER_ROOFS.needle, up, base + high - up, look.roof, look.tiles);
            return;
        }
        // the ledge runs up to the middle, inside the next stage
        const far = side * wide * 0.5 * LEDGE;
        out.forEach((p, i) => outwards(builder, [[...p, 0], [...out[(i + 1) % out.length], 0], [x, y, far]], up, look.roof, look.tiles, far));
        if (n || outline.length > 6) return;
        for (const [px, py] of outline) {
            const half = (side * PINNACLE.wide) / 2, at = [x + (px - x) * PINNACLE.in, y + (py - y) * PINNACLE.in], foot = [[-half, -half], [half, -half], [half, half], [-half, half]].map(([a, b]) => [at[0] + a * Math.cos(turned) - b * Math.sin(turned), at[1] + a * Math.sin(turned) + b * Math.cos(turned)]);
            const shoulder = up + high * PINNACLE.high;
            band(builder, foot, up - 0.2, foot, shoulder, stone, SURFACE.plain);
            towerRoof(builder, widened(foot, 0.12), TOWER_ROOFS.spire, shoulder, high * PINNACLE.tip, look.roof, look.tiles);
        }
    });
}

/** The same tower as plain boxes with a tip, as it is seen from far away: box: { x, y, turn, wide, … } as simple-house.js makes them. */
export function templeAfar(box, base, top, tone) {
    const { high, stages } = stagesOf(base, top, box.wide);
    return stages.map(({ wide, to }, n) => ({ ...box, wide: box.wide * wide, long: box.wide * wide, wall: to, roof: n === stages.length - 1 ? base + high - to : box.wide * wide * 0.35, ridge: 0, tone, tall: true }));
}

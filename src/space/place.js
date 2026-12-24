// Where a body finds room among what stands there already, and how it has to turn to pass along a way. Pure.
import { gapBetween, nearby, reachOf } from './gap.js';
import { posed } from './solids.js';

const ROUND = 2 * Math.PI, NEARLY = 1e-9;
/** The angle between two headings, 0 .. half a turn. */
export const turnBetween = (a, b) => { const way = Math.abs(a - b) % ROUND; return Math.min(way, ROUND - way); };

/**
 * body: solids round its own foot point (solids.js). wished: { at: [x, y, z], heading = 0 }. standing: the solids of the scene.
 * freedom:
 *   step, reach   it may be moved over the ground (x and z, never up or down) in steps of `step`, as far as `reach`; without them it stays
 *   turns         by how much its heading may differ from the wished one (radians), [0]: not at all
 *   clear         the room it wants round itself
 *   cost(dx, dz, turn)   what a place costs. Without one: the way to it, and any turn less than a step, so it turns before it moves.
 * -> { at, heading, room } of the cheapest place with room (the wished one when that is free), null where there is none.
 * room: how much is left round it there, Infinity where nothing stands within its reach.
 */
export function place(body, wished, standing, { step = 0, reach = 0, turns = [0], clear = 0, cost } = {}) {
    const worth = cost ?? ((dx, dz, turn) => Math.hypot(dx, dz) + (turnBetween(turn, 0) / Math.PI) * (step || 1) * 0.9);
    const steps = step > 0 ? Math.floor(reach / step + NEARLY) : 0, tries = [];
    for (let i = -steps; i <= steps; i++) for (let j = -steps; j <= steps; j++) {
        const dx = i * step, dz = j * step;
        if (Math.hypot(dx, dz) <= reach + NEARLY) for (const turn of turns) tries.push({ dx, dz, turn, cost: worth(dx, dz, turn) });
    }
    tries.sort((a, b) => a.cost - b.cost); // of two that cost the same the first stays first: the same answer every time
    const near = nearby(standing, wished.at, reach + reachOf(body) + Math.max(0, clear)); // what stands farther off cannot be met
    for (const { dx, dz, turn } of tries) {
        const at = [wished.at[0] + dx, wished.at[1], wished.at[2] + dz], heading = (wished.heading ?? 0) + turn;
        const room = gapBetween(posed(body, at, heading), near);
        if (room >= clear) return { at, heading, room };
    }
    return null;
}

/** With which of these headings the body has room at a point. */
export const freeHeadings = (body, at, standing, { headings, clear = 0 }) => headings.filter((heading) => gapBetween(posed(body, at, heading), standing) >= clear);

/**
 * How a long body turns to pass along a way: way: its points [x, y, z]; headings: those it may take; wished: the one it likes
 * best, a number or wished(index of the point); steady: how much it dislikes turning between two points, against not looking
 * the way it likes. -> a heading for every point; null at a point where it has no room whichever way it turns.
 */
export function steer(body, way, standing, { headings, wished = 0, clear = 0, steady = 1 }) {
    let before = [];
    const rows = way.map((at, index) => {
        const liked = typeof wished === 'function' ? wished(index) : wished;
        before = freeHeadings(body, at, standing, { headings, clear }).map((heading) => {
            let cost = 0, from = -1;
            before.forEach((one, k) => { const sum = one.cost + steady * turnBetween(heading, one.heading); if (from < 0 || sum < cost) { cost = sum; from = k; } });
            return { heading, cost: cost + turnBetween(heading, liked), from };
        });
        return before;
    });
    const taken = way.map(() => null);
    for (let index = way.length - 1, pick = -1; index >= 0; index--) {
        const row = rows[index];
        if (!row.length) { pick = -1; continue; }
        if (pick < 0) pick = row.reduce((best, one, k) => (one.cost < row[best].cost ? k : best), 0);
        taken[index] = row[pick].heading;
        pick = row[pick].from;
    }
    return taken;
}

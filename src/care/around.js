// The dragon goes round the beds, not over them: the shortest way from place to place along their corners. Pure. Beds: plots.js.
import { FIELD, cornersOf, within } from './plots.js';

const AIR = 0.3, CORNER = 0.42; // metres: so far it keeps from a bed; so far beside a corner it turns
const long = ([ax, az], [bx, bz]) => Math.hypot(bx - ax, bz - az);

/** Whether a straight way crosses a bed (with the air round it). */
export function crosses(plot, from, to) {
    const many = Math.max(1, Math.ceil(long(from, to) / 0.15));
    for (let i = 1; i < many; i++) if (within(plot, [0, 1].map((n) => from[n] + ((to[n] - from[n]) * i) / many), AIR - 0.02)) return true;
    return false;
}
const inField = ([x, z]) => Math.abs(x) <= FIELD.wide / 2 + 1 && Math.abs(z) <= FIELD.deep / 2 + 1;

/** from, to: [x, z]. -> the places it goes through, both ends with them; where no way leads round, straight on */
export function wayRound(plots, from, to) {
    const free = (a, b) => !plots.some((plot) => crosses(plot, a, b));
    if (free(from, to)) return [from, to];
    const places = [from, to, ...plots.flatMap((plot) => cornersOf(plot, CORNER)).filter((at) => inField(at) && !plots.some((plot) => within(plot, at, AIR)))];
    const far = places.map((_, i) => (i ? Infinity : 0)), before = [], open = new Set(places.keys());
    while (open.size) {
        const here = [...open].reduce((best, i) => (far[i] < far[best] ? i : best));
        if (here === 1 || far[here] === Infinity) break;
        open.delete(here);
        for (const next of open) {
            const sum = far[here] + long(places[here], places[next]);
            if (sum < far[next] && free(places[here], places[next])) { far[next] = sum; before[next] = here; }
        }
    }
    if (far[1] === Infinity) return [from, to];
    const way = [];
    for (let at = 1; at !== undefined; at = before[at]) way.unshift(places[at]);
    return way;
}

/** Where it stands to work at a bed: behind it, so that nothing of it is hidden by the dragon or by what it says; else beside it or before it, where nothing else lies, as near as can be to where it is now. */
export function standAt(plots, plot, from) {
    const angle = (plot.turn * Math.PI) / 180, [cos, sin] = [Math.cos(angle), Math.sin(angle)], beside = plot.wide / 2 + 0.75, before = plot.deep / 2 + 0.7;
    const spots = [[0, -before], [-beside, 0.2], [beside, 0.2], [0, before]].map(([u, v]) => [plot.x + u * cos - v * sin, plot.z + u * sin + v * cos]);
    const free = spots.filter((at) => inField(at) && !plots.some((one) => within(one, at, AIR)));
    return free.includes(spots[0]) ? spots[0] : (free.length ? free : spots).reduce((best, at) => (long(at, from) < long(best, from) ? at : best));
}

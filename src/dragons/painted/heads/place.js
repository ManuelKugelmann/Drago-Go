// Turns the sockets of a head (data/dragonHeads.js) into places in one painting. Pure. Places in px, directions in degrees: 0 to the right, 90 up.
import { GROWN, MISSING, SOCKETS } from '../../../data/dragonHeads.js';
import { QUARTER_HEADS } from '../../../data/dragonQuarterHeads.js';
import { SKULLS } from '../../../data/dragonSkulls.js';

const SOCKETS_OF = { pair: ['near', 'far'], one: ['brow'], shield: ['shield'], cap: ['cap'], fringe: ['fringe'] };
const FINE = 10, EVEN = 80; // so many steps from one measured point to the next; so many on the whole line
export const TURNED = ['front', 'halfBack', 'back'];

/** The line of the skull through its measured points, rounded (Catmull-Rom), as EVEN places equally far from each other. */
export function lineThrough(points) {
    const all = [];
    for (let i = 0; i < points.length - 1; i++) {
        const [a, b, c, d] = [points[i - 1] ?? points[i], points[i], points[i + 1], points[i + 2] ?? points[i + 1]];
        for (let step = 0; step < FINE; step++) {
            const t = step / FINE;
            all.push([0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3)));
        }
    }
    all.push(points.at(-1));
    const far = [0];
    for (let i = 1; i < all.length; i++) far.push(far[i - 1] + Math.hypot(all[i][0] - all[i - 1][0], all[i][1] - all[i - 1][1]));
    let i = 0;
    return Array.from({ length: EVEN + 1 }, (_, k) => {
        const wanted = (far.at(-1) * k) / EVEN;
        while (i < all.length - 2 && far[i + 1] < wanted) i++;
        const t = (wanted - far[i]) / (far[i + 1] - far[i]);
        return [0, 1].map((axis) => all[i][axis] + (all[i + 1][axis] - all[i][axis]) * t);
    });
}

/** A head in one painting: a cell, a turned view, or 'quarter', the head that looks at the child half from the side. -> { line, wide: its chord, turned: seen from the front or from behind, sockets, spot(along, deep): { at, out } with deep in chords and out the direction straight outwards }, null: nothing can grow here */
export function headOf(species, picture) {
    const points = picture === 'quarter' ? QUARTER_HEADS[species]?.line : SKULLS[species]?.[picture];
    if (!points) return null;
    const line = lineThrough(points), last = line.length - 1, wide = Math.hypot(line[last][0] - line[0][0], line[last][1] - line[0][1]);
    const spot = (along, deep = 0) => {
        const i = Math.min(last - 1, Math.max(0, Math.floor(along * last))), t = along * last - i, [a, b] = [line[i], line[i + 1]], [before, after] = [line[Math.max(0, i - 4)], line[Math.min(last, i + 5)]];
        const far = Math.hypot(after[0] - before[0], after[1] - before[1]), x = -(after[1] - before[1]) / far, y = (after[0] - before[0]) / far;
        return { at: [a[0] + (b[0] - a[0]) * t - x * deep * wide, a[1] + (b[1] - a[1]) * t - y * deep * wide], out: (Math.atan2(-y, x) * 180) / Math.PI };
    };
    const turned = TURNED.includes(picture), sockets = { ...(SOCKETS[picture] ?? SOCKETS.side) };
    for (const part of MISSING[species] ?? []) for (const name of SOCKETS_OF[part]) delete sockets[name];
    return { line, wide, spot, turned, sockets };
}

/** The head this kind starts from, for a dragon that has none of the sets; undefined where the painted horns cannot be taken off. */
export const baseFor = (species) => (SKULLS[species] ? Object.keys(GROWN).find((name) => GROWN[name].base) : undefined);

/** Whether this grows on this head, wholly or in part. The base is a head without anything where it has no sockets. */
export const growsOn = (species, name) => Boolean(SKULLS[species]) && Object.hasOwn(GROWN, name ?? '') && (Boolean(GROWN[name].base) || Object.keys(SOCKETS_OF).some((part) => GROWN[name][part] && !MISSING[species]?.includes(part)));

/** The names of all sets that can grow whole on this head (GROWN). */
export const grownFor = (species) => (SKULLS[species] ? Object.keys(GROWN).filter((name) => !GROWN[name].base && !GROWN[name].own && !MISSING[species]?.some((part) => GROWN[name][part])) : []);

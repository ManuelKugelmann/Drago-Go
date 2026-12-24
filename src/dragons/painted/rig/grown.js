// Where a dragon in one of the whole paintings of the sheet (sitting, lying, hungry) is rounder, slimmer, larger or somewhere else than painted: its build, its age and its shape. Pure.
import { swell } from '../body.js';
import { headSize } from '../headSize.js';
import { ON_HEAD, placesOf } from '../shape.js';
import { foldedOf, wingPlaces } from '../wings.js';

const HERE = [0, 0], NECK_CARRIES = { horn: 1, eye: 1, snout: 1, chin: 1, nape: 0.3 }, HIP = 0.2; // which points go up with a longer neck; where the legs end, share of a cell
const stayInside = ({ move: [, down] = HERE, ...spot }) => ({ ...spot, move: [0, down] }); // a lying dragon fills the picture from side to side

/**
 * boxes, points: of the species. own: { body, spots, snout } as for drawRig. share: of a cell, per px of the painting its parts were cut from.
 * -> { put: (cell, [x from the middle of the figure, y from its lower edge, shares of a cell]) => where that goes, grown: the points of every pose on this dragon }
 */
export function grownOf(boxes, points, { body, spots, snout }, share) {
    const puts = Object.fromEntries(Object.entries(points).map(([cell, known]) => {
        const { eye, nape, chin = nape, haunch, chest = haunch } = known, [l, , r, b] = boxes[cell];
        const at = ([x, y], [u, v]) => [(x + u - l - r) / 2, (y + v) / 2 - b], spotAt = (name) => known[name] && at(known[name], known[name]);
        const all = cell === 'sleep' ? [...spots, ...snout].map(stayInside) : [...spots, ...snout], onHead = placesOf(all.filter(({ at: name }) => ON_HEAD.has(name)), spotAt);
        const rounder = [[...at(haunch, chest), 0.21, body.belly], ...placesOf(all.filter(({ at: name }) => !ON_HEAD.has(name)), spotAt), ...wingPlaces(cell, known, body.wings * foldedOf(body.wingShape)).map(([x, y, ...how]) => [...at([x, y], [x, y]), ...how])];
        const head = spotAt('eye'), still = cell === 'sleep' ? [head[0], spotAt('chin')?.[1] ?? head[1]] : head; // lying its chin stays on the ground
        const size = headSize({ at: head, still, neck: at(nape, chin), share: body.head, lift: cell === 'sleep' || cell === 'stand' ? 0 : -body.neck * share, round: (point) => swell(point, rounder) });
        const goes = (point) => size(swell(point, onHead)), [, ground] = goes([spotAt(known.foot ? 'foot' : 'belly')?.[0] ?? 0, 0]); // whatever its build: what it sits or lies on stays on the ground
        return [cell, (point) => { const [x, y] = goes(point); return [x, y - ground]; }];
    }));
    const put = (cell, point) => puts[cell](point);
    // Its build and its age move the points, so the two pictures meet halfway. Standing its legs and its neck do that (pose.js).
    const grown = Object.fromEntries(Object.entries(points).map(([cell, known]) => {
        const [l, , r, b] = boxes[cell], middle = (l + r) / 2;
        return [cell, Object.fromEntries(Object.entries(known).map(([name, [x, y]]) => {
            const [u, v] = put(cell, [x - middle, y - b]);
            const up = cell === 'stand' ? share * (body.neck * (NECK_CARRIES[name] ?? 0) - body.short * Math.min(1, -v / HIP)) : 0;
            return [name, [u + middle, v + b - up]];
        }))];
    }));
    return { put, grown };
}

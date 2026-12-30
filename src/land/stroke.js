// The shovel at work, from when it is set in until it is lifted: how the land looks meanwhile, and what has come away in the end. Pure.
import { afterDig, digPlan } from './build.js';
import { cellAt, isFree, isSoil } from './cells.js';
import { openShare } from './field.js';
import { thingAt } from './garden.js';
import { roomOf } from './room.js';

const FOLLOWS = 0.12, LOOKS = 0.25; // cells: the blade follows a finger that has gone so far; so close together it is looked what lies under its way

/**
 * ground: of ground.js; field: of field.js; shovel: of carve.js; land: as it is before.
 * -> { to([x, y]): it is drawn on to that point, in cells, the first one is where it is set in, scoop([x, y]): it is set once into that cell,
 *      land(): with its cut so far, met(): the cells of what was built or stands under its way, that comes away whole,
 *      end(): the last point, lifted(): { land, plan: of digPlan }; the same land, if nothing came away }
 */
export function createStroke({ ground, field, shovel }, land) {
    const way = [], under = new Map();
    let now = land;
    function look([ax, ay], [bx, by]) {
        const steps = Math.ceil(Math.hypot(bx - ax, by - ay) / LOOKS) || 1;
        for (let n = 0; n <= steps; n++) {
            const x = Math.floor(ax + ((bx - ax) * n) / steps), y = Math.floor(ay + ((by - ay) * n) / steps), thing = thingAt(land.things, x, y), cell = cellAt(ground, land, x, y);
            if (thing) under.set(thing, roomOf(thing)); else if (!isFree(cell) && !isSoil(cell)) under.set(`${x},${y}`, [[x, y]]);
        }
    }
    /** Whether the blade takes anything in a cell: earth or clay, or what it has left of it in one that is gone. */
    const holds = (x, y) => Boolean(shovel.gives(land, x, y)) || (y >= ground.lawnAt(x) && isFree(cellAt(ground, land, x, y)) && openShare(field.at(land, x, y)) < 1);
    const met = () => [...under.values()].flat();
    return {
        to(point) {
            const last = way[way.length - 1] ?? point;
            if (way.length && Math.hypot(point[0] - last[0], point[1] - last[1]) < FOLLOWS) return;
            now = shovel.stroke(now, last, point);
            look(last, point);
            way.push(point);
        },
        scoop([x, y]) {
            const middle = [x + 0.5, y + 0.5];
            if (holds(x, y)) now = shovel.stroke(now, middle);
            look(middle, middle);
            way.push(middle);
        },
        land: () => now,
        met,
        end: () => way[way.length - 1],
        lifted() {
            const plan = digPlan(ground, now, [...shovel.taken(now, way), ...met()]);
            return { land: shovel.tidied(shovel.fitted(afterDig(ground, now, plan), met()), way), plan };
        },
    };
}

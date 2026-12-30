// One stroke of the shovel, from where the finger sets it in until it is lifted: how the land looks meanwhile, and what has come away in the end. Pure.
import { afterDig, digPlan } from './build.js';
import { cellAt, isFree, isSoil } from './cells.js';
import { openShare } from './field.js';
import { roomOf } from './room.js';
import { thingAt } from './garden.js';

const FOLLOWS = 0.12, LOOKS = 0.25; // cells: the blade follows a finger that has gone so far; so close together it is looked what lies under its way

/**
 * ground: of ground.js; field: of field.js; shovel: of carve.js; land: as it is before; from: the point it is set in at, [x, y] in cells.
 * -> { to([x, y]): it goes on there, land(): with its cut so far, met(): the cells of what was built or stands under its way, it comes away whole,
 *      lifted(): { land, plan: of digPlan, end: where it was lifted } }
 */
export function createStroke({ ground, field, shovel }, land, from) {
    const way = [from], under = new Map();
    let now = shovel.stroke(land, from);
    function look([ax, ay], [bx, by]) {
        const steps = Math.ceil(Math.hypot(bx - ax, by - ay) / LOOKS) || 1;
        for (let n = 0; n <= steps; n++) {
            const x = Math.floor(ax + ((bx - ax) * n) / steps), y = Math.floor(ay + ((by - ay) * n) / steps), thing = thingAt(land.things, x, y), cell = cellAt(ground, land, x, y);
            if (thing) under.set(thing, roomOf(thing)); else if (!isFree(cell) && !isSoil(cell)) under.set(`${x},${y}`, [[x, y]]);
        }
    }
    look(from, from);
    const met = () => [...under.values()].flat();
    return {
        to(point) {
            const last = way[way.length - 1];
            if (Math.hypot(point[0] - last[0], point[1] - last[1]) < FOLLOWS) return;
            now = shovel.stroke(now, last, point);
            look(last, point);
            way.push(point);
        },
        land: () => now,
        met,
        lifted() {
            const plan = digPlan(ground, now, [...shovel.taken(now, way), ...met()]);
            return { land: shovel.tidied(afterDig(ground, now, plan), way), plan, end: way[way.length - 1] };
        },
    };
}

/** Whether the shovel takes anything when it is set in there once: earth or clay, or what the blade has left of it in a cell that is gone. */
export const scoops = ({ ground, field, shovel }, land, [x, y]) => Boolean(shovel.gives(land, x, y)) || (y >= ground.lawnAt(x) && isFree(cellAt(ground, land, x, y)) && openShare(field.at(land, x, y)) < 1);

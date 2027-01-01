// A dragon walks through a room to where the child taps the floor (where it can go: walk.js). It is the one that helps in a cavern (helper.js), out for a walk; it stays where it is
// until the child has something else for it, or another dragon is called.
import { extentsOf } from '../../dragons/extents.js';
import { thingsIn } from './room.js';
import { TALL } from './spots.js';
import { bodiesOf, wayTo } from './walk.js';

const PACE = 2.9, LONGEST = 5; // world units a second; seconds a way takes at most
const COMES = 0.12; // one that is not in the room comes in so far beside the window, a share of its width

/** world, stage, homes, helper: of the cavern. -> see below */
export function createStroll({ world, stage, homes, helper }) {
    const long = extentsOf(1, 'stand').long * TALL;
    let call = null; // the one that sent it on its way; once somebody else has called it, it is no longer out for a walk
    const out = () => call !== null && call === helper.calls(), ends = () => { if (out()) helper.rest(); call = null; };
    return {
        out,
        /** It goes home, or is needed for something else. */
        ends,
        /** walker(): who goes, as in cavern.js. ground(x, y): the point of the ground that is seen there in the window, px, or null; y: where the child has tapped. x: there. more: solids of what lies about. seen(at): whether it would be in sight there. -> the point it goes to, null: nobody goes */
        to(walker, ground, x, width, { more = [], seen } = {}) {
            const tapped = world.walks && ground(x), who = tapped && stage.floor(tapped) ? walker() : null;
            if (!who) return null;
            const beside = (side) => ground(side < 0 ? -COMES * width : (1 + COMES) * width), here = helper.who() === who.friend.id ? helper.now().where() : homes.placeOf(who.friend.id)?.at;
            const from = here ?? [x < width / 2 ? -1 : 1, x < width / 2 ? 1 : -1].map(beside).find((at) => at && stage.floor(at)) ?? beside(-1);
            const others = [...homes.solidsBut(who.friend.id), ...thingsIn(world), ...bodiesOf(stage.stands), ...more], spots = wayTo(from, tapped, { long, tall: TALL, others, floor: stage.floor, seen });
            const dragon = spots && helper.come(who, here ? null : { at: from, tall: TALL });
            if (!dragon) return null;
            const mine = call = helper.calls();
            (async () => { for (const spot of spots) { if (call !== mine || !out()) return; await dragon.goAt(spot, 0, TALL, PACE, LONGEST); } })();
            return spots.at(-1);
        },
    };
}
